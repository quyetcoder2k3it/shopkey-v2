<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\Admin\AdminCatalogController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminExtraController;
use App\Http\Controllers\Admin\AdminManagementController;
use App\Http\Controllers\Admin\AdminOrderController;
use App\Http\Controllers\Admin\AdminSecurityController;
use App\Http\Controllers\Admin\AdminSupplierController;
use App\Http\Controllers\Admin\AdminSystemController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\StorefrontController;
use App\Models\Blog;
use App\Models\Category;
use App\Models\Currency;
use App\Models\Language;
use App\Models\Product;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Auto Deposit ACB Cron Job (Native ACB Mobile API)
Route::get('/cron/bank/acb', function (Request $request) {
    $expectedKey = \App\Models\Setting::getValue('acb_cron_key', '');
    if ($expectedKey !== '' && $request->query('key') !== $expectedKey) {
        return response()->json(['status' => 'error', 'message' => 'Key cron không hợp lệ.'], 403);
    }

    try {
        $result = app(\App\Services\AcbService::class)->syncDeposits(app(\App\Services\OrderService::class));

        return response()->json(['status' => 'success', ...$result]);
    } catch (\Throwable $e) {
        return response()->json(['status' => 'error', 'message' => $e->getMessage()], 500);
    }
})->name('cron.bank.acb');

// Dynamic SEO Sitemap XML
Route::get('/sitemap.xml', function () {
    $urls = collect([
        ['loc' => url('/'), 'priority' => '1.0', 'changefreq' => 'daily', 'lastmod' => now()->toAtomString()],
        ['loc' => url('/products'), 'priority' => '0.9', 'changefreq' => 'daily', 'lastmod' => now()->toAtomString()],
        ['loc' => url('/blogs'), 'priority' => '0.7', 'changefreq' => 'weekly', 'lastmod' => now()->toAtomString()],
    ]);

    Category::where('status', true)->get(['slug', 'updated_at'])->each(function ($c) use ($urls) {
        $urls->push([
            'loc' => url('/products?category='.$c->slug),
            'priority' => '0.8',
            'changefreq' => 'daily',
            'lastmod' => optional($c->updated_at)->toAtomString() ?? now()->toAtomString(),
        ]);
    });

    Product::where('status', true)->get(['slug', 'updated_at'])->each(function ($p) use ($urls) {
        $urls->push([
            'loc' => url('/products/'.$p->slug),
            'priority' => '0.8',
            'changefreq' => 'daily',
            'lastmod' => optional($p->updated_at)->toAtomString() ?? now()->toAtomString(),
        ]);
    });

    Blog::where('status', 'published')->get(['slug', 'updated_at'])->each(function ($b) use ($urls) {
        $urls->push([
            'loc' => url('/blogs/'.$b->slug),
            'priority' => '0.7',
            'changefreq' => 'weekly',
            'lastmod' => optional($b->updated_at)->toAtomString() ?? now()->toAtomString(),
        ]);
    });

    $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
    $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
    foreach ($urls as $u) {
        $xml .= "  <url>\n";
        $xml .= '    <loc>'.e($u['loc'])."</loc>\n";
        $xml .= '    <lastmod>'.$u['lastmod']."</lastmod>\n";
        $xml .= '    <changefreq>'.$u['changefreq']."</changefreq>\n";
        $xml .= '    <priority>'.$u['priority']."</priority>\n";
        $xml .= "  </url>\n";
    }
    $xml .= '</urlset>';

    return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
})->name('sitemap');

// Language & Currency Preference Switchers
Route::post('/preferences/language', function (Request $request) {
    $code = (string) $request->input('code', 'vi');
    if (Language::where('code', $code)->where('status', true)->exists()) {
        $request->session()->put('app_locale', $code);
    }

    return back();
})->name('preferences.language');

Route::post('/preferences/currency', function (Request $request) {
    $code = strtoupper((string) $request->input('code', 'VND'));
    if (Currency::where('code', $code)->where('status', true)->exists()) {
        $request->session()->put('app_currency', $code);
    }

    return back();
})->name('preferences.currency');

// Cron Check Live Stock endpoint
Route::get('/cron/check-live-stock', function (Request $request) {
    $expectedKey = Setting::getValue('cron_key', 'sk_cron_2027');
    if ($request->query('key') !== $expectedKey) {
        return response()->json(['status' => 'error', 'message' => 'Invalid cron key'], 403);
    }
    if (Setting::getValue('check_live_status', '0') !== '1') {
        return response()->json(['status' => 'skipped', 'message' => 'Check live cron is disabled']);
    }
    Setting::setValue('check_live_last_run', now()->format('d/m/Y H:i:s'));

    return response()->json(['status' => 'success', 'message' => 'Check live cron executed', 'time' => now()->toIso8601String()]);
})->name('cron.check-live-stock');

