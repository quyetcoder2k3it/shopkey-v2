import { Head, router } from '@inertiajs/react';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Card } from '@/components/ui/card';
import { SelectNative } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Pagination } from '@/types';

interface TxRow {
    id: number;
    type: string;
    amount_before: number;
    amount_change: number;
    amount_after: number;
    description: string;
    reference_code?: string;
    created_at: string;
}

export default function Transactions({
    transactions,
    activeType,
}: {
    transactions: Pagination<TxRow>;
    activeType: string;
}) {
    return (
        <AccountLayout>
            <Head title="Biến động số dư" />
            <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <h1 className="text-xl font-bold">Biến động số dư</h1>
                    <SelectNative
                        className="w-44"
                        value={activeType}
                        onChange={(e) => router.get('/transactions', { type: e.target.value }, { preserveState: true })}
                    >
                        <option value="all">Tất cả giao dịch</option>
                        <option value="deposit">Nạp tiền</option>
                        <option value="purchase">Mua hàng</option>
                        <option value="refund">Hoàn tiền</option>
                        <option value="admin_adjust">Điều chỉnh</option>
                    </SelectNative>
                </div>

                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Thời gian</TableHead>
                                <TableHead>Nội dung</TableHead>
                                <TableHead className="text-right">Trước</TableHead>
                                <TableHead className="text-right">Thay đổi</TableHead>
                                <TableHead className="text-right">Sau</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Chưa có giao dịch nào.</TableCell>
                                </TableRow>
                            ) : (
                                transactions.data.map((t) => (
                                    <TableRow key={t.id}>
                                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(t.created_at)}</TableCell>
                                        <TableCell className="text-sm">{t.description}</TableCell>
                                        <TableCell className="text-right text-xs text-muted-foreground">{formatCurrency(t.amount_before)}</TableCell>
                                        <TableCell className={`text-right font-semibold ${t.amount_change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {t.amount_change >= 0 ? '+' : ''}{formatCurrency(t.amount_change)}
                                        </TableCell>
                                        <TableCell className="text-right font-medium">{formatCurrency(t.amount_after)}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>

                <PaginationLinks pagination={transactions} />
            </div>
        </AccountLayout>
    );
}
