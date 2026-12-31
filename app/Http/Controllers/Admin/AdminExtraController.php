<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ApiKey;
use App\Models\FlashSale;
use App\Models\FlashSaleItem;
use App\Models\Product;
use App\Models\ProductReview;
use App\Models\Slider;
use App\Models\Transaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminExtraController extends Controller
{
    // 1. Flash Sales
    public function flashSales(): Response
    {
        $sales = FlashSale::with(['items.product:id,name,image', 'items.plan:id,name,price,sale_price'])
            ->latest()
            ->get();
        $products = Product::where('status', true)
            ->with('plans:id,product_id,name,price,sale_price')
            ->get(['id', 'name']);

        return Inertia::render('Admin/FlashSales', [
            'flashSales' => $sales,
            'products' => $products,
        ]);
    }

    public function storeFlashSale(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:500'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'status' => ['boolean'],
        ]);

        FlashSale::create($data + ['status' => $data['status'] ?? true]);

        return back()->with('success', 'Đã tạo chương trình Flash Sale!');
    }

    public function deleteFlashSale(FlashSale $flashSale): RedirectResponse
    {
        $flashSale->delete();

        return back()->with('success', 'Đã xóa chương trình Flash Sale.');
    }

    public function storeFlashSaleItem(Request $request, FlashSale $flashSale): RedirectResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'plan_id' => ['required', 'exists:product_plans,id'],
            'sale_price' => ['required', 'numeric', 'min:0'],
            'stock_limit' => ['required', 'integer', 'min:1'],
        ]);

        $flashSale->items()->create($data + ['sold_count' => 0]);

        return back()->with('success', 'Đã thêm sản phẩm vào Flash Sale!');
    }

    public function deleteFlashSaleItem(FlashSaleItem $item): RedirectResponse
    {
        $item->delete();

        return back()->with('success', 'Đã xóa sản phẩm khỏi Flash Sale.');
    }

    // 2. Product Reviews
    public function reviews(): Response
    {
        $reviews = ProductReview::with(['user:id,name,username', 'product:id,name,slug'])
            ->latest()
            ->paginate(20);

        return Inertia::render('Admin/Reviews', ['reviews' => $reviews]);
    }

    public function toggleReview(ProductReview $review): RedirectResponse
    {
        $review->update(['is_approved' => ! $review->is_approved]);

        $avg = ProductReview::where('product_id', $review->product_id)->where('is_approved', true)->avg('rating');
        $count = ProductReview::where('product_id', $review->product_id)->where('is_approved', true)->count();
        $review->product?->update(['rating' => round((float) $avg, 2), 'rating_count' => $count]);

        return back()->with('success', 'Đã cập nhật trạng thái đánh giá.');
    }

    public function deleteReview(ProductReview $review): RedirectResponse
    {
        $product = $review->product;
        $review->delete();

        if ($product) {
            $avg = ProductReview::where('product_id', $product->id)->where('is_approved', true)->avg('rating');
            $count = ProductReview::where('product_id', $product->id)->where('is_approved', true)->count();
            $product->update(['rating' => round((float) ($avg ?: 5), 2), 'rating_count' => $count]);
        }

        return back()->with('success', 'Đã xóa đánh giá.');
    }

    // 3. Global Transactions Ledger
    public function transactions(Request $request): Response
    {
        $query = Transaction::with('user:id,name,username,email')->latest();
        if ($request->filled('type') && $request->query('type') !== 'all') {
            $query->where('type', $request->query('type'));
        }
        if ($request->filled('keyword')) {
            $kw = trim($request->query('keyword'));
            $query->where(fn ($q) => $q->where('description', 'like', "%{$kw}%")->orWhere('reference_code', 'like', "%{$kw}%"));
        }

        return Inertia::render('Admin/Transactions', [
            'transactions' => $query->paginate(25)->withQueryString(),
            'filters' => [
                'type' => $request->query('type', 'all'),
                'keyword' => $request->query('keyword', ''),
            ],
        ]);
    }

    // 4. Sliders
    public function sliders(): Response
    {
        return Inertia::render('Admin/Sliders', [
            'sliders' => Slider::orderBy('sort_order')->get(),
        ]);
    }

    public function storeSlider(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:500'],
            'badge' => ['nullable', 'string', 'max:100'],
            'image' => ['nullable', 'string', 'max:500'],
            'link' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer'],
        ]);

        Slider::create($data + ['status' => true, 'sort_order' => $data['sort_order'] ?? 0]);

        return back()->with('success', 'Đã thêm Slider mới!');
    }

    public function deleteSlider(Slider $slider): RedirectResponse
    {
        $slider->delete();

        return back()->with('success', 'Đã xóa Slider.');
    }

    // 5. System API Keys
    public function apiKeys(): Response
    {
        $keys = ApiKey::with('user:id,name,username,email')->latest()->paginate(20);

        return Inertia::render('Admin/ApiKeys', ['apiKeys' => $keys]);
    }

    public function toggleApiKey(ApiKey $apiKey): RedirectResponse
    {
        $apiKey->update(['status' => ! $apiKey->status]);

        return back()->with('success', 'Đã cập nhật trạng thái API Key.');
    }

    public function deleteApiKey(ApiKey $apiKey): RedirectResponse
    {
        $apiKey->delete();

        return back()->with('success', 'Đã xóa API Key.');
    }
}