// Public Storefront
Route::get('/', [StorefrontController::class, 'home'])->name('home');
Route::get('/products', [StorefrontController::class, 'products'])->name('products.index');
Route::get('/products/{slug}', [StorefrontController::class, 'showProduct'])->name('products.show');
Route::get('/search/autocomplete', [StorefrontController::class, 'searchAutocomplete'])->name('search.autocomplete');

Route::get('/blogs', [StorefrontController::class, 'blogs'])->name('blogs.index');
Route::get('/blogs/{slug}', [StorefrontController::class, 'showBlog'])->name('blogs.show');
Route::get('/faq', fn () => app(StorefrontController::class)->staticPage('faq'))->name('faq');
Route::get('/policy', fn () => app(StorefrontController::class)->staticPage('policy'))->name('policy');
Route::get('/contact', fn () => app(StorefrontController::class)->staticPage('contact'))->name('contact');

// Auth
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register']);
});
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth')->name('logout');

// Cart (guest or auth)
Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
Route::post('/cart/add', [CartController::class, 'add'])->name('cart.add');
Route::patch('/cart/{cartItem}', [CartController::class, 'update'])->name('cart.update');
Route::delete('/cart/{cartItem}', [CartController::class, 'remove'])->name('cart.remove');
Route::post('/cart/validate-coupon', [CartController::class, 'validateCoupon'])->name('cart.validate-coupon');

// Authenticated Customer Routes
Route::middleware('auth')->group(function () {
    Route::post('/buy-now', [CartController::class, 'buyNow'])->name('buy-now');
    Route::post('/cart/checkout', [CartController::class, 'checkout'])->name('cart.checkout');

    Route::get('/profile', [AccountController::class, 'profile'])->name('profile');
    Route::put('/profile', [AccountController::class, 'updateProfile'])->name('profile.update');
    Route::put('/profile/password', [AccountController::class, 'updatePassword'])->name('profile.password');

    Route::get('/orders', [AccountController::class, 'orders'])->name('orders.index');
    Route::get('/orders/{transId}', [AccountController::class, 'showOrder'])->name('orders.show');
    Route::get('/orders/{transId}/download', [AccountController::class, 'downloadOrderKeys'])->name('orders.download');

    Route::get('/favorites', [AccountController::class, 'favorites'])->name('favorites.index');
    Route::post('/products/{product}/favorite', [AccountController::class, 'toggleFavorite'])->name('products.favorite');
    Route::post('/products/{product}/reviews', [AccountController::class, 'storeReview'])->name('products.reviews.store');

    Route::get('/recharge', [AccountController::class, 'recharge'])->name('recharge.index');
    Route::post('/recharge/bank', [AccountController::class, 'createBankInvoice'])->name('recharge.bank');
    Route::post('/recharge/bank/{invoice}/demo-confirm', [AccountController::class, 'demoConfirmInvoice'])->name('recharge.demo-confirm');

    Route::get('/transactions', [AccountController::class, 'transactions'])->name('transactions.index');

    Route::get('/tickets', [AccountController::class, 'tickets'])->name('tickets.index');
    Route::post('/tickets', [AccountController::class, 'storeTicket'])->name('tickets.store');
    Route::get('/tickets/{ticket}', [AccountController::class, 'showTicket'])->name('tickets.show');
    Route::post('/tickets/{ticket}/reply', [AccountController::class, 'replyTicket'])->name('tickets.reply');

    Route::get('/affiliate', [AccountController::class, 'affiliate'])->name('affiliate.index');
    Route::post('/affiliate/withdraw', [AccountController::class, 'requestAffiliateWithdraw'])->name('affiliate.withdraw');

    Route::get('/api-keys', [AccountController::class, 'apiKeys'])->name('api-keys.index');
    Route::post('/api-keys', [AccountController::class, 'storeApiKey'])->name('api-keys.store');
    Route::delete('/api-keys/{apiKey}', [AccountController::class, 'deleteApiKey'])->name('api-keys.destroy');
});

