<?php

use App\Http\Controllers\Api\V1Controller;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', fn () => response()->json(['success' => true, 'status' => 'ok', 'app' => 'ShopKey API v1']));

    // Standard SHOPKEY (original PHP code) compatible endpoints
    Route::get('/account/balance', [V1Controller::class, 'accountBalance']);
    Route::get('/account/info', [V1Controller::class, 'accountInfo']);
    Route::get('/categories/list', [V1Controller::class, 'categoriesList']);
    Route::get('/products/list', [V1Controller::class, 'productsList']);
    Route::post('/orders/create', [V1Controller::class, 'ordersCreate']);
    Route::get('/orders/status', [V1Controller::class, 'ordersStatus']);

    // Legacy shorthand endpoints (kept for backward compatibility)
    Route::get('/balance', [V1Controller::class, 'balance']);
    Route::get('/products', [V1Controller::class, 'products']);
    Route::get('/orders', [V1Controller::class, 'orders']);
    Route::post('/orders', [V1Controller::class, 'createOrder']);
});
