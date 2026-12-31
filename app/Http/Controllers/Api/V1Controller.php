<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ApiKey;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\ProductPlan;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

class V1Controller extends Controller
{
    public function __construct(private OrderService $orderService) {}

    private function authenticateApiKey(Request $request): ?ApiKey
    {
        $key = $request->header('X-API-Key') ?: $request->query('api_key');
        if (! $key) {
            return null;
        }

        $apiKey = ApiKey::where('key', $key)->where('status', true)->with('user')->first();
        if (! $apiKey || ! $apiKey->user || $apiKey->user->is_banned) {
            return null;
        }

        // If client provides X-API-Secret (standard SHOPKEY protocol), verify it matches when secret exists
        $secret = $request->header('X-API-Secret') ?: $request->query('api_secret');
        if ($secret !== null && $secret !== '' && ! empty($apiKey->secret) && ! hash_equals($apiKey->secret, $secret)) {
            return null;
        }

        $apiKey->update(['last_used_at' => now()]);

        return $apiKey;
    }

    private function unauthorized(): JsonResponse
    {
        return response()->json([
            'success' => false,
            'status' => 'error',
            'message' => 'Invalid or missing X-API-Key / X-API-Secret',
        ], 401);
    }

    // =========================================================================
    // STANDARD SHOPKEY (ORIGINAL PHP) COMPATIBLE ENDPOINTS
    // =========================================================================

    public function accountBalance(Request $request): JsonResponse
    {
        $apiKey = $this->authenticateApiKey($request);
        if (! $apiKey) {
            return $this->unauthorized();
        }

        $balance = (float) $apiKey->user->balance;

        return response()->json([
            'success' => true,
            'message' => 'OK',
            'data' => [
                'username' => $apiKey->user->username,
                'balance' => [
                    'current' => $balance,
                    'currency' => 'VND',
                ],
            ],
        ]);
    }

    public function accountInfo(Request $request): JsonResponse
    {
        $apiKey = $this->authenticateApiKey($request);
        if (! $apiKey) {
            return $this->unauthorized();
        }

        $u = $apiKey->user;

        return response()->json([
            'success' => true,
            'message' => 'OK',
            'data' => [
                'id' => $u->id,
                'username' => $u->username,
                'email' => $u->email,
                'name' => $u->name,
                'balance' => (float) $u->balance,
                'created_at' => $u->created_at?->toIso8601String(),
            ],
        ]);
    }

    public function categoriesList(Request $request): JsonResponse
    {
        $includeChildren = $request->boolean('include_children', true);

        $query = Category::where('status', true)->orderBy('sort_order')->orderBy('id');
        if ($includeChildren) {
            $query->whereNull('parent_id')->with(['children' => fn ($q) => $q->where('status', true)->orderBy('sort_order')]);
        }

        $categories = $query->get()->map(fn (Category $c) => [
            'id' => $c->id,
            'name' => $c->name,
            'slug' => $c->slug,
            'icon' => $c->icon,
            'parent_id' => $c->parent_id,
            'children' => $includeChildren
                ? $c->children->map(fn (Category $ch) => [
                    'id' => $ch->id,
                    'name' => $ch->name,
                    'slug' => $ch->slug,
                    'icon' => $ch->icon,
                ])->values()->toArray()
                : [],
        ])->values();

        return response()->json([
            'success' => true,
            'message' => 'OK',
            'data' => [
                'categories' => $categories,
            ],
        ]);
    }

    public function productsList(Request $request): JsonResponse
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = min(100, max(1, (int) $request->query('limit', 50)));
        $categoryId = $request->query('category_id');

        $query = Product::where('status', true)
            ->with(['category:id,name,slug', 'activePlans' => fn ($q) => $q->withCount('availableStocks')])
            ->orderBy('id');

        if ($categoryId) {
            $query->where('category_id', (int) $categoryId);
        }

        $paginator = $query->paginate($limit, ['*'], 'page', $page);

