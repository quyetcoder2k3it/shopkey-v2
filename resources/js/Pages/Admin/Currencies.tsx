import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Coins, Plus, Star, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function AdminCurrencies({
    currencies,
}: {
    currencies: { id: number; name: string; code: string; symbol_left?: string; symbol_right?: string; rate: number; is_default: boolean }[];
}) {
    const form = useForm({ name: '', code: '', symbol_left: '', symbol_right: 'đ', rate: '1' });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/currencies', { preserveScroll: true, onSuccess: () => form.reset('name', 'code') });
    };

    return (
        <AdminLayout title="Quản lý tiền tệ">
            <Head title="Admin - Tiền tệ" />
            <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-4 h-fit">
                    <CardHeader><CardTitle className="flex items-center gap-2"><Coins className="size-4 text-primary" /> Thêm tiền tệ</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-3">
                            <div className="space-y-1"><Label>Tên tiền tệ</Label><Input placeholder="VD: US Dollar" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1"><Label>Mã (ISO)</Label><Input placeholder="USD" value={form.data.code} onChange={(e) => form.setData('code', e.target.value.toUpperCase())} required /></div>
                                <div className="space-y-1"><Label>Tỷ giá</Label><Input type="number" step="0.0001" value={form.data.rate} onChange={(e) => form.setData('rate', e.target.value)} required /></div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1"><Label>Ký hiệu trái</Label><Input placeholder="$" value={form.data.symbol_left} onChange={(e) => form.setData('symbol_left', e.target.value)} /></div>
                                <div className="space-y-1"><Label>Ký hiệu phải</Label><Input placeholder="đ" value={form.data.symbol_right} onChange={(e) => form.setData('symbol_right', e.target.value)} /></div>
                            </div>
                            <Button type="submit" className="w-full" disabled={form.processing}><Plus className="size-4" /> Thêm tiền tệ</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-8">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Mã</TableHead>
                                <TableHead>Tên</TableHead>
                                <TableHead>Tỷ giá</TableHead>
                                <TableHead>Mặc định</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {currencies.map((c) => (
                                <TableRow key={c.id}>
                                    <TableCell className="font-mono font-bold text-primary">{c.code}</TableCell>
                                    <TableCell className="font-medium">{c.name}</TableCell>
                                    <TableCell>{c.rate}</TableCell>
                                    <TableCell>{c.is_default ? <Badge variant="success"><Star className="size-3" /> Mặc định</Badge> : '—'}</TableCell>
                                    <TableCell className="text-right space-x-1">
                                        {!c.is_default && (
                                            <>
                                                <Button variant="outline" size="sm" onClick={() => router.post(`/admin/currencies/${c.id}/default`, {}, { preserveScroll: true })}>Đặt mặc định</Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/currencies/${c.id}`, { preserveScroll: true })}><Trash2 className="size-4" /></Button>
                                            </>
                                        )}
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
