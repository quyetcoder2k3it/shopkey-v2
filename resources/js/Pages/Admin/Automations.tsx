import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Bot, Play, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectNative, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/format';

export default function AdminAutomations({
    automations,
}: {
    automations: { id: number; name: string; type: string; schedule_minutes: number; description?: string; status: boolean; last_run_at?: string }[];
}) {
    const form = useForm({ name: '', type: 'sync_suppliers', schedule_minutes: '15', description: '' });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/automations', { preserveScroll: true, onSuccess: () => form.reset('name', 'description') });
    };

    return (
        <AdminLayout title="Tự động hóa (Automations)">
            <Head title="Admin - Tự động hóa" />
            <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-4 h-fit">
                    <CardHeader><CardTitle className="flex items-center gap-2"><Bot className="size-4 text-primary" /> Thêm tác vụ tự động</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-3">
                            <div className="space-y-1"><Label>Tên tác vụ</Label><Input placeholder="VD: Đồng bộ API mỗi 15 phút" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required /></div>
                            <div className="space-y-1">
                                <Label>Loại tác vụ</Label>
                                <SelectNative value={form.data.type} onChange={(e) => form.setData('type', e.target.value)}>
                                    <option value="sync_suppliers">Đồng bộ API nguồn (Suppliers)</option>
                                    <option value="clean_invoices">Hủy hóa đơn nạp tiền hết hạn</option>
                                    <option value="expire_orders">Thông báo đơn sắp hết hạn</option>
                                    <option value="notify_telegram">Gửi hàng đợi Telegram</option>
                                </SelectNative>
                            </div>
                            <div className="space-y-1"><Label>Chu kỳ chạy (phút)</Label><Input type="number" min={1} value={form.data.schedule_minutes} onChange={(e) => form.setData('schedule_minutes', e.target.value)} required /></div>
                            <div className="space-y-1"><Label>Ghi chú</Label><Textarea value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} /></div>
                            <Button type="submit" className="w-full" disabled={form.processing}><Plus className="size-4" /> Thêm tác vụ</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-8">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tác vụ</TableHead>
                                <TableHead>Chu kỳ</TableHead>
                                <TableHead>Chạy lần cuối</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {automations.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Chưa có tác vụ tự động hóa nào.</TableCell></TableRow>
                            ) : (
                                automations.map((a) => (
                                    <TableRow key={a.id}>
                                        <TableCell>
                                            <div className="font-semibold text-sm">{a.name}</div>
                                            <div className="text-xs text-muted-foreground">{a.type}</div>
                                        </TableCell>
                                        <TableCell className="text-xs">{a.schedule_minutes} phút</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{formatDate(a.last_run_at)}</TableCell>
                                        <TableCell><Badge variant={a.status ? 'success' : 'secondary'}>{a.status ? 'Bật' : 'Tắt'}</Badge></TableCell>
                                        <TableCell className="text-right space-x-1 whitespace-nowrap">
                                            <Button size="sm" onClick={() => router.post(`/admin/automations/${a.id}/run`, {}, { preserveScroll: true })}><Play className="size-3.5" /> Chạy</Button>
                                            <Button variant="outline" size="sm" onClick={() => router.post(`/admin/automations/${a.id}/toggle`, {}, { preserveScroll: true })}>{a.status ? 'Tắt' : 'Bật'}</Button>
                                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/automations/${a.id}`, { preserveScroll: true })}><Trash2 className="size-4" /></Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>
            </div>
        </AdminLayout>
    );
}
