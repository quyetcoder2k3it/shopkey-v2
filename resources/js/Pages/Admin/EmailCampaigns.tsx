import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Mail, Plus, Send, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectNative, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/format';

export default function AdminEmailCampaigns({
    campaigns,
    userCount,
}: {
    campaigns: { id: number; name: string; subject: string; target_group: string; total_recipients: number; sent_count: number; status: string; created_at: string }[];
    userCount: number;
}) {
    const form = useForm({ name: '', subject: '', target_group: 'all', content: '' });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/email-campaigns', { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <AdminLayout title="Chiến dịch Email Marketing">
            <Head title="Admin - Email Campaigns" />
            <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-5 h-fit">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Mail className="size-4 text-primary" /> Tạo chiến dịch mới</CardTitle>
                        <CardDescription>Tổng số thành viên hiện tại: {userCount}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-3">
                            <div className="space-y-1"><Label>Tên chiến dịch</Label><Input placeholder="VD: Khuyến mãi Tết 2027" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required /></div>
                            <div className="space-y-1"><Label>Tiêu đề Email</Label><Input value={form.data.subject} onChange={(e) => form.setData('subject', e.target.value)} required /></div>
                            <div className="space-y-1">
                                <Label>Đối tượng nhận</Label>
                                <SelectNative value={form.data.target_group} onChange={(e) => form.setData('target_group', e.target.value)}>
                                    <option value="all">Tất cả thành viên</option>
                                    <option value="buyers">Khách đã từng mua hàng</option>
                                    <option value="admins">Quản trị viên</option>
                                </SelectNative>
                            </div>
                            <div className="space-y-1"><Label>Nội dung (HTML)</Label><Textarea rows={5} value={form.data.content} onChange={(e) => form.setData('content', e.target.value)} required /></div>
                            <Button type="submit" className="w-full" disabled={form.processing}><Plus className="size-4" /> Tạo chiến dịch</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-7">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Chiến dịch</TableHead>
                                <TableHead>Người nhận</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {campaigns.length === 0 ? (
                                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Chưa có chiến dịch Email nào.</TableCell></TableRow>
                            ) : (
                                campaigns.map((c) => (
                                    <TableRow key={c.id}>
                                        <TableCell>
                                            <div className="font-semibold text-sm">{c.name}</div>
                                            <div className="text-xs text-muted-foreground">{c.subject} • {formatDate(c.created_at)}</div>
                                        </TableCell>
                                        <TableCell className="text-xs">{c.sent_count} / {c.total_recipients}</TableCell>
                                        <TableCell>
                                            <Badge variant={c.status === 'completed' ? 'success' : c.status === 'queued' ? 'warning' : 'secondary'}>
                                                {c.status === 'draft' ? 'Nháp' : c.status === 'queued' ? 'Đã đưa vào hàng đợi' : 'Hoàn thành'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right space-x-1 whitespace-nowrap">
                                            {c.status === 'draft' && (
                                                <Button size="sm" onClick={() => router.post(`/admin/email-campaigns/${c.id}/send`, {}, { preserveScroll: true })}>
                                                    <Send className="size-3.5" /> Gửi
                                                </Button>
                                            )}
                                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/email-campaigns/${c.id}`, { preserveScroll: true })}>
                                                <Trash2 className="size-4" />
                                            </Button>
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
