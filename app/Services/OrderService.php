<?php

namespace App\Services;

use App\Models\AffiliateCommission;
use App\Models\Coupon;
use App\Models\FlashSaleItem;
use App\Models\ProductOrder;
use App\Models\ProductPlan;
use App\Models\ProductStock;
use App\Models\Setting;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

class OrderService
{
    public function purchasePlan(
        User $user,
        ProductPlan $plan,
        int $quantity = 1,
        ?string $couponCode = null,
        ?string $customerInput = null,
        string $source = 'web'
    ): ProductOrder {
        if ($quantity < 1) {
            throw new RuntimeException('Số lượng mua phải lớn hơn 0.');
        }

        if ($plan->requires_customer_input && empty(trim((string) $customerInput))) {
            throw new RuntimeException('Vui lòng nhập: '.($plan->customer_input_label ?: 'thông tin tài khoản cần nâng cấp').'.');
        }

        return DB::transaction(function () use ($user, $plan, $quantity, $couponCode, $customerInput, $source) {
            $lockedUser = User::where('id', $user->id)->lockForUpdate()->firstOrFail();
            $plan->loadMissing(['product', 'supplier']);

            // Check active flash sale price
            $unitPrice = (float) $plan->effective_price;
            $flashItem = FlashSaleItem::where('plan_id', $plan->id)
                ->whereHas('flashSale', fn ($q) => $q->where('status', true)->where('starts_at', '<=', now())->where('ends_at', '>=', now()))
                ->whereColumn('sold_count', '<', 'stock_limit')
                ->lockForUpdate()
                ->first();

            if ($flashItem && ($flashItem->sold_count + $quantity) <= $flashItem->stock_limit) {
                $unitPrice = (float) $flashItem->sale_price;
            } else {
                $flashItem = null;
            }

            $totalPrice = $unitPrice * $quantity;
            $discountAmount = 0.0;
            $appliedCoupon = null;

            if ($couponCode) {
                $coupon = Coupon::where('code', strtoupper(trim($couponCode)))->lockForUpdate()->first();
                if ($coupon) {
                    $calc = $coupon->calculateDiscount($totalPrice);
                    if ($calc > 0) {
                        $discountAmount = $calc;
                        $appliedCoupon = $coupon;
                    }
                }
            }

            $finalAmount = max(0, $totalPrice - $discountAmount);

            if ((float) $lockedUser->balance < $finalAmount) {
                throw new RuntimeException('Số dư tài khoản không đủ. Vui lòng nạp thêm tiền để thanh toán.');
            }

            // Lock stock if instant delivery, or forward to upstream supplier API
            $stocks = collect();
            $deliveredContent = null;
            $orderStatus = $plan->is_instant ? 'completed' : 'pending';
            $apiNote = null;

            $isSupplierOrder = ! empty($plan->supplier_id) && ! empty($plan->api_plan_id) && $plan->supplier && $plan->supplier->status;

            if ($isSupplierOrder) {
                if ($plan->is_instant && (int) $plan->api_stock < $quantity) {
                    throw new RuntimeException("Kho API nguồn chỉ còn {$plan->api_stock} sản phẩm, không đủ số lượng yêu cầu.");
                }

                $syncService = app(SupplierSyncService::class);
                $apiResult = $syncService->buyProduct($plan->supplier, (string) $plan->api_plan_id, $quantity, $customerInput);
                $orderStatus = $apiResult['status'] === 'pending' ? 'pending' : 'completed';
                $deliveredContent = ! empty($apiResult['accounts']) ? implode("\n", $apiResult['accounts']) : null;
                $apiNote = $apiResult['trans_id'] ? "API #{$apiResult['trans_id']} ({$plan->supplier->name})" : "API ({$plan->supplier->name})";

                if ($plan->is_instant) {
                    $plan->decrement('api_stock', min($quantity, (int) $plan->api_stock));
                }
            } elseif ($plan->is_instant) {
                $stocks = ProductStock::where('plan_id', $plan->id)
                    ->where('status', 'available')
                    ->lockForUpdate()
                    ->limit($quantity)
                    ->get();

                if ($stocks->count() < $quantity) {
                    throw new RuntimeException("Kho hàng chỉ còn {$stocks->count()} sản phẩm, không đủ số lượng yêu cầu.");
                }

                $deliveredContent = $stocks->pluck('stock_value')->implode("\n");
            }

            // Calculate expiry
            $expiresAt = match ($plan->duration_type) {
                'day' => now()->addDays($plan->duration_value ?: 1),
                'month' => now()->addMonths($plan->duration_value ?: 1),
                'year' => now()->addYears($plan->duration_value ?: 1),
                default => null,
            };

            $transId = 'SK'.now()->format('ymd').strtoupper(Str::random(6));

            $order = ProductOrder::create([
                'trans_id' => $transId,
                'user_id' => $lockedUser->id,
                'product_id' => $plan->product_id,
                'plan_id' => $plan->id,
                'product_name' => $plan->product->name,
                'plan_name' => $plan->name,
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'total_price' => $totalPrice,
                'coupon_code' => $appliedCoupon?->code,
                'discount_amount' => $discountAmount,
                'final_amount' => $finalAmount,
                'cost_price' => (float) $plan->cost_price * $quantity,
                'customer_input' => $customerInput,
                'delivered_content' => $deliveredContent,
                'admin_note' => $apiNote,
                'status' => $orderStatus,
                'payment_status' => 'paid',
                'order_source' => $source,
                'expires_at' => $expiresAt,
            ]);

            if (! $isSupplierOrder && $plan->is_instant) {
                ProductStock::whereIn('id', $stocks->pluck('id'))->update([
                    'status' => 'sold',
                    'order_id' => $order->id,
                ]);
            }

            // Deduct user balance & record transaction
            $before = (float) $lockedUser->balance;
            $after = $before - $finalAmount;
            $lockedUser->update([
                'balance' => $after,
                'total_spent' => (float) $lockedUser->total_spent + $finalAmount,
            ]);

            Transaction::create([
                'user_id' => $lockedUser->id,
                'type' => 'purchase',
                'amount_before' => $before,
                'amount_change' => -$finalAmount,
                'amount_after' => $after,
                'description' => "Thanh toán đơn hàng #{$transId} - {$plan->product->name} ({$plan->name}) x{$quantity}",
                'reference_code' => $transId,
            ]);

            // Update counters
            $plan->product->increment('sold', $quantity);
            if ($appliedCoupon) {
                $appliedCoupon->increment('used_count');
            }
            if ($flashItem) {
                $flashItem->increment('sold_count', $quantity);
            }

            // Affiliate commission
            if ($lockedUser->referred_by && $finalAmount > 0) {
                $rate = (float) Setting::getValue('affiliate_rate', 5);
                if ($rate > 0) {
                    $commission = round($finalAmount * ($rate / 100), 2);
                    $referrer = User::where('id', $lockedUser->referred_by)->lockForUpdate()->first();
                    if ($referrer) {
                        $referrer->increment('affiliate_balance', $commission);
                        AffiliateCommission::create([
                            'user_id' => $referrer->id,
                            'referral_id' => $lockedUser->id,
                            'order_id' => $order->id,
                            'source_amount' => $finalAmount,
                            'commission_rate' => $rate,
                            'commission_amount' => $commission,
                            'status' => 'approved',
                        ]);
                    }
                }
            }

            return $order;
        });
    }

