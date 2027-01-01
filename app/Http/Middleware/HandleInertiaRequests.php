<?php

namespace App\Http\Middleware;

use App\Models\CartItem;
use App\Models\Category;
use App\Models\Currency;
use App\Models\Language;
use App\Models\ProductFavorite;
use App\Models\Setting;
use App\Models\SupportTicket;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $sessionId = $request->session()->getId();

        $cartCount = $user
            ? CartItem::where('user_id', $user->id)->sum('quantity')
            : CartItem::where('session_id', $sessionId)->sum('quantity');

        $favoritesCount = $user
            ? ProductFavorite::where('user_id', $user->id)->count()
            : 0;

        $unreadTicketsCount = $user
            ? SupportTicket::where('user_id', $user->id)->where('status', 'answered')->count()
            : 0;

        $navCategories = Category::whereNull('parent_id')
            ->where('status', true)
            ->with(['children' => fn ($q) => $q->where('status', true)->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->get();

        $navProducts = \App\Models\Product::where('status', true)
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'category_id']);

        $languages = Language::where('status', true)->orderByDesc('is_default')->get(['id', 'name', 'code', 'flag', 'is_default']);
        $currencies = Currency::where('status', true)->orderByDesc('is_default')->get(['id', 'name', 'code', 'symbol_left', 'symbol_right', 'rate', 'is_default']);

        $activeLocaleCode = $request->session()->get('app_locale');
        $activeLanguage = $languages->firstWhere('code', $activeLocaleCode)
            ?? $languages->firstWhere('is_default', true)
            ?? $languages->first();

        $activeCurrencyCode = $request->session()->get('app_currency');
        $activeCurrency = $currencies->firstWhere('code', $activeCurrencyCode)
            ?? $currencies->firstWhere('is_default', true)
            ?? $currencies->first();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'email' => $user->email,
                    'phone' => $user->phone,
                    'balance' => (float) $user->balance,
                    'total_deposit' => (float) $user->total_deposit,
                    'total_spent' => (float) $user->total_spent,
                    'affiliate_balance' => (float) $user->affiliate_balance,
                    'ref_code' => $user->ref_code,
                    'role' => $user->role,
                    'is_admin' => $user->isAdmin(),
                ] : null,
            ],
            'counts' => [
                'cart' => (int) $cartCount,
                'favorites' => (int) $favoritesCount,
                'tickets' => (int) $unreadTicketsCount,
            ],
            'adminBadges' => fn () => $user && $user->isAdmin() ? [
                'pending_orders' => \App\Models\ProductOrder::where('status', 'pending')->count(),
                'pending_reviews' => \App\Models\ProductReview::where('is_approved', false)->count(),
            ] : ['pending_orders' => 0, 'pending_reviews' => 0],
            'navCategories' => $navCategories,
            'navProducts' => $navProducts,
            'languages' => $languages,
            'activeLanguage' => $activeLanguage,
            'currencies' => $currencies,
            'activeCurrency' => $activeCurrency,
            'siteSettings' => Setting::getAllCached(),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
