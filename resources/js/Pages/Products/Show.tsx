import React, { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { toast } from '@/lib/toast';
import {
    CheckCircle2,
    ChevronRight,
    Clock,
    Headphones,
    Heart,
    Minus,
    Plus,
    ShieldCheck,
    ShoppingBag,
    ShoppingCart,
    Star,
    Tag,
    Zap,
} from 'lucide-react';
import { AppLayout } from '@/Layouts/AppLayout';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { formatCurrency, formatShortDate, getAvatarUrl } from '@/lib/format';
import type { PageProps, ProductCardData, ProductDetail } from '@/types';

interface Props {
    product: ProductDetail;
    isFavorited: boolean;
    relatedProducts: ProductCardData[];
}

export default function ProductShow({ product, isFavorited, relatedProducts }: Props) {
    const { auth } = usePage<PageProps>().props;
    const plans = product.active_plans || [];
    const [selectedPlanId, setSelectedPlanId] = useState<number>(plans[0]?.id || 0);
    const [quantity, setQuantity] = useState(1);
    const [customerInput, setCustomerInput] = useState('');
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [appliedCoupon, setAppliedCoupon] = useState('');
    const [busy, setBusy] = useState(false);

    const reviewForm = useForm({ rating: 5, comment: '' });

    const plan = plans.find((p) => p.id === selectedPlanId) || plans[0];
    const subtotal = plan ? plan.effective_price * quantity : 0;
    const finalTotal = Math.max(0, subtotal - discount);
    const planStock = plan?.is_instant ? (plan.available_stocks_count ?? 0) : 999;
    const inStock = !plan?.is_instant || planStock > 0;

    const handleApplyCoupon = async () => {
        if (!couponCode.trim()) return;
        try {
            const csrf = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
            const res = await fetch('/cart/validate-coupon', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf, Accept: 'application/json' },
                body: JSON.stringify({ code: couponCode, subtotal }),
            });
            const data = await res.json();
            if (res.ok && data.valid) {
                setDiscount(data.discount);
                setAppliedCoupon(data.code);
                toast.success(data.message);
            } else {
                setDiscount(0);
                setAppliedCoupon('');
                toast.error(data.message || 'Mã giảm giá không hợp lệ.');
            }
        } catch {
            toast.error('Không thể kiểm tra mã giảm giá.');
        }
    };

    const handleAddToCart = () => {
        if (!plan) return;
        setBusy(true);
        router.post('/cart/add', { plan_id: plan.id, quantity, customer_input: customerInput }, {
            preserveScroll: true,
            onFinish: () => setBusy(false),
        });
    };

    const handleBuyNow = () => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }
        if (!plan) return;
        setBusy(true);
        router.post('/buy-now', {
            plan_id: plan.id,
            quantity,
            coupon_code: appliedCoupon || null,
            customer_input: customerInput || null,
        }, {
            onFinish: () => setBusy(false),
        });
    };

    const handleToggleFav = () => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }
        router.post(`/products/${product.id}/favorite`, {}, { preserveScroll: true });
    };

    const handleReviewSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        reviewForm.post(`/products/${product.id}/reviews`, {
            preserveScroll: true,
            onSuccess: () => reviewForm.reset('comment'),
        });
    };

    return (
        <AppLayout>
            <Head title={product.name} />
            <div className="mx-auto max-w-[1280px] px-4 py-6 space-y-6">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
                    <Link href="/" className="hover:text-[#1d4ed8]">Trang chủ</Link>
                    <ChevronRight className="size-3.5 text-slate-400" />
                    <Link href="/products" className="hover:text-[#1d4ed8]">Sản phẩm</Link>
                    {product.category && (
                        <>
                            <ChevronRight className="size-3.5 text-slate-400" />
                            <Link href={`/products?category=${product.category.slug}`} className="hover:text-[#1d4ed8]">
                                {product.category.name}
                            </Link>
                        </>
                    )}
                    <ChevronRight className="size-3.5 text-slate-400" />
                    <span className="text-slate-900 font-medium truncate max-w-md">{product.name}</span>
                </nav>

                {/* Main 2-Column Layout */}
                <div className="grid gap-6 lg:grid-cols-12 items-start">
                    {/* Left Column */}
                    <div className="lg:col-span-8 space-y-5">
                        {/* Product Hero Card */}
                        <div className="rounded-2xl border border-slate-200/85 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                            <div className="flex items-start gap-4">
                                <div className="flex size-20 sm:size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 p-2.5">
                                    {product.image ? (
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="h-full w-full rounded-lg object-contain"
                                        />
                                    ) : (
                                        <ShoppingBag className="size-9 text-blue-500/70" />
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="space-y-2 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {product.category && (
                                                    <span className="inline-flex rounded-full bg-[var(--sk-primary-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--sk-primary)]">
                                                        {product.category.name}
                                                    </span>
                                                )}
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                                        inStock
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : 'bg-rose-50 text-rose-600'
                                                    }`}
                                                >
                                                    <span className={`size-1.5 rounded-full ${inStock ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                                    {inStock ? (plan?.is_instant ? `Còn ${planStock.toLocaleString('vi-VN')}` : 'Sẵn sàng Order') : 'Tạm hết hàng'}
                                                </span>
                                            </div>
                                            <h1 className="text-xl sm:text-2xl font-extrabold leading-snug tracking-tight text-slate-900">
                                                {product.name}
                                            </h1>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleToggleFav}
                                            title="Yêu thích"
                                            className={`flex size-9 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                                                isFavorited
                                                    ? 'border-rose-200 bg-rose-50 text-rose-500'
                                                    : 'border-slate-200 bg-white text-slate-400 hover:text-rose-500 hover:border-rose-200'
                                            }`}
                                        >
                                            <Heart className={`size-4 ${isFavorited ? 'fill-rose-500' : ''}`} />
                                        </button>
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                                            {Number(product.rating || 5).toFixed(1)} ({product.rating_count} đánh giá)
                                        </span>
                                        <span>•</span>
                                        <span>Đã bán <strong className="text-slate-700">{product.sold.toLocaleString('vi-VN')}</strong></span>
                                        <span>•</span>
                                        <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                                            <Zap className="size-3.5" /> Giao tự động 24/7
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {product.short_description && (
                                <p className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-3 text-sm text-slate-600 leading-relaxed">
                                    {product.short_description}
                                </p>
                            )}

                            {/* Plan Selector */}
                            {plans.length > 0 && (
                                <div className="space-y-2.5">
                                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Chọn gói sản phẩm</div>
                                    <div className="grid gap-2.5 sm:grid-cols-2">
                                        {plans.map((p) => {
                                            const active = p.id === plan?.id;
                                            const stock = p.is_instant ? (p.available_stocks_count ?? 0) : 999;
                                            return (
                                                <button
                                                    key={p.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedPlanId(p.id);
                                                        setDiscount(0);
                                                        setAppliedCoupon('');
                                                    }}
                                                    className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                                                        active
                                                            ? 'border-[var(--sk-primary)] bg-[var(--sk-primary-soft)]/70 ring-2 ring-[var(--sk-primary)]/15'
                                                            : 'border-slate-200 bg-white hover:border-[var(--sk-primary)]/50'
                                                    }`}
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <span className="text-[13.5px] font-bold text-slate-900 line-clamp-1">{p.name}</span>
                                                        {p.is_instant ? (
                                                            <Zap className="size-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                                        ) : (
                                                            <Clock className="size-3.5 text-amber-600 shrink-0 mt-0.5" />
                                                        )}
                                                    </div>
                                                    <div className="mt-1.5 flex items-baseline gap-2">
                                                        <span className="text-[15px] font-extrabold text-[var(--sk-primary)] tabular-nums">
                                                            {formatCurrency(p.effective_price)}
                                                        </span>
                                                        {p.sale_price > 0 && p.sale_price < p.price && (
                                                            <span className="text-xs text-slate-400 line-through tabular-nums">
                                                                {formatCurrency(p.price)}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="mt-1 text-[11px] text-slate-500 flex items-center justify-between">
                                                        <span>{p.duration_label}</span>
                                                        <span className={stock > 0 ? 'text-emerald-600 font-medium' : 'text-rose-500 font-medium'}>
                                                            {p.is_instant ? (stock > 0 ? `Kho: ${stock.toLocaleString('vi-VN')}` : 'Hết hàng') : 'Đặt nâng cấp'}
                                                        </span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {plan?.requires_customer_input && (
                                <div className="space-y-1.5">
                                    <label htmlFor="customerInput" className="text-xs font-bold text-slate-700">
                                        {plan.customer_input_label || 'Thông tin tài khoản cần nâng cấp'}
                                    </label>
                                    <Input
                                        id="customerInput"
                                        value={customerInput}
                                        onChange={(e) => setCustomerInput(e.target.value)}
                                        placeholder="Ví dụ: emailcuaban@gmail.com"
                                        className="rounded-xl"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Description */}
                        <div className="rounded-2xl border border-slate-200/85 bg-white p-5 sm:p-6 shadow-xs space-y-3">
                            <h2 className="text-base font-extrabold text-slate-900">Mô tả chi tiết sản phẩm</h2>
                            <div
                                className="prose prose-sm max-w-none text-slate-600 leading-relaxed whitespace-pre-line"
                                dangerouslySetInnerHTML={{
                                    __html: product.description || '<p>Đang cập nhật mô tả sản phẩm.</p>',
                                }}
                            />
                        </div>

                        {/* Reviews */}
                        <div className="rounded-2xl border border-slate-200/85 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                            <h2 className="text-base font-extrabold text-slate-900">
                                Đánh giá khách hàng ({product.rating_count})
                            </h2>

                            {auth.user && (
                                <form onSubmit={handleReviewSubmit} className="space-y-3 rounded-xl bg-slate-50 p-4 border border-slate-200/80">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-semibold text-slate-700">Chọn số sao:</span>
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => reviewForm.setData('rating', star)}
                                                className="cursor-pointer"
                                            >
                                                <Star className={`size-4 ${star <= reviewForm.data.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                                            </button>
                                        ))}
                                    </div>
                                    <Textarea
                                        placeholder="Chia sẻ trải nghiệm sử dụng sản phẩm..."
                                        value={reviewForm.data.comment}
                                        onChange={(e) => reviewForm.setData('comment', e.target.value)}
                                        className="rounded-xl bg-white"
                                        required
                                    />
                                    <Button type="submit" size="sm" className="rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white" disabled={reviewForm.processing}>
                                        Gửi đánh giá
                                    </Button>
                                </form>
                            )}

                            <div className="space-y-3">
                                {product.reviews.length === 0 ? (
                                    <p className="text-sm text-slate-500">Chưa có đánh giá nào cho sản phẩm này.</p>
                                ) : (
                                    product.reviews.map((r) => (
                                        <div key={r.id} className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                                            <img
                                                src={getAvatarUrl(r.user?.name || 'Khách hàng', '1d4ed8')}
                                                alt={r.user?.name || 'Khách hàng'}
                                                className="size-9 rounded-full shrink-0"
                                            />
                                            <div className="min-w-0 flex-1 space-y-1">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="font-bold text-slate-800">{r.user?.name || 'Khách hàng'}</span>
                                                    <span className="text-slate-400">{formatShortDate(r.created_at)}</span>
                                                </div>
                                                <div className="flex gap-0.5">
                                                    {[1, 2, 3, 4, 5].map((s) => (
                                                        <Star key={s} className={`size-3 ${s <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                                                    ))}
                                                </div>
                                                <p className="text-sm text-slate-600">{r.comment}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Sticky Checkout Box */}
                    <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
                        <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-sm space-y-4">
                            <div className="border-b border-slate-100 pb-3">
                                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Giá thanh toán</div>
                                <div className="mt-1 flex items-baseline gap-2">
                                    <span className="text-2xl font-black text-[var(--sk-primary)] tabular-nums">
                                        {formatCurrency(finalTotal)}
                                    </span>
                                    {discount > 0 && (
                                        <span className="text-xs text-slate-400 line-through tabular-nums">
                                            {formatCurrency(subtotal)}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Quantity Stepper */}
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-sm font-semibold text-slate-700">Số lượng</span>
                                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                        className="flex size-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white hover:shadow-xs cursor-pointer"
                                    >
                                        <Minus className="size-3.5" />
                                    </button>
                                    <input
                                        type="number"
                                        min={1}
                                        max={50}
                                        value={quantity}
                                        onChange={(e) => setQuantity(Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))}
                                        className="w-12 bg-transparent text-center text-sm font-bold text-slate-900 focus:outline-none tabular-nums"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                                        className="flex size-8 items-center justify-center rounded-lg text-slate-600 hover:bg-white hover:shadow-xs cursor-pointer"
                                    >
                                        <Plus className="size-3.5" />
                                    </button>
                                </div>
                            </div>

                            {/* Coupon */}
                            <div className="space-y-1.5">
                                <div className="text-xs font-semibold text-slate-600">Mã giảm giá</div>
                                <div className="flex gap-2">
                                    <Input
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                        placeholder="VD: SHOPKEY10"
                                        className="rounded-xl font-mono text-xs"
                                    />
                                    <Button type="button" variant="outline" className="rounded-xl shrink-0" onClick={handleApplyCoupon}>
                                        <Tag className="size-4" /> Áp dụng
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs">
                                <div className="flex justify-between text-slate-500">
                                    <span>Đơn giá</span>
                                    <span className="tabular-nums font-medium text-slate-700">{plan ? formatCurrency(plan.effective_price) : '0 đ'}</span>
                                </div>
                                <div className="flex justify-between text-slate-500">
                                    <span>Tạm tính ({quantity} SP)</span>
                                    <span className="tabular-nums font-medium text-slate-700">{formatCurrency(subtotal)}</span>
                                </div>
                                {discount > 0 && (
                                    <div className="flex justify-between text-emerald-600 font-semibold">
                                        <span>Giảm giá ({appliedCoupon})</span>
                                        <span className="tabular-nums">-{formatCurrency(discount)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2.5">
                                <Button
                                    size="lg"
                                    className="w-full rounded-xl sk-primary-bg text-white font-bold shadow-sm"
                                    onClick={handleBuyNow}
                                    disabled={busy || !plan || !inStock}
                                >
                                    <Zap className="size-4" /> {inStock ? 'Mua ngay bằng ví' : 'Tạm hết hàng'}
                                </Button>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="w-full rounded-xl font-semibold"
                                    onClick={handleAddToCart}
                                    disabled={busy || !plan || !inStock}
                                >
                                    <ShoppingCart className="size-4" /> Thêm vào giỏ hàng
                                </Button>
                            </div>
                        </div>

                        {/* Trust Card */}
                        <div className="rounded-2xl border border-slate-200/85 bg-white p-4 shadow-xs space-y-2.5 text-xs text-slate-600">
                            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                                <ShieldCheck className="size-4 text-emerald-600" /> Cam kết từ ShopKey
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="size-3.5 text-[#1d4ed8] shrink-0" /> Bảo hành 1 đổi 1 theo đúng thời hạn gói
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="size-3.5 text-[#1d4ed8] shrink-0" /> Giao hàng tự động 24/7 ngay sau thanh toán
                            </div>
                            <div className="flex items-center gap-2">
                                <Headphones className="size-3.5 text-[#1d4ed8] shrink-0" /> Hỗ trợ kỹ thuật nhanh qua Ticket / Telegram
                            </div>
                        </div>
                    </div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <section className="space-y-4 pt-2">
                        <h2 className="text-lg font-extrabold text-slate-900">Sản phẩm liên quan</h2>
                        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                            {relatedProducts.map((p) => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </AppLayout>
    );
}