        $products = collect($paginator->items())->map(function (Product $p) {
            $catArr = $p->category ? [
                'id' => $p->category->id,
                'name' => $p->category->name,
                'slug' => $p->category->slug,
            ] : null;

            return [
                'id' => $p->id,
                'name' => $p->name,
                'slug' => $p->slug,
                'image' => $p->image,
                'short_desc' => $p->short_description,
                'description' => $p->description,
                'category' => $catArr,
                'category_name' => $p->category?->name,
                'categories' => $catArr ? [$catArr] : [],
                'plans' => $p->activePlans->map(function (ProductPlan $pl) {
                    $stock = $pl->is_instant
                        ? ($pl->supplier_id ? (int) $pl->api_stock : (int) $pl->available_stocks_count)
                        : 999;

                    return [
                        'id' => $pl->id,
                        'name' => $pl->name,
                        'description' => $pl->description,
                        'price' => (float) $pl->price,
                        'final_price' => (float) $pl->effective_price,
                        'stock_count' => $stock,
                        'stock' => $stock,
                        'is_instant' => (bool) $pl->is_instant,
                        'duration_type' => $pl->duration_type ?: 'lifetime',
                        'duration_value' => $pl->duration_value ?: 1,
                        'duration_label' => $pl->duration_label,
                    ];
                })->values()->toArray(),
            ];
        })->values();

