import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Check,
    Copy,
    Plus,
    RefreshCw,
    Search,
    Settings,
    Trash2,
    Wallet,
    X,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { ArcChartWrapper } from '@/components/ArcChartWrapper';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, SelectNative } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate, getStatusLabel, getStatusVariant } from '@/lib/format';
import type { Pagination } from '@/types';

interface DepositInvoice {
    id: number;
    trans_id: string;
    amount: number;
    received?: number | null;
    transfer_content: string;
    status: string;
    created_at: string;
    updated_at: string;
    user?: { id: number; username: string };
    bank?: { short_name: string; bank_code?: string };
}

export default function AdminDeposits({
    invoices,
    banks,
    monthLabel,
    stats,
    chart,
    filters,
    acbConfig,
}: {
    invoices: Pagination<DepositInvoice>;
    banks: { id: number; short_name: string; bank_code: string; account_number: string; account_name: string }[];
    monthLabel: string;
    stats: { all_time: number; this_month: number; this_week: number; today: number };
    chart: { labels: string[]; values: number[] };
    filters: {
        user_id: string;
        username: string;
        trans_id: string;
        bank: string;
        date: string;
        per_page: string;
        range: string;
    };
    acbConfig?: {
        enabled: boolean;
        username: string;
        has_password: boolean;
        account_number: string;
        client_id: string;
        cron_key: string;
        cron_url: string;
        last_sync_at: string;
        last_sync_msg: string;
    };
}) {
    const [configOpen, setConfigOpen] = useState(false);
    const [configTab, setConfigTab] = useState<'banks' | 'acb'>('banks');
    const [acbBusy, setAcbBusy] = useState(false);
    const [f, setF] = useState(filters);
    const bankForm = useForm({ short_name: '', bank_code: '', account_name: '', account_number: '', branch: '' });
    const acbForm = useForm({
        enabled: !!acbConfig?.enabled,
        username: acbConfig?.username || '',
        password: '',
        account_number: acbConfig?.account_number || '',
        client_id: acbConfig?.client_id || '',
        cron_key: acbConfig?.cron_key || '',
    });

    const applyFilters = (patch?: Partial<typeof f>) => {
        const next = { ...f, ...(patch || {}) };
        setF(next);
        router.get('/admin/deposits', next, { preserveState: true, replace: true });
    };

    const resetFilters = () => {
        const clean = { user_id: '', username: '', trans_id: '', bank: '', date: '', per_page: '10', range: 'all' };
        setF(clean);
        router.get('/admin/deposits', clean, { preserveState: true, replace: true });
    };

    const submitBank = (e: React.FormEvent) => {
        e.preventDefault();
        bankForm.post('/admin/banks', { preserveScroll: true, onSuccess: () => bankForm.reset() });
    };

    const kpiCards = [
        { label: 'Toàn thời gian', value: stats.all_time, bg: 'bg-[#e6533c]' },
        { label: `Tháng ${monthLabel}`, value: stats.this_month, bg: 'bg-[#38bdf8]' },
        { label: 'Trong tuần', value: stats.this_week, bg: 'bg-[#f5b849]' },
        { label: 'Hôm nay', value: stats.today, bg: 'bg-[#845adf]' },
    ];

    return (
        <AdminLayout title="Quản lý nạp tiền">
            <Head title="Admin - Nạp tiền" />
            <div className="space-y-4">
                {/* Top Action Button */}
                <div className="flex justify-end">
                    <Button
                        type="button"
                        onClick={() => setConfigOpen(true)}
                        className="bg-[#845adf] hover:bg-[#6e42d1] text-white font-semibold uppercase text-xs tracking-wide"
                    >
                        <Settings className="size-3.5" /> Cấu hình
                    </Button>
                </div>

                {/* Row 1: 2x2 KPI Grid + Monthly Chart */}
                <div className="grid gap-4 xl:grid-cols-12 items-stretch">
                    <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {kpiCards.map((c, idx) => (
                            <Card key={idx} className="p-5 flex-row items-center justify-between gap-3 shadow-xs">
                                <div className="min-w-0">
                                    <div className="text-2xl font-extrabold tracking-tight tabular-nums truncate">
                                        {formatCurrency(c.value)}
                                    </div>
                                    <div className="text-xs font-medium text-muted-foreground mt-1">{c.label}</div>
                                </div>
                                <div className={`flex size-12 shrink-0 items-center justify-center rounded-full ${c.bg} text-white shadow-sm`}>
                                    <Wallet className="size-5" />
                                </div>
                            </Card>
                        ))}
                    </div>

                    <Card className="xl:col-span-7 p-4 sm:p-5 shadow-xs flex flex-col">
                        <div className="flex items-center justify-between gap-2 mb-3">
                            <h2 className="text-[13px] font-bold uppercase tracking-wide flex items-center gap-2">
                                <span className="h-4 w-1 rounded-full bg-[#845adf]" />
                                Thống kê nạp tiền tháng {monthLabel}
                            </h2>
                        </div>
                        <div className="flex-1 min-h-[210px]">
                            <ArcChartWrapper
                                type="bar"
                                height={220}
                                labels={chart.labels}
                                series={[{ label: 'Nạp tiền tự động', data: chart.values }]}
                                valueFormat="currency"
                                currency="VND"
                            />
                        </div>
                    </Card>
                </div>

                {/* Row 2: Invoice History Card */}
                <Card className="overflow-hidden shadow-xs">
                    <div className="border-b border-border px-5 py-3.5">
                        <h2 className="text-[13px] font-bold uppercase tracking-wide flex items-center gap-2">
                            <span className="h-4 w-1 rounded-full bg-[#845adf]" />
                            Lịch sử hóa đơn nạp tiền
                        </h2>
                    </div>

                    {/* Filter Bar */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters();
                        }}
                        className="border-b border-border/70 px-5 py-3.5 space-y-3"
                    >
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Input
                                placeholder="Tìm ID thành viên"
                                value={f.user_id}
                                onChange={(e) => setF({ ...f, user_id: e.target.value })}
                                className="w-36 h-9 text-xs"
                            />
                            <Input
                                placeholder="Tìm Username"
                                value={f.username}
                                onChange={(e) => setF({ ...f, username: e.target.value })}
                                className="w-36 h-9 text-xs"
                            />
                            <Input
                                placeholder="Mã giao dịch"
                                value={f.trans_id}
                                onChange={(e) => setF({ ...f, trans_id: e.target.value })}
                                className="w-36 h-9 text-xs"
                            />
                            <Input
                                placeholder="Ngân hàng"
                                value={f.bank}
                                onChange={(e) => setF({ ...f, bank: e.target.value })}
                                className="w-32 h-9 text-xs"
                            />
                            <Input
                                type="date"
                                value={f.date}
                                onChange={(e) => setF({ ...f, date: e.target.value })}
                                className="w-40 h-9 text-xs"
                            />
                            <Button type="submit" size="sm" className="bg-[#845adf] hover:bg-[#6e42d1] text-white h-9">
                                <Search className="size-3.5" /> Tìm kiếm
                            </Button>
                            <Button type="button" size="sm" variant="destructive" className="h-9" onClick={resetFilters}>
                                <Trash2 className="size-3.5" /> Xóa bộ lọc
                            </Button>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-muted-foreground uppercase">Show:</span>
                                <SelectNative
                                    value={f.per_page}
                                    onChange={(e) => applyFilters({ per_page: e.target.value })}
                                    className="w-20 h-8 text-xs"
                                >
                                    <option value="10">10</option>
                                    <option value="20">20</option>
                                    <option value="50">50</option>
                                    <option value="100">100</option>
                                </SelectNative>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-muted-foreground uppercase">Short by date:</span>
                                <SelectNative
                                    value={f.range}
                                    onChange={(e) => applyFilters({ range: e.target.value })}
                                    className="w-32 h-8 text-xs"
                                >
                                    <option value="all">Tất cả</option>
                                    <option value="today">Hôm nay</option>
                                    <option value="week">Trong tuần</option>
                                    <option value="month">Tháng này</option>
                                </SelectNative>
                            </div>
                        </div>
                    </form>

                    {/* Table */}
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-10"><input type="checkbox" disabled /></TableHead>
                                <TableHead>Thao tác</TableHead>
                                <TableHead>Username</TableHead>
                                <TableHead>Mã giao dịch</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead>Số tiền nạp</TableHead>
                                <TableHead>Thực nhận</TableHead>
                                <TableHead>Ngân hàng</TableHead>
                                <TableHead>Thời gian</TableHead>
                                <TableHead>Cập nhật</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {invoices.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={10} className="text-center py-10 text-sm text-muted-foreground">
                                        Chưa có hóa đơn nạp tiền nào.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                invoices.data.map((inv) => (
                                    <TableRow key={inv.id}>
                                        <TableCell><input type="checkbox" className="cursor-pointer" /></TableCell>
                                        <TableCell className="whitespace-nowrap space-x-1">
                                            {inv.status === 'waiting' ? (
                                                <>
                                                    <Button
                                                        size="sm"
                                                        className="h-7 px-2 bg-[#845adf] hover:bg-[#6e42d1] text-white"
                                                        onClick={() => router.post(`/admin/deposits/${inv.id}/approve`, {}, { preserveScroll: true })}
                                                    >
                                                        <Check className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        className="h-7 px-2"
                                                        onClick={() => router.post(`/admin/deposits/${inv.id}/reject`, {}, { preserveScroll: true })}
                                                    >
                                                        <X className="size-3.5" />
                                                    </Button>
                                                </>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">—</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-semibold text-sm">{inv.user?.username || '—'}</TableCell>
                                        <TableCell className="font-mono text-xs font-semibold text-[#845adf]">{inv.trans_id}</TableCell>
                                        <TableCell><Badge variant={getStatusVariant(inv.status)}>{getStatusLabel(inv.status)}</Badge></TableCell>
                                        <TableCell className="font-bold text-slate-800 dark:text-white tabular-nums">{formatCurrency(inv.amount)}</TableCell>
                                        <TableCell className="font-bold text-emerald-600 tabular-nums">
                                            {formatCurrency(inv.received ?? (inv.status === 'completed' ? inv.amount : 0))}
                                        </TableCell>
                                        <TableCell>{inv.bank?.short_name || '—'}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(inv.created_at)}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(inv.updated_at)}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>

                <PaginationLinks pagination={invoices} />

                {/* Config Modal: Manage Bank Accounts & Auto ACB */}
                <Dialog open={configOpen} onOpenChange={setConfigOpen}>
                    <DialogContent className="max-w-3xl">
                        <DialogHeader>
                            <DialogTitle>Cấu hình nạp tiền &amp; Auto ACB</DialogTitle>
                        </DialogHeader>

                        <div className="flex gap-2 border-b border-border pb-3">
                            <button
                                type="button"
                                onClick={() => setConfigTab('banks')}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                                    configTab === 'banks'
                                        ? 'bg-[#845adf] text-white'
                                        : 'bg-muted text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Tài khoản ngân hàng ({banks.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setConfigTab('acb')}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                                    configTab === 'acb'
                                        ? 'bg-[#845adf] text-white'
                                        : 'bg-muted text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Auto ACB (API gốc)
                                {acbConfig?.enabled && (
                                    <span className="ml-1.5 inline-block size-2 rounded-full bg-emerald-400" />
                                )}
                            </button>
                        </div>

                        {configTab === 'banks' ? (
                        <div className="grid gap-5 md:grid-cols-12">
                            <form onSubmit={submitBank} className="md:col-span-5 space-y-3">
                                <div className="grid grid-cols-2 gap-2.5">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Tên ngân hàng</Label>
                                        <Input placeholder="MB Bank" value={bankForm.data.short_name} onChange={(e) => bankForm.setData('short_name', e.target.value)} required />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Mã VietQR</Label>
                                        <Input placeholder="MB, VCB..." value={bankForm.data.bank_code} onChange={(e) => bankForm.setData('bank_code', e.target.value.toUpperCase())} required />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Số tài khoản</Label>
                                    <Input className="font-mono" value={bankForm.data.account_number} onChange={(e) => bankForm.setData('account_number', e.target.value)} required />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Tên chủ tài khoản</Label>
                                    <Input value={bankForm.data.account_name} onChange={(e) => bankForm.setData('account_name', e.target.value.toUpperCase())} required />
                                </div>
                                <Button type="submit" className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white" disabled={bankForm.processing}>
                                    <Plus className="size-4" /> Thêm ngân hàng
                                </Button>
                            </form>

                            <div className="md:col-span-7 space-y-2.5 max-h-[360px] overflow-y-auto light-scroll pr-1">
                                {banks.length === 0 ? (
                                    <div className="rounded-xl border border-dashed p-6 text-center text-xs text-muted-foreground">
                                        Chưa có tài khoản ngân hàng nào.
                                    </div>
                                ) : (
                                    banks.map((b) => (
                                        <div key={b.id} className="flex items-center justify-between gap-3 rounded-xl border border-border border-l-4 border-l-[#0ab39c] bg-card p-3.5">
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm">{b.short_name}</span>
                                                    <Badge variant="outline" className="text-[10px]">{b.bank_code}</Badge>
                                                </div>
                                                <div className="font-mono text-sm font-bold text-[#845adf] mt-1">{b.account_number}</div>
                                                <div className="text-xs text-muted-foreground">{b.account_name}</div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-8 text-destructive hover:bg-destructive/10 shrink-0"
                                                onClick={() => router.delete(`/admin/banks/${b.id}`, { preserveScroll: true })}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                        ) : (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                acbForm.post('/admin/deposits/acb/config', { preserveScroll: true });
                            }}
                            className="space-y-4"
                        >
                            <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3">
                                <div>
                                    <div className="text-sm font-bold">Bật tự động nạp tiền ACB</div>
                                    <div className="text-xs text-muted-foreground">Dùng class native <code>AcbService</code> kết nối trực tiếp API app ACB.</div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={acbForm.data.enabled}
                                    onChange={(e) => acbForm.setData('enabled', e.target.checked)}
                                    className="size-4 cursor-pointer accent-[#845adf]"
                                />
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label className="text-xs">Tên đăng nhập ACB</Label>
                                    <Input
                                        placeholder="Username ACB Online"
                                        value={acbForm.data.username}
                                        onChange={(e) => acbForm.setData('username', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs">
                                        Mật khẩu ACB {acbConfig?.has_password && <span className="text-emerald-600 font-normal">(đã lưu, để trống nếu giữ)</span>}
                                    </Label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        value={acbForm.data.password}
                                        onChange={(e) => acbForm.setData('password', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs">Số tài khoản ACB</Label>
                                    <Input
                                        className="font-mono"
                                        placeholder="123456789"
                                        value={acbForm.data.account_number}
                                        onChange={(e) => acbForm.setData('account_number', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs">Key Cron Job</Label>
                                    <Input
                                        className="font-mono"
                                        value={acbForm.data.cron_key}
                                        onChange={(e) => acbForm.setData('cron_key', e.target.value)}
                                    />
                                </div>
                            </div>

                            {acbConfig?.cron_url && (
                                <div className="space-y-1.5">
                                    <Label className="text-xs">URL Cron Job (đặt lịch mỗi 1 phút)</Label>
                                    <div className="flex gap-2">
                                        <Input readOnly value={acbConfig.cron_url} className="font-mono text-xs bg-muted/40" />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                navigator.clipboard.writeText(acbConfig.cron_url);
                                                toast.success('Đã copy URL Cron ACB');
                                            }}
                                        >
                                            <Copy className="size-3.5" /> Copy
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {acbConfig?.last_sync_msg && (
                                <div className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground flex items-center justify-between gap-2">
                                    <span className="truncate">{acbConfig.last_sync_msg}</span>
                                    <span className="shrink-0">{acbConfig.last_sync_at}</span>
                                </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={acbBusy}
                                        onClick={() => {
                                            setAcbBusy(true);
                                            router.post('/admin/deposits/acb/test', {}, { preserveScroll: true, onFinish: () => setAcbBusy(false) });
                                        }}
                                    >
                                        Test kết nối ACB
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={acbBusy}
                                        onClick={() => {
                                            setAcbBusy(true);
                                            router.post('/admin/deposits/acb/sync', {}, { preserveScroll: true, onFinish: () => setAcbBusy(false) });
                                        }}
                                    >
                                        <RefreshCw className={`size-3.5 ${acbBusy ? 'animate-spin' : ''}`} /> Đồng bộ ngay
                                    </Button>
                                </div>
                                <Button type="submit" className="bg-[#845adf] hover:bg-[#6e42d1] text-white" disabled={acbForm.processing}>
                                    Lưu cấu hình ACB
                                </Button>
                            </div>
                        </form>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
