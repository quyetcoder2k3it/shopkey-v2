import { Head, router } from '@inertiajs/react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate, getStatusLabel, getStatusVariant } from '@/lib/format';
import type { Pagination } from '@/types';

export default function AdminAffiliate({
    withdrawals,
}: {
    withdrawals: Pagination<{ id: number; trans_id: string; bank_name: string; account_number: string; account_name: string; amount: number; status: string; created_at: string; user?: { username: string } }>;
}) {
    return (
        <AdminLayout title="Quản lý rút hoa hồng Affiliate">
            <Head title="Admin - Rút hoa hồng" />
            <div className="space-y-4">
                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Mã</TableHead>
                                <TableHead>Thành viên</TableHead>
                                <TableHead>Ngân hàng</TableHead>
                                <TableHead>Số tiền</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead className="text-right">Xử lý</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {withdrawals.data.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="text-center py-6 text-muted-foreground">Chưa có yêu cầu rút tiền.</TableCell></TableRow>
                            ) : (
                                withdrawals.data.map((w) => (
                                    <TableRow key={w.id}>
                                        <TableCell className="font-mono text-xs">{w.trans_id}</TableCell>
                                        <TableCell>{w.user?.username}</TableCell>
                                        <TableCell className="text-xs">{w.bank_name} — {w.account_number} ({w.account_name})</TableCell>
                                        <TableCell className="font-semibold text-primary">{formatCurrency(w.amount)}</TableCell>
                                        <TableCell><Badge variant={getStatusVariant(w.status)}>{getStatusLabel(w.status)}</Badge></TableCell>
                                        <TableCell className="text-right space-x-1">
                                            {w.status === 'pending' && (
                                                <>
                                                    <Button size="sm" onClick={() => router.post(`/admin/affiliate/${w.id}/process`, { status: 'completed' }, { preserveScroll: true })}>Đã chuyển</Button>
                                                    <Button variant="destructive" size="sm" onClick={() => router.post(`/admin/affiliate/${w.id}/process`, { status: 'rejected' }, { preserveScroll: true })}>Từ chối</Button>
                                                </>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>
                <PaginationLinks pagination={withdrawals} />
            </div>
        </AdminLayout>
    );
}
