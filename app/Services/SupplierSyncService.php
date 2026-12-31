<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductPlan;
use App\Models\Supplier;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class SupplierSyncService
{
    public function normalizeDomain(string $domain): string
    {
        $domain = rtrim(trim($domain), '/');
        if (! str_starts_with($domain, 'http://') && ! str_starts_with($domain, 'https://')) {
            $domain = 'https://'.$domain;
        }

        return $domain;
    }

    private function shopkeyHeaders(Supplier $supplier): array
    {
        $headers = ['Accept' => 'application/json'];
        if (! empty($supplier->api_key)) {
            $headers['X-API-Key'] = $supplier->api_key;
        }
        // Original PHP ShopkeyApi stores API Secret in `password` column
        if (! empty($supplier->password)) {
            $headers['X-API-Secret'] = $supplier->password;
        }

        return $headers;
    }

    public function checkBalance(Supplier $supplier): float
    {
        $base = $this->normalizeDomain($supplier->domain);
        $type = strtoupper($supplier->type);

        $headers = $this->shopkeyHeaders($supplier);

        if (in_array($type, ['SHOPKEY', 'SHOPKEY_V2'], true)) {
            $response = Http::timeout(12)->withoutVerifying()->withHeaders($headers)->get("{$base}/api/v1/account/balance");
            if ($response->status() === 404) {
                $response = Http::timeout(12)->withoutVerifying()->withHeaders($headers)->get("{$base}/api/v1/balance");
            }
        } elseif ($type === 'SHOPCLONE7') {
            $response = Http::timeout(12)->withoutVerifying()->acceptJson()->get("{$base}/api/profile.php?api_key=".urlencode((string) $supplier->api_key));
        } elseif ($type === 'SHOPCLONE6') {
            $response = Http::timeout(12)->withoutVerifying()->acceptJson()->get("{$base}/api/GetBalance.php?username=".urlencode((string) $supplier->username).'&password='.urlencode((string) $supplier->password));
        } else {
            $response = Http::timeout(12)->withoutVerifying()->withHeaders($headers)->get("{$base}/api/v1/balance");
        }

        if (! $response->successful()) {
            throw new RuntimeException("Không thể kết nối API nguồn (HTTP {$response->status()}).");
        }

        $json = $response->json();
        if (! is_array($json)) {
            throw new RuntimeException('Phản hồi kiểm tra số dư không phải JSON hợp lệ.');
        }

        if (($json['status'] ?? null) === 'error' || (isset($json['success']) && $json['success'] === false)) {
            throw new RuntimeException($json['msg'] ?? $json['message'] ?? 'API nguồn báo lỗi khi kiểm tra số dư.');
        }

        $balance = (float) (
            $json['data']['balance']['current']
            ?? (is_numeric($json['data']['balance'] ?? null) ? $json['data']['balance'] : null)
            ?? $json['data']['money']
            ?? $json['money']
            ?? $json['balance']
            ?? 0
        );

        $supplier->update([
            'balance' => $balance,
            'last_sync_message' => 'Kiểm tra số dư thành công: '.number_format($balance, 0, ',', '.').'đ',
        ]);

        return $balance;
    }

    /**
     * Fetch all paginated products from a SHOPKEY (original PHP or Laravel clone) API.
     */
    private function fetchAllShopkeyProducts(Supplier $supplier): array
    {
        $base = $this->normalizeDomain($supplier->domain);
        $headers = $this->shopkeyHeaders($supplier);
        $allProducts = [];
        $page = 1;
        $limit = 100;
        $maxPages = 50;

        do {
            $response = Http::timeout(25)
                ->withoutVerifying()
                ->withHeaders($headers)
                ->get("{$base}/api/v1/products/list?page={$page}&limit={$limit}");

            if ($page === 1 && $response->status() === 404) {
                // Fallback to legacy shorthand endpoint /api/v1/products
                $legacy = Http::timeout(25)->withoutVerifying()->withHeaders($headers)->get("{$base}/api/v1/products");
                if (! $legacy->successful()) {
                    throw new RuntimeException("API nguồn trả về lỗi HTTP {$legacy->status()}.");
                }
                $legacyJson = $legacy->json();

                return is_array($legacyJson) ? ($legacyJson['data'] ?? $legacyJson['products'] ?? []) : [];
            }

            if (! $response->successful()) {
                if ($page === 1) {
                    throw new RuntimeException("API nguồn trả về lỗi HTTP {$response->status()}.");
                }
                break;
            }

            $json = $response->json();
            if (! is_array($json)) {
                if ($page === 1) {
                    throw new RuntimeException('Định dạng JSON trả về từ API nguồn không hợp lệ.');
                }
                break;
            }

            if (($json['status'] ?? null) === 'error' || (isset($json['success']) && $json['success'] === false)) {
                $err = $json['msg'] ?? $json['message'] ?? 'API nguồn trả về lỗi.';
                if ($page === 1) {
                    throw new RuntimeException($err);
                }
                break;
            }

            $items = $json['data']['products'] ?? (isset($json['data']) && is_array($json['data']) && ! isset($json['data']['pagination']) ? $json['data'] : []);
            if (is_array($items)) {
                $allProducts = array_merge($allProducts, $items);
            }

            $hasMore = (bool) ($json['data']['pagination']['has_more'] ?? false);
            $page++;
        } while ($hasMore && $page <= $maxPages);

        return $allProducts;
    }

    public function syncProducts(Supplier $supplier): array
    {
        $base = $this->normalizeDomain($supplier->domain);
        $type = strtoupper($supplier->type);

        try {
            if (in_array($type, ['SHOPKEY', 'SHOPKEY_V2'], true)) {
                $rawProducts = $this->fetchAllShopkeyProducts($supplier);
                $normalized = $this->normalizePayload('SHOPKEY', ['data' => $rawProducts]);
            } else {
                $url = match ($type) {
                    'SHOPCLONE7' => "{$base}/api/products.php?api_key=".urlencode((string) $supplier->api_key),
                    'SHOPCLONE6' => "{$base}/api/ListResource.php?username=".urlencode((string) $supplier->username).'&password='.urlencode((string) $supplier->password),
                    default => "{$base}/api/v1/products",
                };

                $response = Http::timeout(25)
                    ->withoutVerifying()
                    ->withHeaders($this->shopkeyHeaders($supplier))
                    ->get($url);

                if (! $response->successful()) {
                    throw new RuntimeException("API nguồn trả về lỗi HTTP {$response->status()}.");
                }

                $json = $response->json();
                if (! is_array($json)) {
                    throw new RuntimeException('Định dạng JSON trả về từ API nguồn không hợp lệ.');
                }

                if (($json['status'] ?? null) === 'error' || (isset($json['success']) && $json['success'] === false)) {
                    throw new RuntimeException($json['msg'] ?? $json['message'] ?? 'API nguồn trả về status=error.');
                }

                $normalized = $this->normalizePayload($type, $json);
            }
        } catch (RuntimeException $e) {
            $supplier->update(['last_sync_message' => 'Lỗi đồng bộ: '.$e->getMessage()]);
            throw $e;
        }

        $createdProducts = 0;
        $updatedProducts = 0;
        $syncedPlans = 0;

        foreach ($normalized as $item) {
            if (empty($item['name'])) {
                continue;
            }

            $categoryId = null;
            if ($supplier->sync_category && ! empty($item['category'])) {
                $catName = Str::limit(trim((string) $item['category']), 150, '');
                $slug = Str::limit(Str::slug($catName) ?: 'api-'.substr(md5($catName), 0, 8), 160, '');
                $cat = Category::firstOrCreate(
                    ['slug' => $slug],
                    ['name' => $catName, 'icon' => 'Globe', 'status' => true, 'sort_order' => 99]
                );
                $categoryId = $cat->id;
            }

            $apiProdId = (string) ($item['id'] ?? Str::slug($item['name']));
            $productName = Str::limit(trim((string) $item['name']), 250, '');
            $shortDescRaw = $item['short_description'] ?? $item['description'] ?? null;
            $shortDesc = $shortDescRaw ? Str::limit(trim(strip_tags((string) $shortDescRaw)), 240, '...') : null;
            $fullDesc = isset($item['description']) ? (string) $item['description'] : null;

            $product = Product::where('supplier_id', $supplier->id)
                ->where('api_product_id', $apiProdId)
                ->first();

            if (! $product) {
                $baseSlug = Str::slug($productName) ?: 'sp';
                $product = Product::create([
                    'category_id' => $categoryId,
                    'supplier_id' => $supplier->id,
                    'api_product_id' => $apiProdId,
                    'name' => $productName,
                    'slug' => Str::limit($baseSlug, 160, '').'-'.strtolower(Str::random(4)),
                    'short_description' => $shortDesc,
                    'description' => $fullDesc,
                    'image' => $supplier->sync_image ? ($item['image'] ?? null) : null,
                    'status' => $supplier->auto_show,
                    'is_featured' => false,
                ]);
                $createdProducts++;
            } else {
                $updates = [];
                if ($supplier->update_name) {
                    $updates['name'] = $productName;
                }
                if ($supplier->sync_image && ! empty($item['image'])) {
                    $updates['image'] = $item['image'];
                }
                if ($categoryId) {
                    $updates['category_id'] = $categoryId;
                }
                if ($fullDesc !== null && $fullDesc !== '') {
                    $updates['description'] = $fullDesc;
                }
                if ($shortDesc !== null && $shortDesc !== '') {
                    $updates['short_description'] = $shortDesc;
                }
                if (! empty($updates)) {
                    $product->update($updates);
                }
                $updatedProducts++;
            }

            $plans = $item['plans'] ?? [];
            foreach ($plans as $pl) {
                if (! is_array($pl) || empty($pl['name'])) {
                    continue;
                }

                $apiPlanId = (string) ($pl['id'] ?? $apiProdId);
                $planName = Str::limit(trim((string) $pl['name']), 250, '');
                $rawPrice = (float) ($pl['final_price'] ?? ($pl['price'] ?? 0));
                $costPrice = $rawPrice * max(0.0001, (float) $supplier->rate);
                $sellPrice = $costPrice * (1 + ((float) $supplier->markup_percent / 100));
                $sellPrice = $supplier->round_money
                    ? ($sellPrice >= 1000 ? round($sellPrice, -3) : ceil($sellPrice))
                    : round($sellPrice, 2);

                $existingPlan = ProductPlan::where('supplier_id', $supplier->id)
                    ->where('api_plan_id', $apiPlanId)
                    ->first();

                $planStock = (int) ($pl['stock_count'] ?? ($pl['stock'] ?? ($pl['amount'] ?? 0)));

                if (! $existingPlan) {
                    ProductPlan::create([
                        'product_id' => $product->id,
                        'supplier_id' => $supplier->id,
                        'api_plan_id' => $apiPlanId,
                        'api_stock' => $planStock,
                        'api_sync_time' => now(),
                        'name' => $planName,
                        'description' => $pl['description'] ?? null,
                        'duration_type' => $pl['duration_type'] ?? 'lifetime',
                        'duration_value' => (int) ($pl['duration_value'] ?? 1),
                        'cost_price' => $costPrice,
                        'price' => $sellPrice,
                        'sale_price' => 0,
                        'is_instant' => (bool) ($pl['is_instant'] ?? true),
                        'status' => $supplier->auto_show,
                    ]);
                } else {
                    $pUpdates = [
                        'product_id' => $product->id,
                        'cost_price' => $costPrice,
                        'api_stock' => $planStock,
                        'api_sync_time' => now(),
                    ];
                    if ($supplier->update_price) {
                        $pUpdates['price'] = $sellPrice;
                    }
                    if ($supplier->update_name) {
                        $pUpdates['name'] = $planName;
                    }
                    $existingPlan->update($pUpdates);
                }

                $syncedPlans++;
            }
        }

        $msg = "Đồng bộ thành công: +{$createdProducts} SP mới, {$updatedProducts} SP cập nhật, {$syncedPlans} gói.";
        $supplier->update([
            'last_synced_at' => now(),
            'last_sync_message' => $msg,
        ]);

        return [
            'products' => $createdProducts,
            'updated_products' => $updatedProducts,
            'plans' => $syncedPlans,
            'message' => $msg,
        ];
    }

    /**
     * Forward an order purchase to an upstream supplier (SHOPKEY CMSNT, SHOPCLONE7, SHOPCLONE6, or CUSTOM).
     *
     * @return array{trans_id: ?string, status: string, accounts: array<int, string>}
     */
    public function buyProduct(Supplier $supplier, string $apiPlanId, int $quantity, ?string $customerInput = null): array
    {
        $base = $this->normalizeDomain($supplier->domain);
        $type = strtoupper($supplier->type);

        if (in_array($type, ['SHOPKEY', 'SHOPKEY_V2'], true)) {
            $item = [
                'plan_id' => is_numeric($apiPlanId) ? (int) $apiPlanId : $apiPlanId,
                'quantity' => $quantity,
            ];
            if (! empty($customerInput)) {
                $decoded = json_decode($customerInput, true);
                $item['fields'] = is_array($decoded) ? $decoded : ['note' => $customerInput];
            }
            $payload = ['items' => [$item]];
            if (! empty($supplier->coupon)) {
                $payload['coupon_code'] = $supplier->coupon;
            }

            $response = Http::timeout(30)
                ->withoutVerifying()
                ->withHeaders($this->shopkeyHeaders($supplier))
                ->post("{$base}/api/v1/orders/create", $payload);

            $json = $response->json();
            if (! $response->successful() || ! is_array($json) || ($json['success'] ?? false) !== true) {
                throw new RuntimeException($json['message'] ?? "API SHOPKEY trả về lỗi (HTTP {$response->status()}).");
            }

            $accounts = [];
            $apiTransId = null;
            $status = 'completed';

            foreach (($json['data']['orders'] ?? []) as $ord) {
                $apiTransId = $ord['trans_id'] ?? $apiTransId;
                if (($ord['status'] ?? '') === 'pending') {
                    $status = 'pending';
                }
                foreach (($ord['delivery']['items'] ?? []) as $del) {
                    $accounts[] = is_array($del) ? (string) ($del['content'] ?? json_encode($del, JSON_UNESCAPED_UNICODE)) : (string) $del;
                }
            }

            return [
                'trans_id' => $apiTransId,
                'status' => $status,
                'accounts' => $accounts,
            ];
        }

        if ($type === 'SHOPCLONE7') {
            $response = Http::timeout(30)
                ->withoutVerifying()
                ->asForm()
                ->post("{$base}/api/buy_product", [
                    'action' => 'buyProduct',
                    'api_key' => $supplier->api_key,
                    'id' => $apiPlanId,
                    'amount' => $quantity,
                    'coupon' => $supplier->coupon ?? '',
                ]);

            $json = $response->json();
            if (! is_array($json) || ($json['status'] ?? '') !== 'success') {
                throw new RuntimeException($json['msg'] ?? $json['message'] ?? "API SHOPCLONE7 trả về lỗi (HTTP {$response->status()}).");
            }

            $accounts = [];
            foreach (($json['data'] ?? []) as $row) {
                $accounts[] = is_array($row) ? json_encode($row, JSON_UNESCAPED_UNICODE) : (string) $row;
            }

            return [
                'trans_id' => $json['trans_id'] ?? null,
                'status' => 'completed',
                'accounts' => $accounts,
            ];
        }

        if ($type === 'SHOPCLONE6') {
            $url = "{$base}/api/BResource.php?username=".urlencode((string) $supplier->username)
                .'&password='.urlencode((string) $supplier->password)
                .'&id='.urlencode($apiPlanId)
                .'&amount='.urlencode((string) $quantity);

            $response = Http::timeout(30)->withoutVerifying()->get($url);
            $json = $response->json();
            if (! is_array($json) || ($json['status'] ?? '') === 'error') {
                throw new RuntimeException($json['msg'] ?? $json['message'] ?? "API SHOPCLONE6 trả về lỗi (HTTP {$response->status()}).");
            }

            $rawList = $json['data'] ?? ($json['accounts'] ?? []);
            $accounts = [];
            foreach ($rawList as $row) {
                $accounts[] = is_array($row) ? json_encode($row, JSON_UNESCAPED_UNICODE) : (string) $row;
            }

            return [
                'trans_id' => $json['trans_id'] ?? ($json['order_id'] ?? null),
                'status' => 'completed',
                'accounts' => $accounts,
            ];
        }

        // CUSTOM / fallback v1
        $response = Http::timeout(30)
            ->withoutVerifying()
            ->withHeaders($this->shopkeyHeaders($supplier))
            ->post("{$base}/api/v1/orders", [
                'plan_id' => $apiPlanId,
                'quantity' => $quantity,
                'coupon_code' => $supplier->coupon,
                'customer_input' => $customerInput,
            ]);

        $json = $response->json();
        if (! $response->successful() || ! is_array($json) || ($json['status'] ?? '') === 'error') {
            throw new RuntimeException($json['message'] ?? "API nguồn trả về lỗi (HTTP {$response->status()}).");
        }

        $delivered = (string) ($json['data']['delivered_content'] ?? '');
        $accounts = $delivered !== '' ? array_values(array_filter(array_map('trim', explode("\n", $delivered)))) : [];

        return [
            'trans_id' => $json['data']['trans_id'] ?? null,
            'status' => $json['data']['order_status'] ?? 'completed',
            'accounts' => $accounts,
        ];
    }

    /**
     * Normalize payloads from SHOPCLONE7, SHOPCLONE6, SHOPKEY, and CUSTOM APIs.
     */
    private function normalizePayload(string $type, array $json): array
    {
        $normalized = [];

        // SHOPCLONE7 / SHOPCLONE6: { status: "success", categories: [{ name, icon?, products|accounts: [...] }] }
        if (in_array($type, ['SHOPCLONE7', 'SHOPCLONE6'], true) || isset($json['categories'])) {
            $categories = $json['categories'] ?? [];
            if (is_array($categories)) {
                foreach ($categories as $category) {
                    if (! is_array($category)) {
                        continue;
                    }
                    $catName = $category['name'] ?? ($category['category'] ?? 'API');
                    $catIcon = $category['icon'] ?? ($category['image'] ?? null);
                    $children = $category['products'] ?? ($category['accounts'] ?? ($category['items'] ?? []));
                    if (! is_array($children)) {
                        continue;
                    }

                    foreach ($children as $item) {
                        if (! is_array($item) || empty($item['name'])) {
                            continue;
                        }
                        $id = (string) ($item['id'] ?? Str::slug($item['name']));
                        $price = (float) ($item['price'] ?? 0);
                        $stock = (int) ($item['amount'] ?? ($item['stock'] ?? ($item['quantity'] ?? 0)));
                        $desc = $item['description'] ?? ($item['short_desc'] ?? null);

                        $normalized[] = [
                            'id' => $id,
                            'name' => $item['name'],
                            'category' => $catName,
                            'image' => $item['image'] ?? $catIcon,
                            'short_description' => $item['short_desc'] ?? $desc,
                            'description' => $desc,
                            'plans' => [[
                                'id' => $id,
                                'name' => $item['name'],
                                'description' => $desc,
                                'price' => $price,
                                'stock' => $stock,
                                'duration_type' => 'lifetime',
                                'duration_value' => 1,
                                'is_instant' => true,
                            ]],
                        ];
                    }
                }
            }

            if (! empty($normalized)) {
                return $normalized;
            }
        }

        // SHOPKEY / CUSTOM: { data: [...] } or { products: [...] }
        $items = $json['data'] ?? $json['products'] ?? [];
        if (! is_array($items)) {
            return [];
        }

        foreach ($items as $item) {
            if (! is_array($item) || empty($item['name'])) {
                continue;
            }
            $id = (string) ($item['id'] ?? Str::slug($item['name']));

            $catName = null;
            if (! empty($item['categories']) && is_array($item['categories']) && ! empty($item['categories'][0]['name'])) {
                $catName = $item['categories'][0]['name'];
            } elseif (is_array($item['category'] ?? null)) {
                $catName = $item['category']['name'] ?? 'API';
            } elseif (! empty($item['category_name'])) {
                $catName = $item['category_name'];
            } elseif (! empty($item['category'])) {
                $catName = (string) $item['category'];
            }

            $plans = $item['plans'] ?? [];
            if (! is_array($plans) || empty($plans)) {
                $plans = [[
                    'id' => $id,
                    'name' => $item['name'],
                    'description' => $item['description'] ?? ($item['short_desc'] ?? null),
                    'price' => (float) ($item['final_price'] ?? ($item['price'] ?? 0)),
                    'stock' => (int) ($item['stock_count'] ?? ($item['stock'] ?? ($item['amount'] ?? 0))),
                    'duration_type' => $item['duration_type'] ?? 'lifetime',
                    'duration_value' => (int) ($item['duration_value'] ?? 1),
                    'is_instant' => (bool) ($item['is_instant'] ?? true),
                ]];
            }

            $normalized[] = [
                'id' => $id,
                'name' => $item['name'],
                'category' => $catName,
                'image' => $item['image'] ?? null,
                'short_description' => $item['short_description'] ?? ($item['short_desc'] ?? ($item['description'] ?? null)),
                'description' => $item['description'] ?? null,
                'plans' => $plans,
            ];
        }

        return $normalized;
    }
}
