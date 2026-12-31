import { useEffect, useRef, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Bot,
    ChevronLeft,
    ChevronRight,
    Code2,
    FileSpreadsheet,
    Film,
    Flame,
    Headphones,
    KeyRound,
    Layers,
    Megaphone,
    Monitor,
    Music,
    Palette,
    PlayCircle,
    ShieldCheck,
    Sparkles,
    Trophy,
    Wand2,
    X,
    Zap,
} from 'lucide-react';
import { AppLayout } from '@/Layouts/AppLayout';
import { ProductCard } from '@/components/ProductCard';
import { formatCurrency } from '@/lib/format';
import type { Category, PageProps, ProductCardData } from '@/types';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    Sparkles, PlayCircle, Palette, KeyRound, Bot, Code2, Film, Music, Wand2, FileSpreadsheet, Monitor, ShieldCheck,
};

interface HomeProps {
    sliders: { id: number; title: string; subtitle?: string; badge?: string; image?: string; link?: string }[];
    banners?: { id: number; title?: string; image?: string; link?: string }[];
    parentCategories: Category[];
    childCategories: Category[];
    flashSale?: {
        id: number;
        name: string;
        ends_at: string;
        items: {
            id: number;
            sale_price: number;
            stock_limit: number;
            sold_count: number;
            product: { id: number; name: string; slug: string; image?: string };
            plan: { id: number; name: string; price: number };
        }[];
    } | null;
    featuredProducts: ProductCardData[];
    bestSelling?: ProductCardData[];
}

