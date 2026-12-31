import { Head, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/format';
import type { Pagination } from '@/types';

export default function AdminApiKeys({
    apiKeys,
}: {
    apiKeys: Pagination<{
        id: number;
        name: string;
        key: string;
        status: boolean;
        last_used_at?: string;
        user?: { username: string; email: string };
    }>;
}) {
    return (
        <AdminLayout title="Quản lý API Keys hệ thống">
            <Head title="Admin - API Keys" />
            <div className="space-y-4">
                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Chủ sở hữu</TableHead>
                                <TableHead>Tên Key</TableHead>
                                <TableHead>API Key</TableHead>
                                <TableHead>Dùng lần cuối</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {apiKeys.data.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Chưa có API Key nào được tạo.</TableCell></TableRow>
                            ) : (
                                apiKeys.data.map((k) => (
                                    <TableRow key={k.id}>
                                        <TableCell className="font-medium text-sm">{k.user?.username}</TableCell>
                                        <TableCell>{k.name}</TableCell>
                                        <TableCell className="font-mono text-xs max-w-[200px] truncate">{k.key}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{formatDate(k.last_used_at)}</TableCell>
                                        <TableCell><Badge variant={k.status ? 'success' : 'secondary'}>{k.status ? 'Hoạt động' : 'Đã khóa'}</Badge></TableCell>
                                        <TableCell className="text-right space-x-1 whitespace-nowrap">
                                            <Button variant="outline" size="sm" onClick={() => router.post(`/admin/api-keys/${k.id}/toggle`, {}, { preserveScroll: true })}>
                                                {k.status ? 'Khóa' : 'Mở'}
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/api-keys/${k.id}`, { preserveScroll: true })}>
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>
                <PaginationLinks pagination={apiKeys} />
            </div>
        </AdminLayout>
    );
}
