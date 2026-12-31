<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductPlan;
use App\Models\ProductStock;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminCatalogController extends Controller
{
    public function categories(): Response
    {
        $categories = Category::with('parent:id,name')->withCount('products')->orderBy('sort_order')->get();
        $parents = Category::whereNull('parent_id')->orderBy('sort_order')->get(['id', 'name']);

        return Inertia::render('Admin/Categories', [
            'categories' => $categories,
            'parents' => $parents,
        ]);
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'parent_id' => ['nullable', 'exists:categories,id'],
            'icon' => ['nullable', 'string', 'max:50'],
            'image' => ['nullable', 'string', 'max:500'],
            'image_file' => ['nullable', 'image', 'max:2048'],
            'description' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer'],
            'status' => ['boolean'],
        ]);

        if ($request->hasFile('image_file')) {
            $dir = public_path('uploads/categories');
            if (! is_dir($dir)) {
                mkdir($dir, 0755, true);
            }
            $file = $request->file('image_file');
            $filename = 'cat_'.time().'_'.Str::random(6).'.'.$file->getClientOriginalExtension();
            $file->move($dir, $filename);
            $data['image'] = '/uploads/categories/'.$filename;
        }
        unset($data['image_file']);

        $data['slug'] = Str::slug($data['name']).'-'.strtolower(Str::random(4));
        Category::create($data);

        return back()->with('success', 'Đã thêm danh mục mới!');
    }

    public function updateCategory(Request $request, Category $category): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'parent_id' => ['nullable', 'exists:categories,id'],
            'icon' => ['nullable', 'string', 'max:50'],
            'image' => ['nullable', 'string', 'max:500'],
            'image_file' => ['nullable', 'image', 'max:2048'],
            'description' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer'],
            'status' => ['boolean'],
        ]);

        if ($request->hasFile('image_file')) {
            $dir = public_path('uploads/categories');
            if (! is_dir($dir)) {
                mkdir($dir, 0755, true);
            }
            $file = $request->file('image_file');
            $filename = 'cat_'.time().'_'.Str::random(6).'.'.$file->getClientOriginalExtension();
            $file->move($dir, $filename);
            $data['image'] = '/uploads/categories/'.$filename;
        }
        unset($data['image_file']);

        $category->update($data);

        return back()->with('success', 'Đã cập nhật danh mục.');
    }

    public function deleteCategory(Category $category): RedirectResponse
    {
        $category->delete();

        return back()->with('success', 'Đã xóa danh mục.');
    }

    public function toggleCategory(Category $category): RedirectResponse
    {
        $category->update(['status' => ! $category->status]);

        return back()->with('success', 'Đã cập nhật trạng thái danh mục.');
    }

    public function reorderCategories(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['integer', 'exists:categories,id'],
        ]);

        foreach ($data['ids'] as $index => $id) {
            Category::where('id', $id)->update(['sort_order' => $index]);
        }

        return back()->with('success', 'Đã lưu thứ tự chuyên mục.');
    }

    public function products(Request $request): Response
    {
        $query = Product::with(['category:id,name', 'plans' => fn ($q) => $q->withCount('availableStocks')])
            ->orderByDesc('id');

        if ($request->filled('keyword')) {
            $query->where('name', 'like', '%'.trim($request->query('keyword')).'%');
        }

        return Inertia::render('Admin/Products', [
            'products' => $query->paginate(12)->withQueryString(),
            'categories' => Category::orderBy('sort_order')->get(['id', 'name', 'parent_id']),
            'keyword' => $request->query('keyword', ''),
        ]);
    }

    public function storeProduct(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', 'string', 'max:500'],
            'is_featured' => ['boolean'],
            'status' => ['boolean'],
        ]);

        $data['slug'] = Str::slug($data['name']).'-'.strtolower(Str::random(4));
        Product::create($data);

        return back()->with('success', 'Đã tạo sản phẩm mới!');
    }

    public function updateProduct(Request $request, Product $product): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', 'string', 'max:500'],
            'is_featured' => ['boolean'],
            'status' => ['boolean'],
        ]);

        $product->update($data);

        return back()->with('success', 'Đã cập nhật sản phẩm.');
    }

    public function deleteProduct(Product $product): RedirectResponse
    {
        $product->delete();

        return back()->with('success', 'Đã xóa sản phẩm.');
    }

    public function deleteAllProducts(): RedirectResponse
    {
        $count = Product::count();
        if ($count === 0) {
            return back()->with('error', 'Không có sản phẩm nào để xóa.');
        }

        Product::query()->delete();

        return back()->with('success', "Đã xóa toàn bộ {$count} sản phẩm.");
    }

    public function productPlans(Product $product): Response
    {
        $product->load(['plans' => fn ($q) => $q->withCount(['availableStocks', 'stocks'])]);

        return Inertia::render('Admin/ProductPlans', ['product' => $product]);
    }

    public function storePlan(Request $request, Product $product): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'duration_type' => ['required', 'in:day,month,year,lifetime'],
            'duration_value' => ['nullable', 'integer', 'min:1'],
            'cost_price' => ['required', 'numeric', 'min:0'],
            'price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['nullable', 'numeric', 'min:0'],
            'is_instant' => ['boolean'],
            'requires_customer_input' => ['boolean'],
            'customer_input_label' => ['nullable', 'string', 'max:255'],
            'status' => ['boolean'],
        ]);

        $data['sale_price'] = $data['sale_price'] ?? 0;
        $product->plans()->create($data);

        return back()->with('success', 'Đã thêm gói sản phẩm mới!');
    }

    public function deletePlan(ProductPlan $plan): RedirectResponse
    {
        $plan->delete();

        return back()->with('success', 'Đã xóa gói sản phẩm.');
    }

    public function allPlans(Request $request): Response
    {
        $query = ProductPlan::with(['product:id,name,image', 'supplier:id,name'])
            ->withCount(['availableStocks', 'stocks'])
            ->orderByDesc('id');

        if ($request->filled('keyword')) {
            $kw = trim((string) $request->query('keyword'));
            $query->where(function ($q) use ($kw) {
                $q->where('name', 'like', "%{$kw}%")
                    ->orWhereHas('product', fn ($pq) => $pq->where('name', 'like', "%{$kw}%"));
            });
        }
        if ($request->filled('product_id')) {
            $query->where('product_id', (int) $request->query('product_id'));
        }
        if ($request->filled('status') && in_array($request->query('status'), ['0', '1'], true)) {
            $query->where('status', (bool) $request->query('status'));
        }

        return Inertia::render('Admin/Plans', [
            'plans' => $query->paginate(20)->withQueryString(),
            'products' => Product::orderBy('name')->get(['id', 'name']),
            'filters' => [
                'keyword' => (string) $request->query('keyword', ''),
                'product_id' => (string) $request->query('product_id', ''),
                'status' => (string) $request->query('status', ''),
            ],
            'stats' => [
                'total' => ProductPlan::count(),
                'active' => ProductPlan::where('status', true)->count(),
                'instant' => ProductPlan::where('is_instant', true)->count(),
                'api_linked' => ProductPlan::whereNotNull('supplier_id')->count(),
            ],
        ]);
    }

    public function storePlanDirect(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'name' => ['required', 'string', 'max:200'],
            'duration_type' => ['required', 'in:day,month,year,lifetime'],
            'duration_value' => ['required', 'integer', 'min:1'],
            'cost_price' => ['nullable', 'numeric', 'min:0'],
            'price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['nullable', 'numeric', 'min:0'],
            'is_instant' => ['boolean'],
            'status' => ['boolean'],
        ]);

        ProductPlan::create($data);

        return back()->with('success', 'Đã thêm gói sản phẩm mới!');
    }

    public function updatePlan(Request $request, ProductPlan $plan): RedirectResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'name' => ['required', 'string', 'max:200'],
            'duration_type' => ['required', 'in:day,month,year,lifetime'],
            'duration_value' => ['required', 'integer', 'min:1'],
            'cost_price' => ['nullable', 'numeric', 'min:0'],
            'price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['nullable', 'numeric', 'min:0'],
            'is_instant' => ['boolean'],
            'status' => ['boolean'],
        ]);

        $plan->update($data);

        return back()->with('success', 'Đã cập nhật gói sản phẩm.');
    }

    public function togglePlan(ProductPlan $plan): RedirectResponse
    {
        $plan->update(['status' => ! $plan->status]);

        return back()->with('success', 'Đã cập nhật trạng thái gói sản phẩm.');
    }

    public function bulkUpdatePlans(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:product_plans,id'],
            'product_id' => ['nullable', 'exists:products,id'],
            'status' => ['nullable', 'in:0,1'],
            'is_instant' => ['nullable', 'in:0,1'],
        ]);

        $updates = [];
        if (! empty($data['product_id'])) {
            $updates['product_id'] = (int) $data['product_id'];
        }
        if (isset($data['status']) && $data['status'] !== '') {
            $updates['status'] = (bool) $data['status'];
        }
        if (isset($data['is_instant']) && $data['is_instant'] !== '') {
            $updates['is_instant'] = (bool) $data['is_instant'];
        }

        if (empty($updates)) {
            return back()->with('error', 'Vui lòng chọn ít nhất một trường cần cập nhật.');
        }

        $count = ProductPlan::whereIn('id', $data['ids'])->update($updates);

        return back()->with('success', "Đã cập nhật nhanh {$count} gói sản phẩm.");
    }

    public function bulkDeletePlans(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:product_plans,id'],
        ]);

        $count = ProductPlan::whereIn('id', $data['ids'])->delete();

        return back()->with('success', "Đã xóa {$count} gói sản phẩm đã chọn.");
    }

    public function allStocks(Request $request): Response
    {
        $query = ProductStock::with(['plan:id,name,product_id', 'plan.product:id,name'])
            ->orderByDesc('id');

        if ($request->filled('keyword')) {
            $kw = trim((string) $request->query('keyword'));
            $query->where('stock_value', 'like', "%{$kw}%");
        }
        if ($request->filled('plan_id')) {
            $query->where('plan_id', (int) $request->query('plan_id'));
        }
        if ($request->filled('status') && in_array($request->query('status'), ['available', 'sold'], true)) {
            $query->where('status', $request->query('status'));
        }

        return Inertia::render('Admin/Stocks', [
            'stocks' => $query->paginate(30)->withQueryString(),
            'plans' => ProductPlan::with('product:id,name')->orderByDesc('id')->get(['id', 'name', 'product_id']),
            'filters' => [
                'keyword' => (string) $request->query('keyword', ''),
                'plan_id' => (string) $request->query('plan_id', ''),
                'status' => (string) $request->query('status', ''),
            ],
            'stats' => [
                'total' => ProductStock::count(),
                'available' => ProductStock::where('status', 'available')->count(),
                'sold' => ProductStock::where('status', 'sold')->count(),
            ],
        ]);
    }

    public function storeStocksDirect(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'plan_id' => ['required', 'exists:product_plans,id'],
            'lines' => ['required', 'string'],
        ]);

        $lines = array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', $data['lines']))));
        $added = 0;
        foreach ($lines as $line) {
            ProductStock::create([
                'plan_id' => (int) $data['plan_id'],
                'stock_value' => $line,
                'status' => 'available',
            ]);
            $added++;
        }

        return back()->with('success', "Đã nhập {$added} tài khoản / key vào kho hàng.");
    }

    public function clearAvailableStocks(Request $request): RedirectResponse
    {
        $planId = $request->query('plan_id');
        $query = ProductStock::where('status', 'available');
        if ($planId) {
            $query->where('plan_id', (int) $planId);
        }
        $count = $query->delete();

        return back()->with('success', "Đã xóa {$count} mục tồn kho chưa bán.");
    }

    public function updateStock(Request $request, ProductStock $stock): RedirectResponse
    {
        $data = $request->validate([
            'stock_value' => ['required', 'string'],
            'status' => ['required', 'in:available,sold'],
        ]);

        $stock->update($data);

        return back()->with('success', 'Đã cập nhật mục kho hàng.');
    }

    public function bulkUpdateStockStatus(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:product_stocks,id'],
            'status' => ['required', 'in:available,sold'],
        ]);

        $count = ProductStock::whereIn('id', $data['ids'])->update(['status' => $data['status']]);

        return back()->with('success', "Đã đổi trạng thái {$count} mục kho hàng.");
    }

    public function bulkUpdateStockPlan(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:product_stocks,id'],
            'plan_id' => ['required', 'exists:product_plans,id'],
        ]);

        $count = ProductStock::whereIn('id', $data['ids'])->update(['plan_id' => (int) $data['plan_id']]);

        return back()->with('success', "Đã chuyển {$count} mục kho sang gói mới.");
    }

    public function bulkDeleteStocks(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:product_stocks,id'],
        ]);

        $count = ProductStock::whereIn('id', $data['ids'])->delete();

        return back()->with('success', "Đã xóa {$count} mục kho hàng đã chọn.");
    }

    public function planStocks(ProductPlan $plan): Response
    {
        $plan->load('product:id,name');
        $stocks = $plan->stocks()->with('order:id,trans_id')->latest()->paginate(30);

        return Inertia::render('Admin/PlanStocks', [
            'plan' => $plan,
            'stocks' => $stocks,
        ]);
    }

    public function importStocks(Request $request, ProductPlan $plan): RedirectResponse
    {
        $data = $request->validate([
            'lines' => ['required', 'string'],
        ]);

        $lines = array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', $data['lines']))));
        $now = now();
        $rows = array_map(fn ($line) => [
            'plan_id' => $plan->id,
            'stock_value' => $line,
            'status' => 'available',
            'created_at' => $now,
            'updated_at' => $now,
        ], $lines);

        if (! empty($rows)) {
            ProductStock::insert($rows);
        }

        return back()->with('success', 'Đã nhập thành công '.count($rows).' key/tài khoản vào kho!');
    }

    public function deleteStock(ProductStock $stock): RedirectResponse
    {
        $stock->delete();

        return back()->with('success', 'Đã xóa mục kho.');
    }
}
