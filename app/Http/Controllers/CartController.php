<?php

namespace App\Http\Controllers;

use App\Models\CartItem;
use App\Models\Coupon;
use App\Models\ProductPlan;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class CartController extends Controller
{
    public function __construct(private OrderService $orderService) {}

    public function index(Request $request): Response
    {
        $items = $this->getCartQuery($request)
            ->with(['product', 'plan' => fn ($q) => $q->withCount('availableStocks')])
            ->get();

        return Inertia::render('Cart/Index', [
            'items' => $items,
        ]);
    }

    public function add(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'plan_id' => ['required', 'exists:product_plans,id'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:50'],
            'customer_input' => ['nullable', 'string', 'max:500'],
        ]);

        $plan = ProductPlan::with('product')->findOrFail($data['plan_id']);
        $qty = $data['quantity'] ?? 1;

        $query = $this->getCartQuery($request)->where('plan_id', $plan->id);
        $existing = $query->first();

        if ($existing) {
            $existing->update([
                'quantity' => $existing->quantity + $qty,
                'customer_input' => $data['customer_input'] ?? $existing->customer_input,
            ]);
        } else {
            CartItem::create([
                'user_id' => $request->user()?->id,
                'session_id' => $request->user() ? null : $request->session()->getId(),
                'product_id' => $plan->product_id,
                'plan_id' => $plan->id,
                'quantity' => $qty,
                'customer_input' => $data['customer_input'] ?? null,
            ]);
        }

        return back()->with('success', 'Đã thêm vào giỏ hàng!');
    }

    public function update(Request $request, CartItem $cartItem): RedirectResponse
    {
        $this->authorizeCartItem($request, $cartItem);
        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:50'],
            'customer_input' => ['nullable', 'string', 'max:500'],
        ]);

        $cartItem->update($data);

        return back()->with('success', 'Đã cập nhật giỏ hàng.');
    }

    public function remove(Request $request, CartItem $cartItem): RedirectResponse
    {
        $this->authorizeCartItem($request, $cartItem);
        $cartItem->delete();

        return back()->with('success', 'Đã xóa sản phẩm khỏi giỏ hàng.');
    }

    public function validateCoupon(Request $request): JsonResponse
    {
        $code = strtoupper(trim((string) $request->input('code', '')));
        $subtotal = (float) $request->input('subtotal', 0);

        $coupon = Coupon::where('code', $code)->first();
        if (! $coupon) {
            return response()->json(['valid' => false, 'message' => 'Mã giảm giá không tồn tại.'], 422);
        }

        $discount = $coupon->calculateDiscount($subtotal);
        if ($discount <= 0) {
            return response()->json(['valid' => false, 'message' => 'Mã giảm giá đã hết hạn hoặc chưa đạt giá trị tối thiểu.'], 422);
        }

        return response()->json([
            'valid' => true,
            'code' => $coupon->code,
            'discount' => $discount,
            'message' => 'Áp dụng mã giảm giá thành công!',
        ]);
    }

    public function buyNow(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'plan_id' => ['required', 'exists:product_plans,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:50'],
            'coupon_code' => ['nullable', 'string', 'max:50'],
            'customer_input' => ['nullable', 'string', 'max:500'],
        ]);

        $plan = ProductPlan::with('product')->findOrFail($data['plan_id']);

        try {
            $order = $this->orderService->purchasePlan(
                $request->user(),
                $plan,
                $data['quantity'],
                $data['coupon_code'] ?? null,
                $data['customer_input'] ?? null,
                'web'
            );

            return redirect()->route('orders.show', $order->trans_id)
                ->with('success', "Thanh toán thành công! Mã đơn hàng #{$order->trans_id}.");
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function checkout(Request $request): RedirectResponse
    {
        $items = $this->getCartQuery($request)->with('plan.product')->get();
        if ($items->isEmpty()) {
            return back()->with('error', 'Giỏ hàng của bạn đang trống.');
        }

        $couponCode = $request->input('coupon_code');
        $lastOrder = null;

        try {
            foreach ($items as $index => $item) {
                $lastOrder = $this->orderService->purchasePlan(
                    $request->user(),
                    $item->plan,
                    $item->quantity,
                    $index === 0 ? $couponCode : null,
                    $item->customer_input,
                    'web'
                );
                $item->delete();
            }

            return redirect()->route('orders.index')
                ->with('success', 'Thanh toán toàn bộ giỏ hàng thành công!');
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    private function getCartQuery(Request $request)
    {
        if ($request->user()) {
            return CartItem::where('user_id', $request->user()->id);
        }

        return CartItem::where('session_id', $request->session()->getId());
    }

    private function authorizeCartItem(Request $request, CartItem $item): void
    {
        $owned = $request->user()
            ? $item->user_id === $request->user()->id
            : $item->session_id === $request->session()->getId();

        abort_unless($owned, 403);
    }
}
