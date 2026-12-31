import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input, SelectNative, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate, getStatusLabel, getStatusVariant } from '@/lib/format';
import type { Pagination } from '@/types';

export default function Tickets({
    tickets,
    recentOrders,
}: {
    tickets: Pagination<{ id: number; ticket_code: string; subject: string; status: string; priority: string; messages_count: number; created_at: string }>;
    recentOrders: { id: number; trans_id: string; product_name: string }[];
}) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        subject: '',
        category: 'order',
        priority: 'normal',
        order_trans_id: '',
        message: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/tickets', {
            onSuccess: () => { setOpen(false); form.reset(); },
        });
    };

    return (
        <AccountLayout>
            <Head title="Ticket hỗ trợ" />
            <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <h1 className="text-xl font-bold">Yêu cầu hỗ trợ (Tickets)</h1>
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm"><Plus className="size-4" /> Tạo ticket mới</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Gửi yêu cầu hỗ trợ mới</DialogTitle></DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label>Tiêu đề</Label>
                                    <Input value={form.data.subject} onChange={(e) => form.setData('subject', e.target.value)} required />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <Label>Danh mục</Label>
                                        <SelectNative value={form.data.category} onChange={(e) => form.setData('category', e.target.value)}>
                                            <option value="order">Đơn hàng / Bảo hành</option>
                                            <option value="payment">Nạp tiền</option>
                                            <option value="technical">Kỹ thuật</option>
                                            <option value="other">Khác</option>
                                        </SelectNative>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Mức độ</Label>
                                        <SelectNative value={form.data.priority} onChange={(e) => form.setData('priority', e.target.value)}>
                                            <option value="normal">Bình thường</option>
                                            <option value="high">Cao</option>
                                            <option value="urgent">Khẩn cấp</option>
                                        </SelectNative>
                                    </div>
                                </div>
                                {recentOrders.length > 0 && (
                                    <div className="space-y-1.5">
                                        <Label>Đơn hàng liên quan (nếu có)</Label>
                                        <SelectNative value={form.data.order_trans_id} onChange={(e) => form.setData('order_trans_id', e.target.value)}>
                                            <option value="">-- Không chọn --</option>
                                            {recentOrders.map((o) => (
                                                <option key={o.id} value={o.trans_id}>#{o.trans_id} — {o.product_name}</option>
                                            ))}
                                        </SelectNative>
                                    </div>
                                )}
                                <div className="space-y-1.5">
                                    <Label>Nội dung chi tiết</Label>
                                    <Textarea value={form.data.message} onChange={(e) => form.setData('message', e.target.value)} required />
                                </div>
                                <Button type="submit" className="w-full" disabled={form.processing}>Gửi yêu cầu</Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Mã</TableHead>
                                <TableHead>Tiêu đề</TableHead>
                                <TableHead>Tin nhắn</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead>Ngày tạo</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tickets.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Bạn chưa có yêu cầu hỗ trợ nào.</TableCell>
                                </TableRow>
                            ) : (
                                tickets.data.map((t) => (
                                    <TableRow key={t.id}>
                                        <TableCell className="font-mono text-xs">{t.ticket_code}</TableCell>
                                        <TableCell>
                                            <Link href={`/tickets/${t.id}`} className="font-medium hover:text-primary">{t.subject}</Link>
                                        </TableCell>
                                        <TableCell>{t.messages_count}</TableCell>
                                        <TableCell><Badge variant={getStatusVariant(t.status)}>{getStatusLabel(t.status)}</Badge></TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{formatDate(t.created_at)}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>

                <PaginationLinks pagination={tickets} />
            </div>
        </AccountLayout>
    );
}