        return response()->json([
            'success' => true,
            'message' => 'OK',
            'data' => [
                'products' => $products,
                'pagination' => [
                    'page' => $paginator->currentPage(),
                    'limit' => $paginator->perPage(),
                    'total' => $paginator->total(),
                    'total_pages' => $paginator->lastPage(),
                    'has_more' => $paginator->hasMorePages(),
                ],
            ],
        ]);
    }

    public function ordersCreate(Request $request): JsonResponse
    {
        $apiKey = $this->authenticateApiKey($request);
        if (! $apiKey) {
            return $this->unauthorized();
        }

        $data = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:20'],
            'items.*.plan_id' => ['required', 'exists:product_plans,id'],
            'items.*.quantity' => ['nullable', 'integer', 'min:1', 'max:50'],
            'items.*.fields' => ['nullable'],
            'coupon_code' => ['nullable', 'string'],
        ]);

        $orders = [];

        try {
            foreach ($data['items'] as $item) {
                $plan = ProductPlan::with('product')->findOrFail($item['plan_id']);
                $fieldsInput = null;
                if (! empty($item['fields'])) {
                    $fieldsInput = is_array($item['fields'])
                        ? json_encode($item['fields'], JSON_UNESCAPED_UNICODE)
                        : (string) $item['fields'];
                }

                $order = $this->orderService->purchasePlan(
                    $apiKey->user,
                    $plan,
                    (int) ($item['quantity'] ?? 1),
                    $data['coupon_code'] ?? null,
                    $fieldsInput,
                    'api'
                );

                $deliveryItems = $order->delivered_content
                    ? array_values(array_filter(array_map('trim', explode("\n", $order->delivered_content))))
                    : [];

                $orders[] = [
                    'trans_id' => $order->trans_id,
                    'status' => $order->status,
                    'product_name' => $order->product_name,
                    'plan_name' => $order->plan_name,
                    'quantity' => $order->quantity,
                    'final_amount' => (float) $order->final_amount,
                    'delivery' => [
                        'items' => array_map(fn ($line) => ['content' => $line], $deliveryItems),
                    ],
                ];
            }

            return response()->json([
                'success' => true,
                'message' => 'Tạo đơn hàng thành công',
                'data' => [
                    'orders' => $orders,
                ],
            ], 201);
        } catch (RuntimeException $e) {
            $errCode = str_contains(mb_strtolower($e->getMessage()), 'số dư')
                ? 'INSUFFICIENT_BALANCE'
                : 'ORDER_FAILED';

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'data' => ['error_code' => $errCode],
            ], 422);
        }
    }

    public function ordersStatus(Request $request): JsonResponse
    {
        $apiKey = $this->authenticateApiKey($request);
        if (! $apiKey) {
            return $this->unauthorized();
        }

        $transId = (string) $request->query('trans_id', '');
        if ($transId === '') {
            return response()->json([
                'success' => false,
                'message' => 'Thiếu tham số trans_id',
            ], 422);
        }

        $order = ProductOrder::where('user_id', $apiKey->user_id)
            ->where('trans_id', $transId)
            ->first();

        if (! $order) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy đơn hàng',
            ], 404);
        }

        $deliveryItems = $order->delivered_content
            ? array_values(array_filter(array_map('trim', explode("\n", $order->delivered_content))))
            : [];

        return response()->json([
            'success' => true,
            'message' => 'OK',
            'data' => [
                'trans_id' => $order->trans_id,
                'status' => $order->status,
                'product_name' => $order->product_name,
                'plan_name' => $order->plan_name,
                'quantity' => $order->quantity,
                'final_amount' => (float) $order->final_amount,
                'delivery' => [
                    'items' => array_map(fn ($line) => ['content' => $line], $deliveryItems),
                ],
                'created_at' => $order->created_at?->toIso8601String(),
            ],
        ]);
    }

    // =========================================================================
    // LEGACY SHORTHAND ENDPOINTS
    // =========================================================================

    public function balance(Request $request): JsonResponse
    {
        $apiKey = $this->authenticateApiKey($request);
        if (! $apiKey) {
            return $this->unauthorized();
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'username' => $apiKey->user->username,
                'email' => $apiKey->user->email,
                'balance' => (float) $apiKey->user->balance,
            ],
        ]);
    }

    public function products(): JsonResponse
    {
        $products = Product::where('status', true)
            ->with(['category:id,name,slug', 'activePlans' => fn ($q) => $q->withCount('availableStocks')])
            ->get()
            ->map(fn ($p) => [
                'id' => $p->id,
                'name' => $p->name,
                'slug' => $p->slug,
                'image' => $p->image,
                'category' => $p->category?->name,
                'plans' => $p->activePlans->map(fn ($pl) => [
                    'id' => $pl->id,
                    'name' => $pl->name,
                    'price' => $pl->effective_price,
                    'duration' => $pl->duration_label,
                    'duration_type' => $pl->duration_type ?: 'lifetime',
                    'duration_value' => $pl->duration_value ?: 1,
                    'is_instant' => $pl->is_instant,
                    'stock' => $pl->is_instant
                        ? ($pl->supplier_id ? (int) $pl->api_stock : (int) $pl->available_stocks_count)
                        : 999,
                ]),
            ]);

        return response()->json(['status' => 'success', 'data' => $products]);
    }

    public function createOrder(Request $request): JsonResponse
    {
        $apiKey = $this->authenticateApiKey($request);
        if (! $apiKey) {
            return $this->unauthorized();
        }

        $data = $request->validate([
            'plan_id' => ['required', 'exists:product_plans,id'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:50'],
            'coupon_code' => ['nullable', 'string'],
            'customer_input' => ['nullable', 'string'],
        ]);

        try {
            $plan = ProductPlan::with('product')->findOrFail($data['plan_id']);
            $order = $this->orderService->purchasePlan(
                $apiKey->user,
                $plan,
                $data['quantity'] ?? 1,
                $data['coupon_code'] ?? null,
                $data['customer_input'] ?? null,
                'api'
            );

            return response()->json([
                'status' => 'success',
                'data' => [
                    'trans_id' => $order->trans_id,
                    'product_name' => $order->product_name,
                    'plan_name' => $order->plan_name,
                    'quantity' => $order->quantity,
                    'final_amount' => $order->final_amount,
                    'order_status' => $order->status,
                    'delivered_content' => $order->delivered_content,
                ],
            ], 201);
        } catch (RuntimeException $e) {
            return response()->json(['status' => 'error', 'message' => $e->getMessage()], 422);
        }
    }

    public function orders(Request $request): JsonResponse
    {
        $apiKey = $this->authenticateApiKey($request);
        if (! $apiKey) {
            return $this->unauthorized();
        }

        $orders = ProductOrder::where('user_id', $apiKey->user_id)->latest()->limit(50)->get();

        return response()->json(['status' => 'success', 'data' => $orders]);
    }
}
