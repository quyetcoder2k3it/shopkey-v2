import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/format';
import type { Pagination } from '@/types';

export default function AdminLogs({
    logs,
    keyword: initialKeyword,
}: {
    logs: Pagination<{ id: number; ip?: string; device?: string; action: string; created_at: string; user?: { username: string } }>;
    keyword?: string;
}) {
    const [search, setSearch] = useState(initialKeyword || '');

    return (
        <AdminLayout title="Nhật ký hoạt động (Logs)">
            <Head title="Admin - Nhật ký hoạt động" />
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <form
                        onSubmit={(e) => { e.preventDefault(); router.get('/admin/logs', { keyword: search }, { preserveState: true }); }}
                        className="flex gap-2 w-full sm:w-80"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input className="pl-9" placeholder="Tìm hành động hoặc IP..." value={search} onChange={(e) => setSearch(e.target.value)} />
                        </div>
                        <Button type="submit" variant="outline">Tìm</Button>
                    </form>
                    <Button variant="destructive" size="sm" onClick={() => router.delete('/admin/logs/clear')}>
                        <Trash2 className="size-4" /> Xóa tất cả log
                    </Button>
                </div>

                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Thời gian</TableHead>
                                <TableHead>Tài khoản</TableHead>
                                <TableHead>Hành động</TableHead>
                                <TableHead>IP</TableHead>
                                <TableHead>Thiết bị</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {logs.data.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Chưa có nhật ký hoạt động nào.</TableCell></TableRow>
                            ) : (
                                logs.data.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(log.created_at)}</TableCell>
                                        <TableCell className="font-medium text-sm">{log.user?.username || 'Hệ thống'}</TableCell>
                                        <TableCell className="text-xs">{log.action}</TableCell>
                                        <TableCell className="font-mono text-xs">{log.ip || '—'}</TableCell>
                                        <TableCell className="text-[11px] text-muted-foreground max-w-[220px] truncate">{log.device || '—'}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>
                <PaginationLinks pagination={logs} />
            </div>
        </AdminLayout>
    );
}
