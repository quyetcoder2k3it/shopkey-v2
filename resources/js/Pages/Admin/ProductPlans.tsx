import React from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Database, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectNative } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '@/lib/format';
import type { ProductPlan } from '@/types';

export default function AdminProductPlans({
    product,
}: {
    product: { id: number; name: string; plans: ProductPlan[] };
}) {
    const form = useForm({
        name: '',
        duration_type: 'month',
        duration_value: 1,
        cost_price: 0,
        price: 100000,
        sale_price: 0,
        is_instant: true,
        requires_customer_input: false,
        customer_input_label: '',
        status: true,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(`/admin/products/${product.id}/plans`, {
            preserveScroll: true,
            onSuccess: () => form.reset('name', 'customer_input_label'),
        });
    };

    return (
        <AdminLayout title={`Gói sản phẩm: ${product.name}`}>
            <Head title={`Gói - ${product.name}`} />
            <div className="space-y-5">
                <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
                    <ArrowLeft className="size-4" /> Quay lại danh sách sản phẩm
                </Link>

                <div className="grid gap-6 lg:grid-cols-12">
                    <Card className="lg:col-span-4 h-fit">
                        <CardHeader><CardTitle>Thêm gói mới</CardTitle></CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-3">
                                <div className="space-y-1">
                                    <Label>Tên gói</Label>
                                    <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label>Thời hạn</Label>
                                        <SelectNative value={form.data.duration_type} onChange={(e) => form.setData('duration_type', e.target.value)}>
                                            <option value="day">Ngày</option>
                                            <option value="month">Tháng</option>
                                            <option value="year">Năm</option>
                                            <option value="lifetime">Vĩnh viễn</option>
                                        </SelectNative>
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Giá trị</Label>
                                        <Input type="number" min={1} value={form.data.duration_value} onChange={(e) => form.setData('duration_value', Number(e.target.value))} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Giá vốn</Label>
                                        <Input type="number" value={form.data.cost_price} onChange={(e) => form.setData('cost_price', Number(e.target.value))} />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Giá bán</Label>
                                        <Input type="number" value={form.data.price} onChange={(e) => form.setData('price', Number(e.target.value))} required />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Giá KM</Label>
                                        <Input type="number" value={form.data.sale_price} onChange={(e) => form.setData('sale_price', Number(e.target.value))} />
                                    </div>
                                </div>
                                <label className="flex items-center gap-2 text-sm">
                                    <input type="checkbox" checked={form.data.is_instant} onChange={(e) => form.setData('is_instant', e.target.checked)} />
                                    Giao ngay tự động từ kho
                                </label>
                                <label className="flex items-center gap-2 text-sm">
                                    <input type="checkbox" checked={form.data.requires_customer_input} onChange={(e) => form.setData('requires_customer_input', e.target.checked)} />
                                    Yêu cầu khách nhập Email/ID
                                </label>
                                {form.data.requires_customer_input && (
                                    <Input placeholder="Nhãn hướng dẫn (VD: Nhập Gmail)" value={form.data.customer_input_label} onChange={(e) => form.setData('customer_input_label', e.target.value)} />
                                )}
                                <Button type="submit" className="w-full" disabled={form.processing}>
                                    <Plus className="size-4" /> Thêm gói
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-8">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tên gói</TableHead>
                                    <TableHead>Giá bán</TableHead>
                                    <TableHead>Loại</TableHead>
                                    <TableHead>Kho sẵn</TableHead>
                                    <TableHead className="text-right">Thao tác</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {product.plans.map((pl) => (
                                    <TableRow key={pl.id}>
                                        <TableCell className="font-medium">{pl.name}</TableCell>
                                        <TableCell className="font-semibold text-primary">{formatCurrency(pl.effective_price)}</TableCell>
                                        <TableCell><Badge variant={pl.is_instant ? 'success' : 'secondary'}>{pl.is_instant ? 'Giao ngay' : 'Order'}</Badge></TableCell>
                                        <TableCell>{pl.available_stocks_count ?? 0}</TableCell>
                                        <TableCell className="text-right space-x-1 whitespace-nowrap">
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={`/admin/plans/${pl.id}/stocks`}><Database className="size-3.5" /> Kho key</Link>
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/plans/${pl.id}`, { preserveScroll: true })}>
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
