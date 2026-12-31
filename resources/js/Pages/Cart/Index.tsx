import { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { toast } from '@/lib/toast';
import { ShoppingCart, Tag, Trash2, Wallet } from 'lucide-react';
import { AppLayout } from '@/Layouts/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { formatCurrency } from '@/lib/format';
import type { PageProps, ProductPlan } from '@/types';

interface CartItemRow {
    id: number;
    quantity: number;
    customer_input?: string | null;
    product: { id: number; name: string; slug: string; image?: string };
    plan: ProductPlan;
}

export default function CartIndex({ items }: { items: CartItemRow[] }) {
    const { auth } = usePage<PageProps>().props;
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [appliedCoupon, setAppliedCoupon] = useState('');

    const subtotal = items.reduce((sum, item) => sum + item.plan.effective_price * item.quantity, 0);
    const total = Math.max(0, subtotal - discount);

    const handleApplyCoupon = async () => {
        if (!couponCode.trim()) return;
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
    };

    const handleCheckout = () => {
        if (!auth.user) {
            router.visit('/login');
            return;
        }
        router.post('/cart/checkout', { coupon_code: appliedCoupon || null });
    };

    return (
        <AppLayout>
            <Head title="Giỏ hàng" />
            <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <ShoppingCart className="size-6 text-primary" /> Giỏ hàng của bạn ({items.length})
                </h1>

                {items.length === 0 ? (
                    <Card className="p-12 text-center space-y-4">
                        <p className="text-muted-foreground">Giỏ hàng của bạn đang trống.</p>
                        <Button asChild><Link href="/products">Tiếp tục mua sắm</Link></Button>
                    </Card>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-12">
                        <div className="lg:col-span-8 space-y-3">
                            {items.map((item) => (
                                <Card key={item.id} className="p-4 flex-row items-center gap-4">
                                    {item.product.image && (
                                        <img src={item.product.image} alt="" className="size-20 rounded-lg object-cover shrink-0 bg-muted" />
                                    )}
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <Link href={`/products/${item.product.slug}`} className="font-semibold text-sm hover:text-primary line-clamp-1">
                                            {item.product.name}
                                        </Link>
                                        <div className="text-xs text-muted-foreground">{item.plan.name}</div>
                                        {item.customer_input && (
                                            <div className="text-xs text-primary">Thông tin: {item.customer_input}</div>
                                        )}
                                        <div className="text-sm font-bold text-primary">
                                            {formatCurrency(item.plan.effective_price)}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Input
                                            type="number"
                                            min={1}
                                            max={50}
                                            className="w-16 text-center"
                                            value={item.quantity}
                                            onChange={(e) => {
                                                const q = Math.max(1, parseInt(e.target.value) || 1);
                                                router.patch(`/cart/${item.id}`, { quantity: q }, { preserveScroll: true });
                                            }}
                                        />
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-destructive hover:bg-destructive/10"
                                            onClick={() => router.delete(`/cart/${item.id}`, { preserveScroll: true })}
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>

                        <div className="lg:col-span-4">
                            <Card className="sticky top-24">
                                <CardHeader>
                                    <CardTitle>Tóm tắt đơn hàng</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Mã giảm giá (SHOPKEY10)"
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                        />
                                        <Button variant="outline" onClick={handleApplyCoupon}><Tag className="size-4" /></Button>
                                    </div>
                                    <Separator />
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between text-muted-foreground">
                                            <span>Tạm tính</span>
                                            <span>{formatCurrency(subtotal)}</span>
                                        </div>
                                        {discount > 0 && (
                                            <div className="flex justify-between text-emerald-600 font-medium">
                                                <span>Giảm giá ({appliedCoupon})</span>
                                                <span>-{formatCurrency(discount)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-base font-bold pt-2">
                                            <span>Tổng cộng</span>
                                            <span className="text-primary">{formatCurrency(total)}</span>
                                        </div>
                                    </div>
                                    {auth.user && (
                                        <div className="rounded-lg bg-muted/60 px-3 py-2 text-xs flex items-center justify-between">
                                            <span className="flex items-center gap-1.5"><Wallet className="size-3.5 text-primary" /> Số dư ví</span>
                                            <span className="font-semibold">{formatCurrency(auth.user.balance)}</span>
                                        </div>
                                    )}
                                    <Button className="w-full" size="lg" onClick={handleCheckout}>
                                        Thanh toán ngay
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