export default function Home({
    sliders,
    banners = [],
    parentCategories,
    childCategories,
    flashSale,
    featuredProducts,
    bestSelling = [],
}: HomeProps) {
    const { siteSettings } = usePage<PageProps>().props;
    const [activeParent, setActiveParent] = useState<number | 'all'>('all');
    const [slideIdx, setSlideIdx] = useState(0);
    const [noticeVisible, setNoticeVisible] = useState(true);
    const [visibleCount, setVisibleCount] = useState(16);
    const bestScrollRef = useRef<HTMLDivElement>(null);
    const catScrollRef = useRef<HTMLDivElement>(null);

    const scrollBest = (dir: -1 | 1) => {
        bestScrollRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
    };

    const scrollCat = (dir: -1 | 1) => {
        catScrollRef.current?.scrollBy({ left: dir * 360, behavior: 'smooth' });
    };

    useEffect(() => {
        if (sliders.length <= 1) return;
        const ms = Math.max(2000, Number(siteSettings?.slider_autoplay_ms || 5500));
        const id = setInterval(() => setSlideIdx((p) => (p + 1) % sliders.length), ms);
        return () => clearInterval(id);
    }, [sliders.length, siteSettings?.slider_autoplay_ms]);

    const activeSlide = sliders[slideIdx] || sliders[0];
    const visibleChildren =
        activeParent === 'all'
            ? childCategories
            : childCategories.filter((c) => c.parent_id === activeParent);

    const totalProductsCount = childCategories.reduce((s, c) => s + (c.products_count || 0), 0) || featuredProducts.length;
    const realBanners = (banners || []).filter((b) => !!b.image);

    const trustHighlights = [
        { title: 'Giao hàng tự động', desc: 'Nhận key & tài khoản ngay sau 3 giây', href: '/products', icon: Zap, tone: 'bg-blue-50 text-blue-600' },
        { title: 'Bảo hành rõ ràng', desc: 'Hỗ trợ 1 đổi 1 theo đúng thời hạn gói', href: '/pages/policy', icon: ShieldCheck, tone: 'bg-emerald-50 text-emerald-600' },
        { title: 'Nạp tiền VietQR 24/7', desc: 'Cộng số dư tự động không chờ duyệt', href: '/recharge', icon: KeyRound, tone: 'bg-violet-50 text-violet-600' },
        { title: 'Hỗ trợ trực tiếp', desc: 'Xử lý ticket & bảo hành nhanh chóng', href: '/tickets', icon: Headphones, tone: 'bg-amber-50 text-amber-600' },
    ];

    return (
        <AppLayout>
            <Head title="Trang chủ - Key bản quyền & Tài khoản số tự động" />

            <div className="mx-auto max-w-[1280px] px-4 py-6 space-y-6">
                {/* 1. Main Hero Banner Slider (full-bleed real image from /admin/sliders) */}
                {activeSlide && (
                    <section className="group relative overflow-hidden rounded-[18px] bg-slate-900 border border-slate-200/80 shadow-sm">
                        <Link href={activeSlide.link || '/products'} className="block relative h-[260px] sm:h-[340px] md:h-[380px] w-full">
                            {activeSlide.image && (
                                <img
                                    src={activeSlide.image}
                                    alt={activeSlide.title || 'Banner'}
                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.015]"
                                />
                            )}
                            {(activeSlide.title || activeSlide.subtitle) && (
                                <>
                                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/35 to-transparent" />
                                    <div className="relative z-10 flex h-full flex-col justify-center px-10 sm:px-16 max-w-xl text-white">
                                        {activeSlide.badge && (
                                            <span className="mb-2.5 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-xs">
                                                {activeSlide.badge}
                                            </span>
                                        )}
                                        {activeSlide.title && (
                                            <h1 className="text-2xl sm:text-4xl font-bold leading-tight tracking-tight">
                                                {activeSlide.title}
                                            </h1>
                                        )}
                                        {activeSlide.subtitle && (
                                            <p className="mt-2.5 text-sm sm:text-base text-slate-100/90 max-w-md line-clamp-2">
                                                {activeSlide.subtitle}
                                            </p>
                                        )}
                                    </div>
                                </>
                            )}
                        </Link>

                        {sliders.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setSlideIdx((slideIdx - 1 + sliders.length) % sliders.length)}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 flex size-9 items-center justify-center rounded-full bg-white/95 text-slate-800 shadow-md hover:bg-white hover:scale-105 transition-all cursor-pointer"
                                    aria-label="Slide trước"
                                >
                                    <ChevronLeft className="size-5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSlideIdx((slideIdx + 1) % sliders.length)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 z-10 flex size-9 items-center justify-center rounded-full bg-white/95 text-slate-800 shadow-md hover:bg-white hover:scale-105 transition-all cursor-pointer"
                                    aria-label="Slide tiếp"
                                >
                                    <ChevronRight className="size-5" />
                                </button>
                                <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
                                    {sliders.map((_, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => setSlideIdx(i)}
                                            className={`h-1.5 rounded-full transition-all cursor-pointer ${i === slideIdx ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'}`}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </section>
                )}

                {/* 2. Real Banner Images from Admin (or clean minimalist value cards) */}
                {realBanners.length > 0 ? (
                    <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                        {realBanners.slice(0, 4).map((b) => (
                            <Link
                                key={b.id}
                                href={b.link || '/products'}
                                className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <img
                                    src={b.image}
                                    alt={b.title || 'Banner'}
                                    className="h-[116px] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                            </Link>
                        ))}
                    </section>
                ) : (
                    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {trustHighlights.map((item, i) => (
                            <Link
                                key={i}
                                href={item.href}
                                className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all hover:border-blue-200 hover:shadow-sm"
                            >
                                <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${item.tone}`}>
                                    <item.icon className="size-5" />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-[13.5px] font-bold text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                                        {item.title}
                                    </div>
                                    <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                                        {item.desc}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </section>
                )}

                {/* 2.5 Dismissible Announcement Bar (matches original SHOPKEY PHP) */}
                {noticeVisible && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 border-l-4 border-l-[var(--sk-primary)] bg-white px-4 py-3 shadow-xs">
                        <div className="flex items-center gap-2.5 text-[13.5px] text-slate-700 min-w-0">
                            <Megaphone className="size-4 shrink-0 text-[var(--sk-primary)]" />
                            <span className="truncate">
                                {siteSettings?.notice_home || (
                                    <>Chào mừng bạn đến với hệ thống <strong>{siteSettings?.site_name || 'SHOPKEY.VN'}</strong> — Giao hàng tự động 24/7</>
                                )}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setNoticeVisible(false)}
                            className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                            aria-label="Đóng thông báo"
                        >
                            <X className="size-4" />
                        </button>
                    </div>
                )}

                {/* 3. Category Filter Pills with Count Badges */}
                {childCategories.length > 0 && (
                    <section className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => setActiveParent('all')}
                                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-all cursor-pointer border ${
                                    activeParent === 'all'
                                        ? 'bg-[var(--sk-primary)] text-white border-[var(--sk-primary)] shadow-xs'
                                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[var(--sk-primary)]'
                                }`}
                            >
                                <Layers className="size-3.5" />
                                <span>Tất cả</span>
                                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${activeParent === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                                    {totalProductsCount}
                                </span>
                            </button>

                            {parentCategories.map((p) => {
                                const childCount = childCategories.filter((c) => c.parent_id === p.id).reduce((s, c) => s + (c.products_count || 0), 0);
                                const active = activeParent === p.id;
                                return (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => setActiveParent(p.id)}
                                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-all cursor-pointer border ${
                                            active
                                                ? 'bg-[var(--sk-primary)] text-white border-[var(--sk-primary)] shadow-xs'
                                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[var(--sk-primary)]'
                                        }`}
                                    >
                                        <span>{p.name}</span>
                                        <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${active ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                                            {childCount}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Horizontal Icon Category Carousel Strip with Scroll Arrows */}
                        <div className="relative rounded-[18px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
                            <button
                                type="button"
                                onClick={() => scrollCat(-1)}
                                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 hidden sm:flex size-8 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-600 shadow-sm hover:border-[var(--sk-primary)] hover:text-[var(--sk-primary)] cursor-pointer"
                                aria-label="Cuộn danh mục trái"
                            >
                                <ChevronLeft className="size-4" />
                            </button>

                            <div
                                ref={catScrollRef}
                                className="flex gap-2.5 overflow-x-auto scrollbar-none scroll-smooth px-1 sm:px-8"
                            >
                                {visibleChildren.map((cat) => {
                                    const Icon = (cat.icon && iconMap[cat.icon]) || Sparkles;
                                    return (
                                        <Link
                                            key={cat.id}
                                            href={`/products?category=${cat.slug}`}
                                            className="group flex min-w-[112px] max-w-[126px] shrink-0 flex-col items-center justify-start rounded-xl border border-slate-100 bg-slate-50/40 px-2.5 py-3.5 text-center transition-all hover:border-[var(--sk-primary)]/40 hover:bg-[var(--sk-primary-soft)]/50 hover:shadow-xs"
                                        >
                                            <div className="mb-2 flex size-10 items-center justify-center overflow-hidden rounded-xl bg-white border border-slate-200/70 text-[var(--sk-primary)] shadow-2xs p-1 transition-transform group-hover:scale-110">
                                                {cat.image ? (
                                                    <img src={cat.image} alt={cat.name} className="size-full rounded-lg object-contain" />
                                                ) : (
                                                    <Icon className="size-5" />
                                                )}
                                            </div>
                                            <span className="text-[12.5px] font-bold leading-tight text-slate-800 dark:text-slate-100 line-clamp-2 group-hover:text-[var(--sk-primary)]">
                                                {cat.name}
                                            </span>
                                            <span className="mt-0.5 text-[10.5px] text-slate-400">
                                                {cat.products_count ?? 0} SP
                                            </span>
                                        </Link>
                                    );
                                })}
                            </div>

                            <button
                                type="button"
                                onClick={() => scrollCat(1)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 hidden sm:flex size-8 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-600 shadow-sm hover:border-[var(--sk-primary)] hover:text-[var(--sk-primary)] cursor-pointer"
                                aria-label="Cuộn danh mục phải"
                            >
                                <ChevronRight className="size-4" />
                            </button>
                        </div>
                    </section>
                )}

                {/* 4. Flash Sale (if active) */}
                {flashSale && flashSale.items.length > 0 && (
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="flex items-center gap-2 text-xl font-bold">
                                <Zap className="size-5 fill-rose-500 text-rose-500" /> {flashSale.name}
                            </h2>
                            <Link href="/products" className="text-sm font-semibold text-[var(--sk-primary)] hover:underline flex items-center gap-1">
                                Xem tất cả <ArrowRight className="size-4" />
                            </Link>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {flashSale.items.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`/products/${item.product.slug}`}
                                    className="group overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 hover:shadow-md hover:border-[var(--sk-primary)]/40 transition-all"
                                >
                                    <div className="aspect-[16/10] overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                                        {item.product.image && <img src={item.product.image} alt="" className="h-full w-full object-cover group-hover:scale-105 transition-transform" />}
                                    </div>
                                    <div className="pt-3 space-y-1">
                                        <div className="font-bold text-sm line-clamp-1">{item.product.name}</div>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-base font-extrabold text-rose-600">{formatCurrency(item.sale_price)}</span>
                                            <span className="text-xs text-slate-400 line-through">{formatCurrency(item.plan.price)}</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* 5. Featured Products Grid with Load More */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                                <Flame className="size-5 text-orange-500" />
                                Sản phẩm nổi bật
                                <span className="inline-flex items-center rounded-full bg-[var(--sk-primary-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--sk-primary)]">
                                    {featuredProducts.length}
                                </span>
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">Khám phá bộ sưu tập sản phẩm chất lượng cao giao tự động 24/7</p>
                        </div>
                        <Link
                            href="/products"
                            className="inline-flex items-center gap-1.5 rounded-full sk-primary-bg px-4 py-2 text-xs font-semibold text-white transition-colors"
                        >
                            Xem tất cả <ArrowRight className="size-3.5" />
                        </Link>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {featuredProducts.slice(0, visibleCount).map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>

                    {visibleCount < featuredProducts.length && (
                        <div className="flex justify-center pt-2">
                            <button
                                type="button"
                                onClick={() => setVisibleCount((c) => c + 16)}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition-all hover:border-[var(--sk-primary)] hover:text-[var(--sk-primary)] cursor-pointer"
                            >
                                Tải thêm sản phẩm ({featuredProducts.length - visibleCount} còn lại)
                            </button>
                        </div>
                    )}
                </section>

                {/* 6. Best Selling Carousel (matches original SHOPKEY PHP) */}
                {bestSelling.length > 0 && (
                    <section className="space-y-4 border-t border-slate-200/80 pt-7">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                                    <Trophy className="size-5 text-amber-500" />
                                    Sản phẩm bán chạy
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">Top sản phẩm được mua nhiều nhất</p>
                            </div>
                            <Link
                                href="/products?sort=best_selling"
                                className="inline-flex items-center gap-1.5 rounded-full sk-primary-bg px-4 py-2 text-xs font-semibold text-white transition-colors"
                            >
                                Xem tất cả <ArrowRight className="size-3.5" />
                            </Link>
                        </div>

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => scrollBest(-1)}
                                className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 hidden sm:flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md hover:border-[var(--sk-primary)] hover:text-[var(--sk-primary)] cursor-pointer"
                                aria-label="Cuộn trái"
                            >
                                <ChevronLeft className="size-4" />
                            </button>

                            <div
                                ref={bestScrollRef}
                                className="flex gap-4 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory"
                            >
                                {bestSelling.map((product) => (
                                    <div key={product.id} className="w-[280px] shrink-0 snap-start">
                                        <ProductCard product={product} />
                                    </div>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={() => scrollBest(1)}
                                className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 hidden sm:flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md hover:border-[var(--sk-primary)] hover:text-[var(--sk-primary)] cursor-pointer"
                                aria-label="Cuộn phải"
                            >
                                <ChevronRight className="size-4" />
                            </button>
                        </div>
                    </section>
                )}
            </div>
        </AppLayout>
    );
}
