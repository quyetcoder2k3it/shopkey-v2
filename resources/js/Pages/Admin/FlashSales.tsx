import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, Trash2, Zap } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectNative } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/format';

interface FlashSaleRow {
    id: number;
    name: string;
    description?: string | null;
    starts_at: string;
    ends_at: string;
    status: boolean;
    items: {
        id: number;
        sale_price: number;
        stock_limit: number;
        sold_count: number;
        product?: { name: string };
        plan?: { name: string; price: number };
    }[];
}

interface ProductOpt {
    id: number;
    name: string;
    plans: { id: number; name: string; price: number; sale_price: number }[];
}

export default function AdminFlashSales({
    flashSales,
    products,
}: {
    flashSales: FlashSaleRow[];
    products: ProductOpt[];
}) {
    const saleForm = useForm({
        name: '',
        description: '',
        starts_at: new Date().toISOString().slice(0, 16),
        ends_at: new Date(Date.now() + 24 * 3600000).toISOString().slice(0, 16),
        status: true,
    });

    const [selectedSaleId, setSelectedSaleId] = useState<number>(flashSales[0]?.id || 0);
    const [selectedProdId, setSelectedProdId] = useState<number>(products[0]?.id || 0);

    const activeProd = products.find((p) => p.id === selectedProdId) || products[0];
    const itemForm = useForm({
        product_id: String(activeProd?.id || ''),
        plan_id: String(activeProd?.plans[0]?.id || ''),
        sale_price: '99000',
        stock_limit: '50',
    });

    const submitSale = (e: React.FormEvent) => {
        e.preventDefault();
        saleForm.post('/admin/flash-sales', {
            preserveScroll: true,
            onSuccess: () => saleForm.reset('name', 'description'),
        });
    };

    const submitItem = (e: React.FormEvent) => {
        e.preventDefault();
        const targetId = selectedSaleId || flashSales[0]?.id;
        if (!targetId) return;
        itemForm.post(`/admin/flash-sales/${targetId}/items`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Quản lý Flash Sale">
            <Head title="Admin - Flash Sale" />
            <div className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><Zap className="size-4 text-rose-500" /> Tạo đợt Flash Sale</CardTitle></CardHeader>
                        <CardContent>
                            <form onSubmit={submitSale} className="space-y-3">
                                <div className="space-y-1"><Label>Tên chương trình</Label><Input value={saleForm.data.name} onChange={(e) => saleForm.setData('name', e.target.value)} required /></div>
                                <div className="space-y-1"><Label>Mô tả ngắn</Label><Input value={saleForm.data.description} onChange={(e) => saleForm.setData('description', e.target.value)} /></div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1"><Label>Bắt đầu</Label><Input type="datetime-local" value={saleForm.data.starts_at} onChange={(e) => saleForm.setData('starts_at', e.target.value)} required /></div>
                                    <div className="space-y-1"><Label>Kết thúc</Label><Input type="datetime-local" value={saleForm.data.ends_at} onChange={(e) => saleForm.setData('ends_at', e.target.value)} required /></div>
                                </div>
                                <Button type="submit" className="w-full" disabled={saleForm.processing}><Plus className="size-4" /> Tạo Flash Sale</Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Thêm sản phẩm vào Flash Sale</CardTitle></CardHeader>
                        <CardContent>
                            <form onSubmit={submitItem} className="space-y-3">
                                <div className="space-y-1">
                                    <Label>Chương trình</Label>
                                    <SelectNative value={selectedSaleId || flashSales[0]?.id || ''} onChange={(e) => setSelectedSaleId(Number(e.target.value))}>
                                        {flashSales.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </SelectNative>
                                </div>
                                <div className="space-y-1">
                                    <Label>Sản phẩm</Label>
                                    <SelectNative
                                        value={selectedProdId}
                                        onChange={(e) => {
                                            const pid = Number(e.target.value);
                                            setSelectedProdId(pid);
                                            const prod = products.find((p) => p.id === pid);
                                            itemForm.setData({ ...itemForm.data, product_id: String(pid), plan_id: String(prod?.plans[0]?.id || '') });
                                        }}
                                    >
                                        {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </SelectNative>
                                </div>
                                <div className="space-y-1">
                                    <Label>Gói sản phẩm</Label>
                                    <SelectNative value={itemForm.data.plan_id} onChange={(e) => itemForm.setData('plan_id', e.target.value)}>
                                        {(activeProd?.plans || []).map((pl) => (
                                            <option key={pl.id} value={pl.id}>{pl.name} ({formatCurrency(pl.price)})</option>
                                        ))}
                                    </SelectNative>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1"><Label>Giá Flash Sale</Label><Input type="number" value={itemForm.data.sale_price} onChange={(e) => itemForm.setData('sale_price', e.target.value)} required /></div>
                                    <div className="space-y-1"><Label>Giới hạn SL</Label><Input type="number" value={itemForm.data.stock_limit} onChange={(e) => itemForm.setData('stock_limit', e.target.value)} required /></div>
                                </div>
                                <Button type="submit" className="w-full" disabled={flashSales.length === 0 || itemForm.processing}>Thêm sản phẩm</Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                {flashSales.map((sale) => (
                    <Card key={sale.id}>
                        <CardHeader className="flex-row items-center justify-between gap-3">
                            <div>
                                <CardTitle className="flex items-center gap-2">{sale.name} <Badge variant={sale.status ? 'success' : 'secondary'}>{sale.status ? 'Hoạt động' : 'Tắt'}</Badge></CardTitle>
                                <p className="text-xs text-muted-foreground mt-1">{formatDate(sale.starts_at)} → {formatDate(sale.ends_at)}</p>
                            </div>
                            <Button variant="destructive" size="sm" onClick={() => router.delete(`/admin/flash-sales/${sale.id}`, { preserveScroll: true })}>
                                <Trash2 className="size-3.5" /> Xóa đợt
                            </Button>
                        </CardHeader>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Sản phẩm / Gói</TableHead>
                                    <TableHead>Giá gốc</TableHead>
                                    <TableHead>Giá Sale</TableHead>
                                    <TableHead>Đã bán</TableHead>
                                    <TableHead className="text-right">Xóa</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sale.items.length === 0 ? (
                                    <TableRow><TableCell colSpan={5} className="text-center py-5 text-muted-foreground">Chưa có sản phẩm trong đợt này.</TableCell></TableRow>
                                ) : (
                                    sale.items.map((it) => (
                                        <TableRow key={it.id}>
                                            <TableCell>
                                                <div className="font-medium text-sm">{it.product?.name}</div>
                                                <div className="text-xs text-muted-foreground">{it.plan?.name}</div>
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground line-through">{formatCurrency(it.plan?.price)}</TableCell>
                                            <TableCell className="font-bold text-[#dc2626]">{formatCurrency(it.sale_price)}</TableCell>
                                            <TableCell>{it.sold_count} / {it.stock_limit}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/flash-sale-items/${it.id}`, { preserveScroll: true })}>
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                ))}
            </div>
        </AdminLayout>
    );
}
