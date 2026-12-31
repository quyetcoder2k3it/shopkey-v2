<?php

namespace App\Http\Controllers;

use App\Models\Banner;
use App\Models\Blog;
use App\Models\BlogCategory;
use App\Models\Category;
use App\Models\FlashSale;
use App\Models\Product;
use App\Models\ProductFavorite;
use App\Models\Slider;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    public function home(Request $request): Response
    {
        if ($request->filled('aff')) {
            cookie()->queue('shopkey_aff', $request->query('aff'), 60 * 24 * 30);
        }

        $sliders = Slider::where('status', true)->orderBy('sort_order')->get();
        $banners = Banner::where('status', true)->where('position', 'below_sliders')->orderBy('sort_order')->get();

        $parentCategories = Category::whereNull('parent_id')
            ->where('status', true)
            ->withCount(['products' => fn ($q) => $q->where('status', true)])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $childCategories = Category::whereNotNull('parent_id')
            ->where('status', true)
            ->withCount(['products' => fn ($q) => $q->where('status', true)])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        // Fallback: if categories are flat (e.g. synced from SHOPCLONE7 API), show all categories in the icon strip
        if ($childCategories->isEmpty()) {
            $childCategories = $parentCategories->filter(fn ($c) => ($c->products_count ?? 0) > 0)->values();
            if ($childCategories->isEmpty()) {
                $childCategories = $parentCategories;
            }
            $parentCategories = collect();
        }

        $flashSale = FlashSale::where('status', true)
            ->where('starts_at', '<=', now())
            ->where('ends_at', '>=', now())
            ->with(['items.product.category', 'items.plan' => fn ($q) => $q->withCount('availableStocks')])
            ->first();

        $featuredProducts = Product::where('status', true)
            ->with(['category', 'activePlans' => fn ($q) => $q->withCount('availableStocks')])
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn ($p) => $this->formatProductCard($p));

        $bestSelling = Product::where('status', true)
            ->with(['category', 'activePlans' => fn ($q) => $q->withCount('availableStocks')])
            ->orderByDesc('sold')
            ->orderByDesc('id')
            ->limit(12)
            ->get()
            ->map(fn ($p) => $this->formatProductCard($p));

        $latestBlogs = Blog::where('status', 'published')
            ->with(['category', 'author:id,name'])
            ->latest('published_at')
            ->limit(3)
            ->get();

        return Inertia::render('Home', [
            'sliders' => $sliders,
            'banners' => $banners,
            'parentCategories' => $parentCategories,
            'childCategories' => $childCategories,
            'flashSale' => $flashSale,
            'featuredProducts' => $featuredProducts,
            'bestSelling' => $bestSelling,
            'latestBlogs' => $latestBlogs,
        ]);
    }

    public function products(Request $request): Response
    {
        $query = Product::where('status', true)
            ->with(['category', 'activePlans' => fn ($q) => $q->withCount('availableStocks')]);

        if ($request->filled('keyword')) {
            $kw = trim($request->query('keyword'));
            $query->where(function ($q) use ($kw) {
                $q->where('name', 'like', "%{$kw}%")
                    ->orWhere('short_description', 'like', "%{$kw}%");
            });
        }

        if ($request->filled('category')) {
            $catSlug = $request->query('category');
            $cat = Category::where('slug', $catSlug)->first();
            if ($cat) {
                $catIds = $cat->children()->pluck('id')->push($cat->id);
                $query->whereIn('category_id', $catIds);
            }
        }

        if ($request->query('delivery') === 'instant') {
            $query->whereHas('activePlans', fn ($q) => $q->where('is_instant', true));
        } elseif ($request->query('delivery') === 'order') {
            $query->whereHas('activePlans', fn ($q) => $q->where('is_instant', false));
        }

        match ($request->query('sort', 'featured')) {
            'best_selling' => $query->orderByDesc('sold'),
            'newest' => $query->latest(),
            'rating' => $query->orderByDesc('rating'),
            default => $query->orderByDesc('is_featured')->orderBy('sort_order'),
        };

        $products = $query->paginate(12)->withQueryString()->through(fn ($p) => $this->formatProductCard($p));

        $categories = Category::where('status', true)
            ->withCount(['products' => fn ($q) => $q->where('status', true)])
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'keyword' => $request->query('keyword', ''),
                'category' => $request->query('category', ''),
                'delivery' => $request->query('delivery', 'all'),
                'sort' => $request->query('sort', 'featured'),
            ],
        ]);
    }

    public function showProduct(Request $request, string $slug): Response
    {
        $product = Product::where('slug', $slug)
            ->where('status', true)
            ->with([
                'category.parent',
                'activePlans' => fn ($q) => $q->withCount('availableStocks'),
                'reviews.user:id,name,username',
            ])
            ->firstOrFail();

        // Ensure supplier-linked API plans expose their real api_stock as available_stocks_count
        $product->activePlans->each(function ($pl) {
            if ($pl->supplier_id) {
                $pl->available_stocks_count = (int) $pl->api_stock;
            }
        });

        $isFavorited = $request->user()
            ? ProductFavorite::where('user_id', $request->user()->id)->where('product_id', $product->id)->exists()
            : false;

        $related = Product::where('status', true)
            ->where('id', '!=', $product->id)
            ->when($product->category_id, fn ($q) => $q->where('category_id', $product->category_id))
            ->with(['category', 'activePlans' => fn ($q) => $q->withCount('availableStocks')])
            ->limit(4)
            ->get()
            ->map(fn ($p) => $this->formatProductCard($p));

        return Inertia::render('Products/Show', [
            'product' => $product,
            'isFavorited' => $isFavorited,
            'relatedProducts' => $related,
        ]);
    }

    public function searchAutocomplete(Request $request): JsonResponse
    {
        $kw = trim((string) $request->query('q', ''));
        if (mb_strlen($kw) < 2) {
            return response()->json([]);
        }

        $items = Product::where('status', true)
            ->where('name', 'like', "%{$kw}%")
            ->with(['activePlans'])
            ->limit(6)
            ->get()
            ->map(fn ($p) => $this->formatProductCard($p));

        return response()->json($items);
    }

    public function blogs(Request $request): Response
    {
        $query = Blog::where('status', 'published')->with(['category', 'author:id,name']);

        if ($request->filled('category')) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $request->query('category')));
        }

        return Inertia::render('Blogs/Index', [
            'blogs' => $query->latest('published_at')->paginate(9)->withQueryString(),
            'categories' => BlogCategory::where('status', true)->withCount('blogs')->get(),
            'activeCategory' => $request->query('category', ''),
        ]);
    }

    public function showBlog(string $slug): Response
    {
        $blog = Blog::where('slug', $slug)->where('status', 'published')->with(['category', 'author:id,name'])->firstOrFail();
        $blog->increment('views');

        $related = Blog::where('status', 'published')->where('id', '!=', $blog->id)->latest('published_at')->limit(3)->get();

        return Inertia::render('Blogs/Show', [
            'blog' => $blog,
            'related' => $related,
        ]);
    }

    public function staticPage(string $page): Response
    {
        return Inertia::render('StaticPage', ['page' => $page]);
    }

    private function formatProductCard(Product $p): array
    {
        $plans = $p->activePlans;
        $minPrice = $plans->min('effective_price') ?? 0;
        $originalPrice = $plans->sortBy('effective_price')->first()?->price ?? $minPrice;
        $hasInstant = $plans->contains('is_instant', true);
        $totalStock = $plans->sum(fn ($pl) => $pl->is_instant
            ? ($pl->supplier_id ? (int) $pl->api_stock : (int) ($pl->available_stocks_count ?? 0))
            : 999);

        return [
            'id' => $p->id,
            'name' => $p->name,
            'slug' => $p->slug,
            'short_description' => $p->short_description,
            'image' => $p->image,
            'category' => $p->category ? ['id' => $p->category->id, 'name' => $p->category->name, 'slug' => $p->category->slug] : null,
            'min_price' => (float) $minPrice,
            'original_price' => (float) $originalPrice,
            'has_instant' => $hasInstant,
            'total_stock' => $totalStock,
            'rating' => (float) $p->rating,
            'rating_count' => (int) $p->rating_count,
            'sold' => (int) $p->sold,
            'plans_count' => $plans->count(),
            'first_plan_id' => $plans->first()?->id,
        ];
    }
}
