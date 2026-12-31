import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, SelectNative } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Pagination } from '@/types';

export default function AdminTransactions({
    transactions,
    filters,
}: {
    transactions: Pagination<{
        id: number;
        type: string;
        amount_before: number;
        amount_change: number;
        amount_after: number;
        description: string;
        reference_code?: string;
        created_at: string;
        user?: { username: string };
    }>;
    filters: { type: string; keyword: string };
}) {
    const [keyword, setKeyword] = useState(filters.keyword || '');

    return (
        <AdminLayout title="Lịch sử biến động số dư">
            <Head title="Admin - Biến động số dư" />
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <form
                        onSubmit={(e) => { e.preventDefault(); router.get('/admin/transactions', { type: filters.type, keyword }, { preserveState: true }); }}
                        className="flex gap-2 w-full sm:w-80"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input className="pl-9" placeholder="Mã tham chiếu / nội dung..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
                        </div>
                        <Button type="submit" variant="outline">Tìm</Button>
                    </form>
                    <SelectNative
                        className="w-48"
                        value={filters.type}
                        onChange={(e) => router.get('/admin/transactions', { type: e.target.value, keyword }, { preserveState: true })}
                    >
                        <option value="all">Tất cả loại GD</option>
                        <option value="deposit">Nạp tiền</option>
                        <option value="purchase">Mua hàng</option>
                        <option value="refund">Hoàn tiền</option>
                        <option value="admin_adjust">Admin điều chỉnh</option>
                    </SelectNative>
                </div>

                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Thời gian</TableHead>
                                <TableHead>Khách hàng</TableHead>
                                <TableHead>Nội dung</TableHead>
                                <TableHead className="text-right">Trước</TableHead>
                                <TableHead className="text-right">Thay đổi</TableHead>
                                <TableHead className="text-right">Sau</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.data.map((t) => (
                                <TableRow key={t.id}>
                                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(t.created_at)}</TableCell>
                                    <TableCell className="font-semibold text-sm">{t.user?.username}</TableCell>
                                    <TableCell className="text-xs max-w-md">{t.description}</TableCell>
                                    <TableCell className="text-right text-xs text-muted-foreground">{formatCurrency(t.amount_before)}</TableCell>
                                    <TableCell className={`text-right font-bold text-xs whitespace-nowrap ${t.amount_change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                        {t.amount_change >= 0 ? '+' : ''}{formatCurrency(t.amount_change)}
                                    </TableCell>
                                    <TableCell className="text-right font-semibold text-xs">{formatCurrency(t.amount_after)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
                <PaginationLinks pagination={transactions} />
            </div>
        </AdminLayout>
    );
}
