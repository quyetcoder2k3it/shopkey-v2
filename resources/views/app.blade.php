<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        @php
            $seoSettings = \App\Models\Setting::getAllCached();
            $skName = $seoSettings['site_name'] ?? config('app.name', 'ShopKey');
            $skTagline = $seoSettings['site_tagline'] ?? 'Key bản quyền & Tài khoản số tự động 24/7';
            $skTitle = trim($skTagline) !== '' ? "{$skName} - {$skTagline}" : $skName;
            $skDesc = $seoSettings['site_description'] ?? 'Hệ thống bán key bản quyền, tài khoản số, phần mềm chính hãng giao hàng tự động 24/7. Nạp tiền VietQR, bảo hành rõ ràng, hỗ trợ nhanh chóng.';
            $skKeywords = $seoSettings['site_keywords'] ?? 'shopkey, key bản quyền, tài khoản số, tài khoản giá rẻ, windows key, office 365, chatgpt plus, netflix, canva pro';
            $skFavicon = $seoSettings['favicon'] ?? '';
            $skOgImage = $seoSettings['og_image'] ?? ($seoSettings['logo_light'] ?? '');
            $skPrimary = $seoSettings['primary_color'] ?? '#1d4ed8';
            $skAccent = $seoSettings['accent_color'] ?? '#2563eb';
            if ($skPrimary === '') { $skPrimary = '#1d4ed8'; }
            if ($skAccent === '') { $skAccent = '#2563eb'; }
            $skUrl = url()->current();
            $isNoIndex = request()->is('admin*', 'login', 'register', 'cart', 'orders*', 'profile', 'recharge', 'tickets*', 'transactions', 'favorites', 'affiliate', 'api-keys');

            $schemaWebsite = [
                '@context' => 'https://schema.org',
                '@type' => 'WebSite',
                'name' => $skName,
                'url' => url('/'),
                'description' => $skDesc,
                'potentialAction' => [
                    '@type' => 'SearchAction',
                    'target' => url('/products').'?keyword={search_term_string}',
                    'query-input' => 'required name=search_term_string',
                ],
            ];
            $schemaOrg = array_filter([
                '@context' => 'https://schema.org',
                '@type' => 'Organization',
                'name' => $skName,
                'url' => url('/'),
                'logo' => $seoSettings['logo_light'] ?? $skOgImage ?: null,
            ]);
        @endphp

        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title inertia>{{ $skTitle }}</title>
        <meta name="description" content="{{ $skDesc }}">
        <meta name="keywords" content="{{ $skKeywords }}">
        <meta name="author" content="{{ $skName }}">
        <meta name="robots" content="{{ $isNoIndex ? 'noindex, nofollow' : 'index, follow' }}">
        <meta name="theme-color" content="{{ $skPrimary }}">
        <link rel="canonical" href="{{ $skUrl }}">

        @if(!empty($skFavicon))
            <link rel="icon" href="{{ $skFavicon }}">
            <link rel="shortcut icon" href="{{ $skFavicon }}">
            <link rel="apple-touch-icon" href="{{ $skFavicon }}">
        @endif

        <!-- Open Graph / Facebook / Zalo / Telegram -->
        <meta property="og:type" content="website">
        <meta property="og:locale" content="vi_VN">
        <meta property="og:site_name" content="{{ $skName }}">
        <meta property="og:title" content="{{ $skTitle }}">
        <meta property="og:description" content="{{ $skDesc }}">
        <meta property="og:url" content="{{ $skUrl }}">
        @if(!empty($skOgImage))
            <meta property="og:image" content="{{ $skOgImage }}">
            <meta property="og:image:alt" content="{{ $skTitle }}">
        @endif

        <!-- Twitter Card -->
        <meta name="twitter:card" content="{{ !empty($skOgImage) ? 'summary_large_image' : 'summary' }}">
        <meta name="twitter:title" content="{{ $skTitle }}">
        <meta name="twitter:description" content="{{ $skDesc }}">
        @if(!empty($skOgImage))
            <meta name="twitter:image" content="{{ $skOgImage }}">
        @endif

        <!-- Structured Data (JSON-LD) -->
        @if(!$isNoIndex)
            <script type="application/ld+json">{!! json_encode($schemaWebsite, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) !!}</script>
            <script type="application/ld+json">{!! json_encode($schemaOrg, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) !!}</script>
        @endif

        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=be-vietnam-pro:400,500,600,700,800&display=swap" rel="stylesheet" />
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        <style>
            :root {
                --sk-primary: {{ $skPrimary }};
                --sk-accent: {{ $skAccent }};
                --sk-primary-dark: color-mix(in srgb, {{ $skPrimary }} 82%, #000);
                --sk-primary-soft: color-mix(in srgb, {{ $skPrimary }} 10%, #ffffff);
                --primary: {{ $skPrimary }};
            }
        </style>
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-background text-foreground selection:bg-primary/20 selection:text-primary">
        @inertia
    </body>
</html>
