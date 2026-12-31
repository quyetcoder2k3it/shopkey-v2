import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Download, Eye, Search, ShoppingBag } from 'lucide-react';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate, getStatusLabel, getStatusVariant } from '@/lib/format';
import type { Pagination } from '@/types';

interface OrderRow {
    id: number;
    trans_id: string;
    product_name: string;
    plan_name: string;
    quantity: number;
    final_amount: number;
    status: string;
    created_at: string;
}

export default function Orders({
    orders,
    filters,
}: {
    orders: Pagination<OrderRow>;
    filters: { status: string; keyword: string };
}) {
    const [keyword, setKeyword] = useState(filters.keyword || '');

    return (
        <AccountLayout>
            <Head title="Đơn hàng của tôi" />
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold flex items-center gap-2">
                            <ShoppingBag className="size-5 text-primary" /> Đơn hàng của tôi
                        </h1>
                        <p className="text-xs text-muted-foreground mt-0.5">Tổng cộng {orders.total} đơn hàng</p>
                    </div>
                </div>

                <Card className="p-3.5 flex-row flex-wrap items-center justify-between gap-3">
                    <form
                        onSubmit={(e) => { e.preventDefault(); router.get('/orders', { status: filters.status, keyword }, { preserveState: true }); }}
                        className="flex gap-2 w-full sm:w-72"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input className="pl-9" placeholder="Mã đơn / tên SP..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
                        </div>
                    </form>
                    <div className="flex flex-wrap gap-1">
                        {[
                            { v: 'all', l: 'Tất cả' },
                            { v: 'completed', l: 'Hoàn thành' },
                            { v: 'pending', l: 'Chờ xử lý' },
                            { v: 'processing', l: 'Đang xử lý' },
                            { v: 'refunded', l: 'Hoàn tiền' },
                        ].map((s) => (
                            <button
                                key={s.v}
                                type="button"
                                onClick={() => router.get('/orders', { status: s.v, keyword }, { preserveState: true })}
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                    filters.status === s.v ? 'bg-primary text-white' : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                {s.l}
                            </button>
                        ))}
                    </div>
                </Card>

                <Card className="overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Mã đơn</TableHead>
                                <TableHead>Sản phẩm / Gói</TableHead>
                                <TableHead>SL</TableHead>
                                <TableHead>Tổng tiền</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead>Ngày mua</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                                        Bạn chưa có đơn hàng nào.{' '}
                                        <Link href="/products" className="text-primary font-semibold hover:underline">Mua ngay →</Link>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                orders.data.map((o) => (
                                    <TableRow key={o.id}>
                                        <TableCell className="font-mono text-xs font-bold text-primary">{o.trans_id}</TableCell>
                                        <TableCell>
                                            <div className="font-semibold text-[13px]">{o.product_name}</div>
                                            <div className="text-[11px] text-muted-foreground">{o.plan_name}</div>
                                        </TableCell>
                                        <TableCell className="font-medium">x{o.quantity}</TableCell>
                                        <TableCell className="font-bold text-[#dc2626] dark:text-rose-400 whitespace-nowrap">{formatCurrency(o.final_amount)}</TableCell>
                                        <TableCell><Badge variant={getStatusVariant(o.status)}>{getStatusLabel(o.status)}</Badge></TableCell>
                                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(o.created_at)}</TableCell>
                                        <TableCell className="text-right space-x-1 whitespace-nowrap">
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={`/orders/${o.trans_id}`}><Eye className="size-3.5" /> Xem</Link>
                                            </Button>
                                            {o.status === 'completed' && (
                                                <Button variant="ghost" size="icon" className="size-8" title="Tải key .txt" asChild>
                                                    <a href={`/orders/${o.trans_id}/download`}><Download className="size-4 text-emerald-600" /></a>
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>

                <PaginationLinks pagination={orders} />
            </div>
        </AccountLayout>
    );
}
