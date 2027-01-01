import React, { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { toast } from '@/lib/toast';
import {
    Bell,
    ChevronDown,
    Code2,
    FileText,
    Headphones,
    Heart,
    KeyRound,
    LayoutDashboard,
    LayoutGrid,
    LogOut,
    Menu,
    MessageSquare,
    Moon,
    Search,
    Send,
    ShoppingBag,
    ShoppingCart,
    Sun,
    User,
    Wallet,
    X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency, getAvatarUrl, getFlagUrl, setActiveCurrency } from '@/lib/format';
import type { PageProps, ProductCardData } from '@/types';

declare global {
    interface Window {
        googleTranslateElementInit?: () => void;
        google?: any;
    }
}

export function AppLayout({ children }: { children: React.ReactNode }) {
    const { auth, counts, navCategories, navProducts = [], languages = [], activeLanguage, currencies = [], activeCurrency, siteSettings, flash } = usePage<PageProps>().props;
    const [dark, setDark] = useState(false);
    const [mobileMenu, setMobileMenu] = useState(false);
    const [keyword, setKeyword] = useState('');
    const [suggestions, setSuggestions] = useState<ProductCardData[]>([]);
    const [showSuggest, setShowSuggest] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [langOpen, setLangOpen] = useState(false);
    const [curOpen, setCurOpen] = useState(false);
    const [productsOpen, setProductsOpen] = useState(false);
    const [navProdFilter, setNavProdFilter] = useState('');

    const filteredNavProducts = navProdFilter.trim()
        ? navProducts.filter((p) => p.name.toLowerCase().includes(navProdFilter.trim().toLowerCase()))
        : navProducts;

    // Sync active currency globally so every formatCurrency() converts automatically
    setActiveCurrency(activeCurrency);

    // Sync storefront theme colors dynamically from /admin/settings?tab=color
    useEffect(() => {
        const primary = siteSettings?.primary_color || '#1d4ed8';
        const accent = siteSettings?.accent_color || '#2563eb';
        const root = document.documentElement;
        root.style.setProperty('--sk-primary', primary);
        root.style.setProperty('--sk-accent', accent);
        root.style.setProperty('--primary', primary);
    }, [siteSettings?.primary_color, siteSettings?.accent_color]);

    // Load Google Translate Element script once
    useEffect(() => {
        if (document.getElementById('google-translate-script')) return;
        window.googleTranslateElementInit = () => {
            if (window.google?.translate?.TranslateElement) {
                new window.google.translate.TranslateElement(
                    { pageLanguage: 'vi', autoDisplay: false },
                    'google_translate_element'
                );
            }
        };
        const s = document.createElement('script');
        s.id = 'google-translate-script';
        s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        s.async = true;
        document.body.appendChild(s);
    }, []);

    const applyGoogleTranslate = (code: string) => {
        const gtCode = code === 'vi' ? '' : `/vi/${code}`;
        document.cookie = `googtrans=${gtCode}; path=/`;
        const select = document.querySelector<HTMLSelectElement>('.goog-te-combo');
        if (select) {
            select.value = code === 'vi' ? '' : code;
            select.dispatchEvent(new Event('change'));
        }
    };

    const switchLanguage = (code: string) => {
        setLangOpen(false);
        applyGoogleTranslate(code);
        router.post('/preferences/language', { code }, {
            preserveScroll: true,
            onSuccess: () => {
                if (code === 'vi') {
                    // Reset cleanly back to Vietnamese original
                    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                    window.location.reload();
                } else {
                    setTimeout(() => applyGoogleTranslate(code), 350);
                }
            },
        });
    };

    const switchCurrency = (code: string) => {
        setCurOpen(false);
        router.post('/preferences/currency', { code }, { preserveScroll: true });
    };

    useEffect(() => {
        if (localStorage.getItem('shopkey_theme') === 'dark') {
            document.documentElement.classList.add('dark');
            setDark(true);
        }
    }, []);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash]);

    useEffect(() => {
        if (keyword.trim().length < 2) {
            setSuggestions([]);
            return;
        }
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(`/search/autocomplete?q=${encodeURIComponent(keyword.trim())}`);
                if (res.ok) {
                    const data = await res.json();
                    setSuggestions(data);
                    setShowSuggest(true);
                }
            } catch {
                // ignore
            }
        }, 200);
        return () => clearTimeout(timer);
    }, [keyword]);

    const toggleTheme = () => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle('dark', next);
        localStorage.setItem('shopkey_theme', next ? 'dark' : 'light');
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setShowSuggest(false);
        router.get('/products', { keyword: keyword.trim() });
    };

    const siteName = (siteSettings?.site_name || 'SHOPKEY.VN').toUpperCase();
    const tgLink = siteSettings?.contact_telegram || 'https://t.me/shopkeyvn';
    const logoUrl = (dark && siteSettings?.logo_dark) ? siteSettings.logo_dark : siteSettings?.logo_light;

    return (
        <div className="min-h-screen flex flex-col bg-[#f5f7fb] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            {/* 1. Royal Blue Top Utility Bar (Exact KINGMMO style) */}
            <div className="sk-topbar-gradient text-white text-[12px]">
                <div className="mx-auto flex h-9 max-w-[1280px] items-center justify-between px-4">
                    <div className="flex items-center gap-3">
                        <a href={tgLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 opacity-95 hover:opacity-100">
                            <Send className="size-3" /> Kênh Telegram
                        </a>
                        <span className="opacity-40">•</span>
                        <span className="opacity-90 hidden sm:inline">09:00 - 22:00</span>
                    </div>
                    <div className="flex items-center gap-3.5">
                        <Link href="/policy" className="opacity-90 hover:opacity-100">Chính sách</Link>
                        <Link href="/faq" className="opacity-90 hover:opacity-100">FAQ</Link>
                        <Link href="/contact" className="opacity-90 hover:opacity-100">Liên hệ</Link>
                        <span className="opacity-30 hidden sm:inline">|</span>

                        {/* Language Dropdown with Auto Flag + Google Translate */}
                        <div className="relative hidden sm:block">
                            <button
                                type="button"
                                onClick={() => { setLangOpen(!langOpen); setCurOpen(false); }}
                                onBlur={() => setTimeout(() => setLangOpen(false), 180)}
                                className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 opacity-95 hover:bg-white/15 hover:opacity-100 transition-colors cursor-pointer"
                            >
                                <img
                                    src={getFlagUrl(activeLanguage?.code || 'vi')}
                                    alt=""
                                    className="h-3.5 w-5 rounded-[2px] object-cover border border-white/25"
                                />
                                <span>{activeLanguage?.name || 'Vietnamese'}</span>
                                <ChevronDown className="size-3 opacity-80" />
                            </button>
                            {langOpen && (
                                <div className="absolute right-0 top-7 z-50 w-44 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 text-slate-800 dark:text-slate-100 shadow-xl">
                                    {(languages.length > 0 ? languages : [
                                        { id: 1, name: 'Vietnamese', code: 'vi', flag: 'vn', is_default: true },
                                        { id: 2, name: 'English', code: 'en', flag: 'us', is_default: false },
                                    ]).map((lang) => (
                                        <button
                                            key={lang.code}
                                            type="button"
                                            onClick={() => switchLanguage(lang.code)}
                                            className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ${
                                                activeLanguage?.code === lang.code ? 'bg-blue-50 text-[#2563eb] dark:bg-blue-950/40' : ''
                                            }`}
                                        >
                                            <img
                                                src={getFlagUrl(lang.code)}
                                                alt={lang.code}
                                                className="h-3.5 w-5 rounded-[2px] object-cover shrink-0 border border-slate-200"
                                            />
                                            <span>{lang.name}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div id="google_translate_element" className="hidden" />

                        {/* Currency Dropdown */}
                        <div className="relative hidden sm:block">
                            <button
                                type="button"
                                onClick={() => { setCurOpen(!curOpen); setLangOpen(false); }}
                                onBlur={() => setTimeout(() => setCurOpen(false), 180)}
                                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold opacity-95 hover:bg-white/15 hover:opacity-100 transition-colors cursor-pointer"
                            >
                                <span>{activeCurrency?.code || 'VND'}</span>
                                <ChevronDown className="size-3 opacity-80" />
                            </button>
                            {curOpen && (
                                <div className="absolute right-0 top-7 z-50 w-36 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 text-slate-800 dark:text-slate-100 shadow-xl">
                                    {(currencies.length > 0 ? currencies : [
                                        { id: 1, name: 'Việt Nam Đồng', code: 'VND', symbol_right: 'đ', rate: 1, is_default: true },
                                        { id: 2, name: 'US Dollar', code: 'USD', symbol_left: '$', rate: 0.00004, is_default: false },
                                    ]).map((cur) => (
                                        <button
                                            key={cur.code}
                                            type="button"
                                            onClick={() => switchCurrency(cur.code)}
                                            className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ${
                                                activeCurrency?.code === cur.code ? 'bg-blue-50 text-[#2563eb] dark:bg-blue-950/40' : ''
                                            }`}
                                        >
                                            <span>{cur.code}</span>
                                            <span className="text-slate-400">{cur.symbol_left || cur.symbol_right}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="inline-flex items-center justify-center rounded-md p-1 hover:bg-white/15 cursor-pointer"
                            title="Sáng/Tối"
                        >
                            {dark ? <Sun className="size-3.5 text-amber-300" /> : <Moon className="size-3.5" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* 2. Clean White Main Header */}
            <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-4 px-4">
                    <div className="flex items-center gap-2.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => setMobileMenu(!mobileMenu)}
                            className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
                        >
                            {mobileMenu ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                        <Link href="/" className="flex items-center gap-2 font-black text-[18px] tracking-tight">
                            {logoUrl ? (
                                <img src={logoUrl} alt={siteName} className="h-12 max-w-[240px] object-contain" />
                            ) : (
                                <>
                                    <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--sk-accent)] to-[var(--sk-primary)] text-white shadow-xs">
                                        <KeyRound className="size-4" />
                                    </div>
                                    <span className="text-slate-900 dark:text-white">{siteName}</span>
                                </>
                            )}
                        </Link>
                    </div>

                    {/* Pill Search Bar + Blue Square Button */}
                    <div className="relative hidden flex-1 max-w-lg md:block">
                        <form onSubmit={handleSearch} className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <input
                                    type="text"
                                    value={keyword}
                                    onChange={(e) => setKeyword(e.target.value)}
                                    onFocus={() => suggestions.length > 0 && setShowSuggest(true)}
                                    onBlur={() => setTimeout(() => setShowSuggest(false), 180)}
                                    placeholder="Tìm kiếm sản phẩm..."
                                    className="h-10 w-full rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 pl-4 pr-10 text-[13.5px] outline-none transition-colors placeholder:text-slate-400 focus:border-[#2563eb] focus:bg-white dark:focus:bg-slate-900"
                                />
                                <kbd className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                                    /
                                </kbd>
                            </div>
                            <button
                                type="submit"
                                className="flex size-10 shrink-0 items-center justify-center rounded-xl sk-primary-bg text-white shadow-sm transition-colors cursor-pointer"
                            >
                                <Search className="size-4" />
                            </button>
                        </form>
                        {showSuggest && suggestions.length > 0 && (
                            <div className="absolute left-0 right-12 top-12 z-50 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-xl">
                                {suggestions.map((item) => (
                                    <Link
                                        key={item.id}
                                        href={`/products/${item.slug}`}
                                        className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                                    >
                                        {item.image && <img src={item.image} alt="" className="size-9 rounded-md object-cover shrink-0" />}
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate text-sm font-medium">{item.name}</div>
                                            <div className="text-xs font-bold text-[#2563eb]">{formatCurrency(item.min_price)}</div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right Action Chips */}
                    <div className="flex items-center gap-1.5">
                        <Link href="/tickets" className="relative hidden sm:flex size-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#2563eb] hover:text-[#2563eb] transition-colors" title="Thông báo">
                            <Bell className="size-4" />
                            {counts.tickets > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full sk-primary-bg px-1 text-[9px] font-bold text-white">
                                    {counts.tickets}
                                </span>
                            )}
                        </Link>
                        <Link href="/cart" className="relative flex size-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#2563eb] hover:text-[#2563eb] transition-colors" title="Giỏ hàng">
                            <ShoppingCart className="size-4" />
                            {counts.cart > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                                    {counts.cart}
                                </span>
                            )}
                        </Link>
                        <Link href="/favorites" className="relative hidden sm:flex size-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#2563eb] hover:text-[#2563eb] transition-colors" title="Yêu thích">
                            <Heart className="size-4" />
                            {counts.favorites > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                                    {counts.favorites}
                                </span>
                            )}
                        </Link>
                        <Link href="/tickets" className="hidden sm:flex size-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#2563eb] hover:text-[#2563eb] transition-colors" title="Hỗ trợ">
                            <MessageSquare className="size-4" />
                        </Link>

                        {auth.user ? (
                            <div className="relative ml-1.5">
                                <button
                                    type="button"
                                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                                    onBlur={() => setTimeout(() => setUserMenuOpen(false), 180)}
                                    className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                >
                                    <img
                                        src={getAvatarUrl(auth.user.name, '2563eb')}
                                        alt={auth.user.name}
                                        className="size-9 rounded-full object-cover shadow-xs border border-slate-200 dark:border-slate-700"
                                    />
                                    <div className="hidden text-left sm:block leading-tight">
                                        <div className="text-[12.5px] font-bold max-w-28 truncate">{auth.user.name}</div>
                                        <div className="text-[11.5px] font-semibold sk-primary-text dark:text-sky-400 tabular-nums">
                                            {formatCurrency(auth.user.balance)}
                                        </div>
                                    </div>
                                    <ChevronDown className="size-3.5 text-slate-400 hidden sm:block" />
                                </button>

                                {userMenuOpen && (
                                    <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 shadow-xl">
                                        <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                                            <div className="text-sm font-semibold truncate">{auth.user.name}</div>
                                            <div className="text-xs text-slate-500 truncate">{auth.user.email}</div>
                                        </div>
                                        {auth.user.is_admin && (
                                            <Link href="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#2563eb] hover:bg-slate-100 dark:hover:bg-slate-800">
                                                <LayoutDashboard className="size-4" /> Quản trị (Admin)
                                            </Link>
                                        )}
                                        <Link href="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                                            <User className="size-4 text-slate-500" /> Tài khoản
                                        </Link>
                                        <Link href="/orders" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                                            <ShoppingBag className="size-4 text-slate-500" /> Đơn hàng
                                        </Link>
                                        <Link href="/recharge" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                                            <Wallet className="size-4 text-slate-500" /> Nạp tiền
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => router.post('/logout')}
                                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                                        >
                                            <LogOut className="size-4" /> Đăng xuất
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-1.5 ml-1">
                                <Button variant="ghost" size="sm" asChild><Link href="/login">Đăng nhập</Link></Button>
                                <Button size="sm" className="sk-primary-bg text-white" asChild><Link href="/register">Đăng ký</Link></Button>
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. Sub-Navbar with Telegram Chip (Exact KINGMMO style) */}
                <nav className="hidden border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 lg:block">
                    <div className="mx-auto flex h-12 max-w-[1280px] items-center justify-between px-4 text-[13.5px] font-medium text-slate-600 dark:text-slate-300">
                        <div className="flex items-center gap-1">
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setProductsOpen((v) => !v)}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors cursor-pointer ${
                                        productsOpen
                                            ? 'bg-[var(--sk-primary-soft)] text-[var(--sk-primary)] font-semibold'
                                            : 'hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[var(--sk-primary)]'
                                    }`}
                                >
                                    <LayoutGrid className="size-4" />
                                    Sản phẩm
                                    <ChevronDown className={`size-3.5 transition-transform ${productsOpen ? 'rotate-180' : ''}`} />
                                </button>

                                {productsOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setProductsOpen(false)} />
                                        <div className="absolute left-0 top-full z-50 mt-2 w-[620px] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl">
                                            <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 p-3">
                                                <div className="relative flex-1">
                                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                                                    <input
                                                        type="text"
                                                        value={navProdFilter}
                                                        onChange={(e) => setNavProdFilter(e.target.value)}
                                                        placeholder={`Tìm nhanh trong ${navProducts.length} sản phẩm...`}
                                                        className="h-9 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-8 pr-3 text-xs outline-none focus:border-[var(--sk-primary)] focus:bg-white"
                                                    />
                                                </div>
                                                <Link
                                                    href="/products"
                                                    onClick={() => setProductsOpen(false)}
                                                    className="shrink-0 rounded-xl sk-primary-bg px-3 py-2 text-xs font-semibold text-white"
                                                >
                                                    Xem tất cả ({navProducts.length})
                                                </Link>
                                            </div>

                                            <div className="max-h-[360px] overflow-y-auto p-2 light-scroll">
                                                {filteredNavProducts.length === 0 ? (
                                                    <div className="py-10 text-center text-xs text-slate-400">
                                                        Không tìm thấy sản phẩm phù hợp.
                                                    </div>
                                                ) : (
                                                    <div className="grid grid-cols-2 gap-1">
                                                        {filteredNavProducts.map((p) => (
                                                            <Link
                                                                key={p.id}
                                                                href={`/products/${p.slug}`}
                                                                onClick={() => setProductsOpen(false)}
                                                                className="rounded-lg px-3 py-2 text-[12.5px] font-medium text-slate-700 dark:text-slate-200 truncate transition-colors hover:bg-[var(--sk-primary-soft)] hover:text-[var(--sk-primary)]"
                                                                title={p.name}
                                                            >
                                                                {p.name}
                                                            </Link>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                            <Link href="/recharge" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#2563eb] transition-colors">
                                <Wallet className="size-4" /> Nạp tiền
                                <span className="rounded border border-[var(--sk-primary)]/30 sk-primary-soft px-1.5 py-0.2 text-[9px] font-bold">HOT</span>
                            </Link>
                            <Link href="/orders" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#2563eb] transition-colors">
                                <ShoppingBag className="size-4" /> Đơn hàng
                            </Link>
                            <Link href="/blogs" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#2563eb] transition-colors">
                                <FileText className="size-4" /> Blogs
                            </Link>
                            <Link href="/tickets" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#2563eb] transition-colors">
                                <MessageSquare className="size-4" /> Tickets
                            </Link>
                            <Link href="/api-keys" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#2563eb] transition-colors">
                                <Code2 className="size-4" /> API key
                            </Link>
                            {auth.user?.is_admin && (
                                <Link href="/admin" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold text-[#2563eb] hover:bg-[#2563eb]/10 transition-colors">
                                    <LayoutDashboard className="size-4" /> Quản trị
                                </Link>
                            )}
                        </div>

                        <a href={tgLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2.5 rounded-full py-1 px-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                            <div className="flex size-8 items-center justify-center rounded-full sk-primary-soft">
                                <Send className="size-3.5" />
                            </div>
                            <div className="leading-tight text-left">
                                <div className="text-[10.5px] text-slate-400">Kênh Telegram</div>
                                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                    {tgLink.replace('https://', '')}
                                </div>
                            </div>
                        </a>
                    </div>
                </nav>

                {mobileMenu && (
                    <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 lg:hidden space-y-3">
                        <form onSubmit={handleSearch} className="flex gap-2">
                            <input type="text" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Tìm sản phẩm..." className="h-9 flex-1 rounded-lg border border-slate-200 px-3 text-sm" />
                            <Button type="submit" size="sm" className="sk-primary-bg text-white">Tìm</Button>
                        </form>
                        <div className="grid grid-cols-2 gap-1.5 text-sm font-medium">
                            <Link href="/products" onClick={() => setMobileMenu(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100">Sản phẩm</Link>
                            <Link href="/recharge" onClick={() => setMobileMenu(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100">Nạp tiền</Link>
                            <Link href="/orders" onClick={() => setMobileMenu(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100">Đơn hàng</Link>
                            <Link href="/tickets" onClick={() => setMobileMenu(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100">Tickets</Link>
                            <Link href="/api-keys" onClick={() => setMobileMenu(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100">API Key</Link>
                            <Link href="/blogs" onClick={() => setMobileMenu(false)} className="rounded-lg px-3 py-2 hover:bg-slate-100">Blogs</Link>
                        </div>
                    </div>
                )}
            </header>

            <main className="flex-1">{children}</main>

            {/* Footer */}
            <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="mx-auto grid max-w-[1280px] gap-8 px-4 py-12 md:grid-cols-4">
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 font-black text-lg">
                            {logoUrl ? (
                                <img src={logoUrl} alt={siteName} className="h-12 max-w-[240px] object-contain" />
                            ) : (
                                <>
                                    <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--sk-accent)] to-[var(--sk-primary)] text-white">
                                        <KeyRound className="size-4" />
                                    </div>
                                    <span>{siteName}</span>
                                </>
                            )}
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                            {siteSettings?.site_tagline || 'Hệ thống bán Key bản quyền & Tài khoản số tự động 24/7.'}
                        </p>
                    </div>
                    <div>
                        <h4 className="mb-3 text-sm font-bold">Danh mục</h4>
                        <ul className="space-y-2 text-xs text-slate-500">
                            {navCategories.slice(0, 4).map((c) => (
                                <li key={c.id}><Link href={`/products?category=${c.slug}`} className="hover:text-[#2563eb]">{c.name}</Link></li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h4 className="mb-3 text-sm font-bold">Hỗ trợ</h4>
                        <ul className="space-y-2 text-xs text-slate-500">
                            <li><Link href="/faq" className="hover:text-[#2563eb]">FAQ</Link></li>
                            <li><Link href="/policy" className="hover:text-[#2563eb]">Chính sách bảo hành</Link></li>
                            <li><Link href="/tickets" className="hover:text-[#2563eb]">Ticket hỗ trợ</Link></li>
                            <li><Link href="/api-keys" className="hover:text-[#2563eb]">Tài liệu API</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="mb-3 text-sm font-bold">Liên hệ 24/7</h4>
                        <ul className="space-y-2 text-xs text-slate-500">
                            <li>Email: <strong className="text-slate-900 dark:text-white">{siteSettings?.contact_email || 'support@shopkey.vn'}</strong></li>
                            <li>Hotline: <strong className="text-slate-900 dark:text-white">{siteSettings?.contact_phone || '0947.838.128'}</strong></li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 py-4 text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} {siteName}. All rights reserved.
                </div>
            </footer>

            {/* Floating Blue Support Button (Exact KINGMMO style) */}
            <Link
                href="/tickets"
                title="Hỗ trợ trực tuyến"
                className="fixed bottom-6 right-6 z-40 flex size-13 items-center justify-center rounded-full sk-floating-btn text-white hover:scale-105 transition-transform"
            >
                <Headphones className="size-6" />
            </Link>
        </div>
    );
}