// Admin Panel Routes
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');

    // Catalog
    Route::get('/categories', [AdminCatalogController::class, 'categories'])->name('categories.index');
    Route::post('/categories', [AdminCatalogController::class, 'storeCategory'])->name('categories.store');
    Route::post('/categories/reorder', [AdminCatalogController::class, 'reorderCategories'])->name('categories.reorder');
    Route::put('/categories/{category}', [AdminCatalogController::class, 'updateCategory'])->name('categories.update');
    Route::post('/categories/{category}/toggle', [AdminCatalogController::class, 'toggleCategory'])->name('categories.toggle');
    Route::delete('/categories/{category}', [AdminCatalogController::class, 'deleteCategory'])->name('categories.destroy');

    Route::get('/products', [AdminCatalogController::class, 'products'])->name('products.index');
    Route::post('/products', [AdminCatalogController::class, 'storeProduct'])->name('products.store');
    Route::delete('/products/destroy-all', [AdminCatalogController::class, 'deleteAllProducts'])->name('products.destroy-all');
    Route::put('/products/{product}', [AdminCatalogController::class, 'updateProduct'])->name('products.update');
    Route::delete('/products/{product}', [AdminCatalogController::class, 'deleteProduct'])->name('products.destroy');

    Route::get('/products/{product}/plans', [AdminCatalogController::class, 'productPlans'])->name('products.plans');
    Route::post('/products/{product}/plans', [AdminCatalogController::class, 'storePlan'])->name('products.plans.store');
    Route::get('/plans', [AdminCatalogController::class, 'allPlans'])->name('plans.index');
    Route::post('/plans', [AdminCatalogController::class, 'storePlanDirect'])->name('plans.store');
    Route::post('/plans/bulk-update', [AdminCatalogController::class, 'bulkUpdatePlans'])->name('plans.bulk-update');
    Route::post('/plans/bulk-delete', [AdminCatalogController::class, 'bulkDeletePlans'])->name('plans.bulk-delete');
    Route::put('/plans/{plan}', [AdminCatalogController::class, 'updatePlan'])->name('plans.update');
    Route::post('/plans/{plan}/toggle', [AdminCatalogController::class, 'togglePlan'])->name('plans.toggle');
    Route::delete('/plans/{plan}', [AdminCatalogController::class, 'deletePlan'])->name('plans.destroy');

    Route::get('/stocks', [AdminCatalogController::class, 'allStocks'])->name('stocks.index');
    Route::post('/stocks', [AdminCatalogController::class, 'storeStocksDirect'])->name('stocks.store');
    Route::post('/stocks/bulk-status', [AdminCatalogController::class, 'bulkUpdateStockStatus'])->name('stocks.bulk-status');
    Route::post('/stocks/bulk-plan', [AdminCatalogController::class, 'bulkUpdateStockPlan'])->name('stocks.bulk-plan');
    Route::post('/stocks/bulk-delete', [AdminCatalogController::class, 'bulkDeleteStocks'])->name('stocks.bulk-delete');
    Route::put('/stocks/{stock}', [AdminCatalogController::class, 'updateStock'])->name('stocks.update');
    Route::delete('/stocks/clear-available', [AdminCatalogController::class, 'clearAvailableStocks'])->name('stocks.clear-available');

    Route::get('/plans/{plan}/stocks', [AdminCatalogController::class, 'planStocks'])->name('plans.stocks');
    Route::post('/plans/{plan}/stocks/import', [AdminCatalogController::class, 'importStocks'])->name('plans.stocks.import');
    Route::delete('/stocks/{stock}', [AdminCatalogController::class, 'deleteStock'])->name('stocks.destroy');

    // Orders
    Route::get('/orders', [AdminOrderController::class, 'index'])->name('orders.index');
    Route::put('/orders/{order}', [AdminOrderController::class, 'update'])->name('orders.update');
    Route::post('/orders/{order}/refund', [AdminOrderController::class, 'refund'])->name('orders.refund');

    // Users
    Route::get('/users', [AdminManagementController::class, 'users'])->name('users.index');
    Route::post('/users/{user}/balance', [AdminManagementController::class, 'adjustBalance'])->name('users.balance');
    Route::put('/users/{user}', [AdminManagementController::class, 'updateUser'])->name('users.update');

    // Coupons
    Route::get('/coupons', [AdminManagementController::class, 'coupons'])->name('coupons.index');
    Route::post('/coupons', [AdminManagementController::class, 'storeCoupon'])->name('coupons.store');
    Route::delete('/coupons/{coupon}', [AdminManagementController::class, 'deleteCoupon'])->name('coupons.destroy');

    // Deposits & Banks
    Route::get('/deposits', [AdminManagementController::class, 'deposits'])->name('deposits.index');
    Route::post('/deposits/{invoice}/approve', [AdminManagementController::class, 'approveDeposit'])->name('deposits.approve');
    Route::post('/deposits/{invoice}/reject', [AdminManagementController::class, 'rejectDeposit'])->name('deposits.reject');
    Route::post('/deposits/acb/config', [AdminManagementController::class, 'saveAcbConfig'])->name('deposits.acb.config');
    Route::post('/deposits/acb/test', [AdminManagementController::class, 'testAcb'])->name('deposits.acb.test');
    Route::post('/deposits/acb/sync', [AdminManagementController::class, 'syncAcb'])->name('deposits.acb.sync');
    Route::post('/banks', [AdminManagementController::class, 'storeBank'])->name('banks.store');
    Route::delete('/banks/{bank}', [AdminManagementController::class, 'deleteBank'])->name('banks.destroy');

    // Tickets
    Route::get('/tickets', [AdminManagementController::class, 'tickets'])->name('tickets.index');
    Route::put('/tickets/{ticket}/status', [AdminManagementController::class, 'updateTicketStatus'])->name('tickets.status');

    // Affiliate Withdrawals
    Route::get('/affiliate', [AdminManagementController::class, 'affiliateWithdrawals'])->name('affiliate.index');
    Route::post('/affiliate/{withdrawal}/process', [AdminManagementController::class, 'processWithdrawal'])->name('affiliate.process');

    // CMS & Settings
    Route::get('/cms', [AdminManagementController::class, 'cms'])->name('cms.index');
    Route::post('/blogs', [AdminManagementController::class, 'storeBlog'])->name('blogs.store');
    Route::delete('/blogs/{blog}', [AdminManagementController::class, 'deleteBlog'])->name('blogs.destroy');

    Route::get('/settings', [AdminManagementController::class, 'settings'])->name('settings.index');
    Route::post('/settings', [AdminManagementController::class, 'updateSettings'])->name('settings.update');
    Route::post('/check-live-apis', [AdminManagementController::class, 'storeCheckLiveApi'])->name('check-live-apis.store');
    Route::post('/check-live-apis/{api}/toggle', [AdminManagementController::class, 'toggleCheckLiveApi'])->name('check-live-apis.toggle');
    Route::delete('/check-live-apis/{api}', [AdminManagementController::class, 'deleteCheckLiveApi'])->name('check-live-apis.destroy');

    // Flash Sales
    Route::get('/flash-sales', [AdminExtraController::class, 'flashSales'])->name('flash-sales.index');
    Route::post('/flash-sales', [AdminExtraController::class, 'storeFlashSale'])->name('flash-sales.store');
    Route::delete('/flash-sales/{flashSale}', [AdminExtraController::class, 'deleteFlashSale'])->name('flash-sales.destroy');
    Route::post('/flash-sales/{flashSale}/items', [AdminExtraController::class, 'storeFlashSaleItem'])->name('flash-sales.items.store');
    Route::delete('/flash-sale-items/{item}', [AdminExtraController::class, 'deleteFlashSaleItem'])->name('flash-sales.items.destroy');

    // Reviews
    Route::get('/reviews', [AdminExtraController::class, 'reviews'])->name('reviews.index');
    Route::post('/reviews/{review}/toggle', [AdminExtraController::class, 'toggleReview'])->name('reviews.toggle');
    Route::delete('/reviews/{review}', [AdminExtraController::class, 'deleteReview'])->name('reviews.destroy');

    // Global Transactions Ledger
    Route::get('/transactions', [AdminExtraController::class, 'transactions'])->name('transactions.index');

    // Sliders
    Route::get('/sliders', [AdminExtraController::class, 'sliders'])->name('sliders.index');
    Route::post('/sliders', [AdminExtraController::class, 'storeSlider'])->name('sliders.store');
    Route::delete('/sliders/{slider}', [AdminExtraController::class, 'deleteSlider'])->name('sliders.destroy');

    // API Keys Management
    Route::get('/api-keys', [AdminExtraController::class, 'apiKeys'])->name('api-keys.index');
    Route::post('/api-keys/{apiKey}/toggle', [AdminExtraController::class, 'toggleApiKey'])->name('api-keys.toggle');
    Route::delete('/api-keys/{apiKey}', [AdminExtraController::class, 'deleteApiKey'])->name('api-keys.destroy');

    // Suppliers / Product API Integration
    Route::get('/suppliers', [AdminSupplierController::class, 'index'])->name('suppliers.index');
    Route::post('/suppliers', [AdminSupplierController::class, 'store'])->name('suppliers.store');
    Route::put('/suppliers/{supplier}', [AdminSupplierController::class, 'update'])->name('suppliers.update');
    Route::post('/suppliers/{supplier}/toggle', [AdminSupplierController::class, 'toggle'])->name('suppliers.toggle');
    Route::post('/suppliers/{supplier}/check-balance', [AdminSupplierController::class, 'checkBalance'])->name('suppliers.check-balance');
    Route::post('/suppliers/{supplier}/sync', [AdminSupplierController::class, 'sync'])->name('suppliers.sync');
    Route::delete('/suppliers/{supplier}', [AdminSupplierController::class, 'destroy'])->name('suppliers.destroy');

    // Security: Block IP, Logs, Admin Roles
    Route::get('/block-ip', [AdminSecurityController::class, 'blockIps'])->name('block-ip.index');
    Route::post('/block-ip', [AdminSecurityController::class, 'storeBlockedIp'])->name('block-ip.store');
    Route::post('/block-ip/{blockedIp}/toggle', [AdminSecurityController::class, 'toggleBlockedIp'])->name('block-ip.toggle');
    Route::delete('/block-ip/{blockedIp}', [AdminSecurityController::class, 'deleteBlockedIp'])->name('block-ip.destroy');

    Route::get('/logs', [AdminSecurityController::class, 'logs'])->name('logs.index');
    Route::delete('/logs/clear', [AdminSecurityController::class, 'clearLogs'])->name('logs.clear');

    Route::get('/roles', [AdminSecurityController::class, 'roles'])->name('roles.index');
    Route::post('/roles', [AdminSecurityController::class, 'storeRole'])->name('roles.store');
    Route::put('/roles/{role}', [AdminSecurityController::class, 'updateRole'])->name('roles.update');
    Route::delete('/roles/{role}', [AdminSecurityController::class, 'deleteRole'])->name('roles.destroy');

    // System Modules: Currencies, Languages, Email Campaigns, Media Library, Automations
    Route::get('/currencies', [AdminSystemController::class, 'currencies'])->name('currencies.index');
    Route::post('/currencies', [AdminSystemController::class, 'storeCurrency'])->name('currencies.store');
    Route::post('/currencies/{currency}/default', [AdminSystemController::class, 'setDefaultCurrency'])->name('currencies.default');
    Route::delete('/currencies/{currency}', [AdminSystemController::class, 'deleteCurrency'])->name('currencies.destroy');

    Route::get('/languages', [AdminSystemController::class, 'languages'])->name('languages.index');
    Route::post('/languages', [AdminSystemController::class, 'storeLanguage'])->name('languages.store');
    Route::post('/languages/{language}/default', [AdminSystemController::class, 'setDefaultLanguage'])->name('languages.default');
    Route::delete('/languages/{language}', [AdminSystemController::class, 'deleteLanguage'])->name('languages.destroy');

    Route::get('/email-campaigns', [AdminSystemController::class, 'emailCampaigns'])->name('email-campaigns.index');
    Route::post('/email-campaigns', [AdminSystemController::class, 'storeEmailCampaign'])->name('email-campaigns.store');
    Route::post('/email-campaigns/{campaign}/send', [AdminSystemController::class, 'sendEmailCampaign'])->name('email-campaigns.send');
    Route::delete('/email-campaigns/{campaign}', [AdminSystemController::class, 'deleteEmailCampaign'])->name('email-campaigns.destroy');

    Route::get('/media-library', [AdminSystemController::class, 'mediaLibrary'])->name('media-library.index');
    Route::post('/media-library/upload', [AdminSystemController::class, 'uploadMedia'])->name('media-library.upload');
    Route::delete('/media-library/{filename}', [AdminSystemController::class, 'deleteMedia'])->name('media-library.destroy');

    Route::get('/automations', [AdminSystemController::class, 'automations'])->name('automations.index');
    Route::post('/automations', [AdminSystemController::class, 'storeAutomation'])->name('automations.store');
    Route::post('/automations/{automation}/toggle', [AdminSystemController::class, 'toggleAutomation'])->name('automations.toggle');
    Route::post('/automations/{automation}/run', [AdminSystemController::class, 'runAutomation'])->name('automations.run');
    Route::delete('/automations/{automation}', [AdminSystemController::class, 'deleteAutomation'])->name('automations.destroy');
});