    public function refundOrder(ProductOrder $order, ?string $note = null): void
    {
        if ($order->payment_status === 'refunded') {
            throw new RuntimeException('Đơn hàng này đã được hoàn tiền trước đó.');
        }

        DB::transaction(function () use ($order, $note) {
            $user = User::where('id', $order->user_id)->lockForUpdate()->firstOrFail();
            $before = (float) $user->balance;
            $refund = (float) $order->final_amount;
            $after = $before + $refund;

            $user->update([
                'balance' => $after,
                'total_spent' => max(0, (float) $user->total_spent - $refund),
            ]);

            $order->update([
                'status' => 'refunded',
                'payment_status' => 'refunded',
                'admin_note' => $note ?: $order->admin_note,
            ]);

            Transaction::create([
                'user_id' => $user->id,
                'type' => 'refund',
                'amount_before' => $before,
                'amount_change' => $refund,
                'amount_after' => $after,
                'description' => "Hoàn tiền đơn hàng #{$order->trans_id}".($note ? " ({$note})" : ''),
                'reference_code' => $order->trans_id,
            ]);
        });
    }

    public function adjustUserBalance(User $target, float $amount, string $description, string $type = 'admin_adjust', ?string $ref = null): Transaction
    {
        return DB::transaction(function () use ($target, $amount, $description, $type, $ref) {
            $user = User::where('id', $target->id)->lockForUpdate()->firstOrFail();
            $before = (float) $user->balance;
            $after = max(0, $before + $amount);

            $updates = ['balance' => $after];
            if ($type === 'deposit' && $amount > 0) {
                $updates['total_deposit'] = (float) $user->total_deposit + $amount;
            }
            $user->update($updates);

            return Transaction::create([
                'user_id' => $user->id,
                'type' => $type,
                'amount_before' => $before,
                'amount_change' => $after - $before,
                'amount_after' => $after,
                'description' => $description,
                'reference_code' => $ref,
            ]);
        });
    }
}
