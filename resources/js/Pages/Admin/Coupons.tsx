import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectNative } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '@/lib/format';

export default function AdminCoupons({
    coupons,
}: {
    coupons: { id: number; code: string; type: string; value: number; min_order_amount: number; used_count: number; max_uses?: number; status: boolean }[];
}) {
    const form = useForm({
        code: '',
        type: 'percent',
        value: '10',
        min_order_amount: '50000',
        max_discount: '',
        max_uses: '100',
        status: true,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/coupons', { preserveScroll: true, onSuccess: () => form.reset('code') });
    };

    return (
        <AdminLayout title="Quản lý mã giảm giá">
            <Head title="Admin - Mã giảm giá" />
            <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-4 h-fit">
                    <CardHeader><CardTitle>Tạo mã giảm giá</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-3">
                            <div className="space-y-1">
                                <Label>Mã Coupon</Label>
                                <Input placeholder="SALE2027" value={form.data.code} onChange={(e) => form.setData('code', e.target.value.toUpperCase())} required />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <Label>Loại</Label>
                                    <SelectNative value={form.data.type} onChange={(e) => form.setData('type', e.target.value)}>
                                        <option value="percent">Phần trăm (%)</option>
                                        <option value="fixed">Số tiền cố định</option>
                                    </SelectNative>
                                </div>
                                <div className="space-y-1">
                                    <Label>Giá trị</Label>
                                    <Input type="number" value={form.data.value} onChange={(e) => form.setData('value', e.target.value)} required />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <Label>Đơn tối thiểu</Label>
                                    <Input type="number" value={form.data.min_order_amount} onChange={(e) => form.setData('min_order_amount', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label>Lượt dùng tối đa</Label>
                                    <Input type="number" value={form.data.max_uses} onChange={(e) => form.setData('max_uses', e.target.value)} />
                                </div>
                            </div>
                            <Button type="submit" className="w-full" disabled={form.processing}>
                                <Plus className="size-4" /> Tạo mã
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-8">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Mã</TableHead>
                                <TableHead>Giảm</TableHead>
                                <TableHead>Đơn tối thiểu</TableHead>
                                <TableHead>Đã dùng</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead className="text-right">Xóa</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {coupons.map((c) => (
                                <TableRow key={c.id}>
                                    <TableCell className="font-mono font-bold text-primary">{c.code}</TableCell>
                                    <TableCell>{c.type === 'percent' ? `${c.value}%` : formatCurrency(c.value)}</TableCell>
                                    <TableCell>{formatCurrency(c.min_order_amount)}</TableCell>
                                    <TableCell>{c.used_count} / {c.max_uses || '∞'}</TableCell>
                                    <TableCell><Badge variant={c.status ? 'success' : 'secondary'}>{c.status ? 'Hoạt động' : 'Tắt'}</Badge></TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/coupons/${c.id}`, { preserveScroll: true })}>
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
            </div>
        </AdminLayout>
    );
}
