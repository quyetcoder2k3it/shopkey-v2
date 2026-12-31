import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { ShieldBan, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/format';
import type { Pagination } from '@/types';

export default function AdminBlockIp({
    ips,
}: {
    ips: Pagination<{ id: number; ip: string; attempts: number; banned: boolean; reason?: string; created_at: string }>;
}) {
    const form = useForm({ ip: '', reason: '' });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/block-ip', { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <AdminLayout title="Quản lý Block IP">
            <Head title="Admin - Block IP" />
            <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-4 h-fit">
                    <CardHeader><CardTitle className="flex items-center gap-2"><ShieldBan className="size-4 text-rose-500" /> Chặn địa chỉ IP</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-3">
                            <div className="space-y-1">
                                <Label>Địa chỉ IP</Label>
                                <Input placeholder="VD: 123.45.67.89" value={form.data.ip} onChange={(e) => form.setData('ip', e.target.value)} required />
                                {form.errors.ip && <p className="text-xs text-destructive">{form.errors.ip}</p>}
                            </div>
                            <div className="space-y-1">
                                <Label>Lý do chặn</Label>
                                <Input placeholder="Spam / DDoS / Gian lận..." value={form.data.reason} onChange={(e) => form.setData('reason', e.target.value)} />
                            </div>
                            <Button type="submit" variant="destructive" className="w-full" disabled={form.processing}>
                                Chặn IP này
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="lg:col-span-8 space-y-4">
                    <Card>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>IP</TableHead>
                                    <TableHead>Lý do</TableHead>
                                    <TableHead>Trạng thái</TableHead>
                                    <TableHead>Thời gian</TableHead>
                                    <TableHead className="text-right">Thao tác</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {ips.data.length === 0 ? (
                                    <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Chưa có IP nào bị chặn.</TableCell></TableRow>
                                ) : (
                                    ips.data.map((row) => (
                                        <TableRow key={row.id}>
                                            <TableCell className="font-mono text-xs font-bold">{row.ip}</TableCell>
                                            <TableCell className="text-xs">{row.reason || '—'}</TableCell>
                                            <TableCell><Badge variant={row.banned ? 'destructive' : 'secondary'}>{row.banned ? 'Đang chặn' : 'Đã gỡ'}</Badge></TableCell>
                                            <TableCell className="text-xs text-muted-foreground">{formatDate(row.created_at)}</TableCell>
                                            <TableCell className="text-right space-x-1 whitespace-nowrap">
                                                <Button variant="outline" size="sm" onClick={() => router.post(`/admin/block-ip/${row.id}/toggle`, {}, { preserveScroll: true })}>
                                                    {row.banned ? 'Gỡ chặn' : 'Chặn lại'}
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/block-ip/${row.id}`, { preserveScroll: true })}>
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                    <PaginationLinks pagination={ips} />
                </div>
            </div>
        </AdminLayout>
    );
}
