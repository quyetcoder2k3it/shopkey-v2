import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2, Clock, RotateCcw, Search, ShoppingBag } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, SelectNative, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate, getStatusLabel, getStatusVariant } from '@/lib/format';
import type { Pagination } from '@/types';

interface AdminOrderRow {
    id: number;
    trans_id: string;
    product_name: string;
    plan_name: string;
    quantity: number;
    final_amount: number;
    customer_input?: string | null;
    delivered_content?: string | null;
    admin_note?: string | null;
    status: string;
    payment_status: string;
    created_at: string;
    user?: { username: string; email: string };
}

export default function AdminOrders({
    orders,
    filters,
}: {
    orders: Pagination<AdminOrderRow>;
    filters: { status: string; keyword: string };
}) {
    const [selected, setSelected] = useState<AdminOrderRow | null>(null);
    const [keyword, setKeyword] = useState(filters.keyword || '');
    const form = useForm({ status: 'completed', delivered_content: '', admin_note: '' });

    const completedCount = orders.data.filter((o) => o.status === 'completed').length;
    const pendingCount = orders.data.filter((o) => o.status === 'pending' || o.status === 'processing').length;
    const refundedCount = orders.data.filter((o) => o.payment_status === 'refunded').length;

    const openEdit = (o: AdminOrderRow) => {
        setSelected(o);
        form.setData({
            status: o.status === 'refunded' ? 'cancelled' : o.status,
            delivered_content: o.delivered_content || '',
            admin_note: o.admin_note || '',
        });
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selected) return;
        form.put(`/admin/orders/${selected.id}`, {
            preserveScroll: true,
            onSuccess: () => setSelected(null),
        });
    };

    return (
        <AdminLayout title="Quản lý đơn hàng">
            <Head title="Admin - Đơn hàng" />
            <div className="space-y-5">
                {/* KPI Strip */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-[#845adf]/12 text-[#845adf]"><ShoppingBag className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Tổng đơn hàng</div><div className="text-2xl font-bold mt-0.5">{orders.total}</div></div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600"><CheckCircle2 className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Hoàn thành (trang)</div><div className="text-2xl font-bold text-emerald-600 mt-0.5">{completedCount}</div></div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600"><Clock className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Chờ xử lý (trang)</div><div className="text-2xl font-bold text-amber-600 mt-0.5">{pendingCount}</div></div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600"><RotateCcw className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Đã hoàn tiền (trang)</div><div className="text-2xl font-bold text-rose-600 mt-0.5">{refundedCount}</div></div>
                    </Card>
                </div>

                {/* Toolbar */}
                <Card className="p-3.5 flex-row flex-wrap items-center justify-between gap-3">
                    <form
                        onSubmit={(e) => { e.preventDefault(); router.get('/admin/orders', { status: filters.status, keyword }, { preserveState: true }); }}
                        className="flex gap-2 w-full sm:w-80"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input className="pl-9" placeholder="Mã đơn / tên SP..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
                        </div>
                        <Button type="submit" variant="outline">Lọc</Button>
                    </form>
                    <div className="flex flex-wrap gap-1">
                        {[
                            { v: 'all', l: 'Tất cả' },
                            { v: 'pending', l: 'Chờ xử lý' },
                            { v: 'processing', l: 'Đang xử lý' },
                            { v: 'completed', l: 'Hoàn thành' },
                            { v: 'refunded', l: 'Hoàn tiền' },
                        ].map((s) => (
                            <button
                                key={s.v}
                                type="button"
                                onClick={() => router.get('/admin/orders', { status: s.v, keyword }, { preserveState: true })}
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                    filters.status === s.v ? 'bg-[#845adf] text-white' : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                {s.l}
                            </button>
                        ))}
                    </div>
                </Card>

                {/* Table */}
                <Card className="overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Mã đơn</TableHead>
                                <TableHead>Khách hàng</TableHead>
                                <TableHead>Sản phẩm / Gói</TableHead>
                                <TableHead>Tổng tiền</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead>Ngày mua</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.data.length === 0 ? (
                                <TableRow><TableCell colSpan={7} className="text-center py-10 text-muted-foreground">Không tìm thấy đơn hàng nào.</TableCell></TableRow>
                            ) : (
                                orders.data.map((o) => (
                                    <TableRow key={o.id}>
                                        <TableCell className="font-mono text-xs font-bold text-[#845adf]">{o.trans_id}</TableCell>
                                        <TableCell>
                                            <div className="font-semibold text-[13px]">{o.user?.username}</div>
                                            <div className="text-[11px] text-muted-foreground">{o.user?.email}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-semibold text-[13px]">{o.product_name}</div>
                                            <div className="text-[11px] text-muted-foreground">{o.plan_name} × {o.quantity}</div>
                                        </TableCell>
                                        <TableCell className="font-bold text-[#dc2626] dark:text-rose-400 whitespace-nowrap">{formatCurrency(o.final_amount)}</TableCell>
                                        <TableCell><Badge variant={getStatusVariant(o.status)}>{getStatusLabel(o.status)}</Badge></TableCell>
                                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(o.created_at)}</TableCell>
                                        <TableCell className="text-right space-x-1 whitespace-nowrap">
                                            <Button variant="outline" size="sm" onClick={() => openEdit(o)}>Xử lý</Button>
                                            {o.payment_status !== 'refunded' && (
                                                <Button variant="destructive" size="sm" onClick={() => router.post(`/admin/orders/${o.id}/refund`, { note: 'Admin hoàn tiền' }, { preserveScroll: true })}>
                                                    Hoàn tiền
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

                <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
                    <DialogContent className="max-w-lg">
                        <DialogHeader><DialogTitle>Xử lý đơn #{selected?.trans_id}</DialogTitle></DialogHeader>
                        <form onSubmit={submit} className="space-y-3.5">
                            {selected?.customer_input && (
                                <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
                                    Khách gửi: <strong>{selected.customer_input}</strong>
                                </div>
                            )}
                            <div className="space-y-1.5">
                                <Label>Trạng thái</Label>
                                <SelectNative value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                    <option value="pending">Chờ xử lý</option>
                                    <option value="processing">Đang xử lý</option>
                                    <option value="completed">Hoàn thành</option>
                                    <option value="cancelled">Đã hủy</option>
                                </SelectNative>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Nội dung bàn giao cho khách</Label>
                                <Textarea rows={4} className="font-mono text-xs" value={form.data.delivered_content} onChange={(e) => form.setData('delivered_content', e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Ghi chú Admin</Label>
                                <Input value={form.data.admin_note} onChange={(e) => form.setData('admin_note', e.target.value)} />
                            </div>
                            <Button type="submit" className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white" disabled={form.processing}>Lưu cập nhật</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
