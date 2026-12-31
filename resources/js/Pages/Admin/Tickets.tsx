import { Head, Link, router } from '@inertiajs/react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate, getStatusLabel, getStatusVariant } from '@/lib/format';
import type { Pagination } from '@/types';

export default function AdminTickets({
    tickets,
}: {
    tickets: Pagination<{ id: number; ticket_code: string; subject: string; status: string; messages_count: number; created_at: string; user?: { username: string } }>;
}) {
    return (
        <AdminLayout title="Quản lý Ticket hỗ trợ">
            <Head title="Admin - Tickets" />
            <div className="space-y-4">
                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Mã</TableHead>
                                <TableHead>Khách</TableHead>
                                <TableHead>Tiêu đề</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead>Ngày tạo</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tickets.data.map((t) => (
                                <TableRow key={t.id}>
                                    <TableCell className="font-mono text-xs">{t.ticket_code}</TableCell>
                                    <TableCell>{t.user?.username}</TableCell>
                                    <TableCell className="font-medium">{t.subject}</TableCell>
                                    <TableCell><Badge variant={getStatusVariant(t.status)}>{getStatusLabel(t.status)}</Badge></TableCell>
                                    <TableCell className="text-xs text-muted-foreground">{formatDate(t.created_at)}</TableCell>
                                    <TableCell className="text-right space-x-1">
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={`/tickets/${t.id}`}>Trả lời</Link>
                                        </Button>
                                        {t.status !== 'closed' && (
                                            <Button variant="ghost" size="sm" onClick={() => router.put(`/admin/tickets/${t.id}/status`, { status: 'closed' }, { preserveScroll: true })}>
                                                Đóng
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
                <PaginationLinks pagination={tickets} />
            </div>
        </AdminLayout>
    );
}
