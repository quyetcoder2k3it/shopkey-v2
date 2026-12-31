import { Link, router, usePage } from '@inertiajs/react';
import { Heart, ShoppingBag, ShoppingCart, Star } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import type { PageProps, ProductCardData } from '@/types';

export function ProductCard({ product }: { product: ProductCardData }) {
    const { auth } = usePage<PageProps>().props;
    const discountPercent =
        product.original_price > product.min_price && product.original_price > 0
            ? Math.round(((product.original_price - product.min_price) / product.original_price) * 100)
            : 0;

    const handleFav = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!auth.user) {
            router.visit('/login');
            return;
        }
        router.post(`/products/${product.id}/favorite`, {}, { preserveScroll: true });
    };

    const inStock = !product.has_instant || product.total_stock > 0;

    return (
        <div className="group relative flex flex-col rounded-2xl border border-slate-200/85 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--sk-primary)]/45 hover:shadow-[0_10px_28px_rgba(15,23,42,0.08)]">
            <Link href={`/products/${product.slug}`} className="flex flex-1 flex-col gap-3">
                {/* Top: Crisp Square Icon + Meta + Fav */}
                <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 p-1.5">
                        {product.image ? (
                            <img
                                src={product.image}
                                alt={product.name}
                                className="h-full w-full rounded-md object-contain"
                                loading="lazy"
                            />
                        ) : (
                            <ShoppingBag className="size-5 text-blue-500/70" />
                        )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex max-w-[140px] truncate rounded-full bg-[var(--sk-primary-soft)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--sk-primary)]">
                                {product.category?.name || 'Digital'}
                            </span>
                            <button
                                type="button"
                                onClick={handleFav}
                                title="Yêu thích"
                                className="flex size-6 shrink-0 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-rose-50 hover:text-rose-500 cursor-pointer"
                            >
                                <Heart className="size-3.5" />
                            </button>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            <span className="inline-flex items-center gap-0.5 tabular-nums font-medium text-slate-600">
                                <Star className="size-3 fill-amber-400 text-amber-400" />
                                {Number(product.rating || 5).toFixed(1)}
                            </span>
                            <span>•</span>
                            <span className="tabular-nums">Đã bán {product.sold.toLocaleString('vi-VN')}</span>
                        </div>
                    </div>
                </div>

                {/* Title */}
                <h3 className="line-clamp-2 min-h-[2.65em] text-[14px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-[var(--sk-primary)]">
                    {product.name}
                </h3>

                {/* Status Row */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {product.has_instant ? (
                        <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold ${
                                inStock
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-rose-50 text-rose-600'
                            }`}
                        >
                            <span className={`size-1.5 rounded-full ${inStock ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                            {inStock ? `Kho: ${product.total_stock.toLocaleString('vi-VN')}` : 'Hết hàng'}
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                            <span className="size-1.5 rounded-full bg-slate-400" /> Đặt hàng
                        </span>
                    )}

                    {discountPercent > 0 && (
                        <span className="rounded-md bg-rose-50 px-1.5 py-0.5 font-bold text-rose-600">
                            -{discountPercent}%
                        </span>
                    )}
                </div>

                {/* Footer: Price + Buy Pill */}
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="min-w-0">
                        <div className="text-[16px] font-extrabold leading-none tracking-tight tabular-nums text-[var(--sk-primary)]">
                            {product.min_price > 0 ? formatCurrency(product.min_price) : 'Liên hệ'}
                        </div>
                        {discountPercent > 0 && (
                            <div className="mt-0.5 text-[11px] text-slate-400 line-through tabular-nums">
                                {formatCurrency(product.original_price)}
                            </div>
                        )}
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--sk-primary-soft)] px-3 py-1.5 text-[12px] font-bold text-[var(--sk-primary)] transition-colors group-hover:bg-[var(--sk-primary)] group-hover:text-white">
                        <ShoppingCart className="size-3.5" /> Mua ngay
                    </span>
                </div>
            </Link>
        </div>
    );
}
