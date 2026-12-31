import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Building2, Check, CheckCircle2, Clock, Plus, Trash2, Wallet, X } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, getStatusLabel, getStatusVariant } from '@/lib/format';
import type { Pagination } from '@/types';

export default function AdminDeposits({
    invoices,
    banks,
}: {
    invoices: Pagination<{
        id: number;
        trans_id: string;
        amount: number;
        transfer_content: string;
        status: string;
        created_at: string;
        user?: { username: string };
        bank?: { short_name: string };
    }>;
    banks: { id: number; short_name: string; bank_code: string; account_number: string; account_name: string }[];
}) {
    const bankForm = useForm({ short_name: '', bank_code: '', account_name: '', account_number: '', branch: '' });

    const waitingCount = invoices.data.filter((i) => i.status === 'waiting').length;
    const completedAmount = invoices.data.filter((i) => i.status === 'completed').reduce((s, i) => s + Number(i.amount), 0);

    const submitBank = (e: React.FormEvent) => {
        e.preventDefault();
        bankForm.post('/admin/banks', { preserveScroll: true, onSuccess: () => bankForm.reset() });
    };

    return (
        <AdminLayout title="Quản lý nạp tiền & Ngân hàng">
            <Head title="Admin - Nạp tiền" />
            <div className="space-y-5">
                {/* KPI Strip */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-[#845adf]/12 text-[#845adf]"><Wallet className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Tổng hóa đơn</div><div className="text-2xl font-bold mt-0.5">{invoices.total}</div></div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600"><Clock className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Chờ duyệt (trang)</div><div className="text-2xl font-bold text-amber-600 mt-0.5">{waitingCount}</div></div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600"><CheckCircle2 className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Đã nạp (trang)</div><div className="text-xl font-bold text-emerald-600 mt-0.5">{formatCurrency(completedAmount)}</div></div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600"><Building2 className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Tài khoản ngân hàng</div><div className="text-2xl font-bold text-sky-600 mt-0.5">{banks.length}</div></div>
                    </Card>
                </div>

                {/* Invoices Table */}
                <Card className="overflow-hidden">
                    <CardHeader className="border-b border-border pb-3">
                        <CardTitle>Hóa đơn nạp tiền ngân hàng</CardTitle>
                    </CardHeader>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Mã HĐ</TableHead>
                                <TableHead>Khách hàng</TableHead>
                                <TableHead>Ngân hàng</TableHead>
                                <TableHead>Nội dung CK</TableHead>
                                <TableHead>Số tiền</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead className="text-right">Duyệt</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {invoices.data.length === 0 ? (
                                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Chưa có hóa đơn nạp tiền nào.</TableCell></TableRow>
                            ) : (
                                invoices.data.map((inv) => (
                                    <TableRow key={inv.id}>
                                        <TableCell className="font-mono text-xs font-semibold text-[#845adf]">{inv.trans_id}</TableCell>
                                        <TableCell className="font-medium">{inv.user?.username}</TableCell>
                                        <TableCell>{inv.bank?.short_name}</TableCell>
                                        <TableCell><span className="rounded bg-muted px-2 py-0.5 font-mono text-xs font-semibold">{inv.transfer_content}</span></TableCell>
                                        <TableCell className="font-bold text-emerald-600">{formatCurrency(inv.amount)}</TableCell>
                                        <TableCell><Badge variant={getStatusVariant(inv.status)}>{getStatusLabel(inv.status)}</Badge></TableCell>
                                        <TableCell className="text-right space-x-1 whitespace-nowrap">
                                            {inv.status === 'waiting' && (
                                                <>
                                                    <Button size="sm" onClick={() => router.post(`/admin/deposits/${inv.id}/approve`, {}, { preserveScroll: true })}>
                                                        <Check className="size-3.5" /> Duyệt
                                                    </Button>
                                                    <Button variant="destructive" size="sm" onClick={() => router.post(`/admin/deposits/${inv.id}/reject`, {}, { preserveScroll: true })}>
                                                        <X className="size-3.5" />
                                                    </Button>
                                                </>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>
                <PaginationLinks pagination={invoices} />

                {/* Banks Section */}
                <div className="grid gap-5 lg:grid-cols-12">
                    <Card className="lg:col-span-5 h-fit">
                        <CardHeader><CardTitle className="flex items-center gap-2"><Plus className="size-4 text-[#845adf]" /> Thêm tài khoản ngân hàng</CardTitle></CardHeader>
                        <CardContent>
                            <form onSubmit={submitBank} className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1"><Label>Tên ngân hàng</Label><Input placeholder="MB Bank" value={bankForm.data.short_name} onChange={(e) => bankForm.setData('short_name', e.target.value)} required /></div>
                                    <div className="space-y-1"><Label>Mã VietQR</Label><Input placeholder="MB, VCB..." value={bankForm.data.bank_code} onChange={(e) => bankForm.setData('bank_code', e.target.value.toUpperCase())} required /></div>
                                </div>
                                <div className="space-y-1"><Label>Số tài khoản</Label><Input className="font-mono" value={bankForm.data.account_number} onChange={(e) => bankForm.setData('account_number', e.target.value)} required /></div>
                                <div className="space-y-1"><Label>Tên chủ tài khoản</Label><Input value={bankForm.data.account_name} onChange={(e) => bankForm.setData('account_name', e.target.value.toUpperCase())} required /></div>
                                <Button type="submit" className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white"><Plus className="size-4" /> Thêm ngân hàng</Button>
                            </form>
                        </CardContent>
                    </Card>

                    <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2 h-fit">
                        {banks.map((b) => (
                            <Card key={b.id} className="p-4 justify-between gap-3 border-l-4 border-l-[#0ab39c]">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <div className="font-bold text-sm">{b.short_name}</div>
                                        <Badge variant="outline" className="mt-1 text-[10px]">{b.bank_code}</Badge>
                                    </div>
                                    <Button variant="ghost" size="icon" className="size-8 text-destructive hover:bg-destructive/10" onClick={() => router.delete(`/admin/banks/${b.id}`, { preserveScroll: true })}>
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                                <div className="space-y-1 text-xs">
                                    <div className="font-mono text-base font-bold tracking-wide text-[#405189] dark:text-sky-400">{b.account_number}</div>
                                    <div className="text-muted-foreground font-medium">{b.account_name}</div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
