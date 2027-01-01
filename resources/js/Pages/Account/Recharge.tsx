import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { toast } from '@/lib/toast';
import {
    Building2,
    CheckCircle2,
    Copy,
    QrCode,
    ShieldCheck,
    Sparkles,
    Zap,
} from 'lucide-react';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate, getStatusLabel, getStatusVariant } from '@/lib/format';

interface Bank {
    id: number;
    short_name: string;
    bank_code: string;
    account_name: string;
    account_number: string;
}

interface Invoice {
    id: number;
    trans_id: string;
    amount: number;
    transfer_content: string;
    status: string;
    created_at: string;
    bank: Bank;
}

const PRESET_AMOUNTS = [50000, 100000, 200000, 500000, 1000000, 2000000];

export default function Recharge({ banks, invoices }: { banks: Bank[]; invoices: Invoice[] }) {
    const form = useForm({
        bank_id: String(banks[0]?.id || ''),
        amount: '200000',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.data.bank_id) {
            toast.error('Chưa có ngân hàng nào được cấu hình để nạp tiền.');
            return;
        }
        form.post('/recharge/bank', {
            preserveScroll: true,
            onError: (errors) => {
                const first = Object.values(errors)[0];
                if (first) toast.error(String(first));
            },
        });
    };

    const copy = (val: string, label: string) => {
        navigator.clipboard.writeText(val);
        toast.success(`Đã sao chép ${label}!`);
    };

    const waitingInvoice = invoices.find((i) => i.status === 'waiting');

    return (
        <AccountLayout>
            <Head title="Nạp tiền qua VietQR" />
            <div className="space-y-6">
                {/* Page Header Banner */}
                <div className="rounded-2xl bg-gradient-to-r from-[#1d4ed8] via-[#2563eb] to-[#0284c7] p-6 text-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-semibold backdrop-blur-xs">
                                <Zap className="size-3 fill-amber-300 text-amber-300" /> Tự động 24/7 • Không mất phí
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight">Nạp tiền ngân hàng (VietQR)</h1>
                            <p className="text-sm text-white/85">Quét mã QR bằng ứng dụng ngân hàng để nạp tiền nhanh chóng, chính xác.</p>
                        </div>
                        <div className="hidden sm:flex items-center gap-4 text-xs text-white/90">
                            <div className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-emerald-300" /> Bảo mật SSL</div>
                            <div className="flex items-center gap-1.5"><Sparkles className="size-4 text-amber-300" /> Cộng ví tự động</div>
                        </div>
                    </div>
                </div>

                {/* Main 2-Column Workspace */}
                <div className="grid gap-6 lg:grid-cols-12 items-start">
                    {/* Left: Bank & Amount Selection */}
                    <Card className="lg:col-span-6 overflow-hidden">
                        <CardHeader className="border-b border-border pb-4">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Building2 className="size-5 text-[#2563eb]" /> Thông tin nạp tiền
                            </CardTitle>
                            <CardDescription>Bước 1: Chọn ngân hàng nhận & số tiền cần nạp</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-5">
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="space-y-2.5">
                                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Ngân hàng hỗ trợ VietQR
                                    </Label>
                                    <div className="grid gap-2.5">
                                        {banks.length === 0 ? (
                                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
                                                Hiện chưa có tài khoản ngân hàng nào được cấu hình. Admin vui lòng vào <strong>/admin/deposits → CẤU HÌNH → Tài khoản ngân hàng</strong> để thêm ngân hàng VietQR (VD: ACB, MB, VCB).
                                            </div>
                                        ) : banks.map((b) => {
                                            const active = String(b.id) === String(form.data.bank_id);
                                            return (
                                                <button
                                                    key={b.id}
                                                    type="button"
                                                    onClick={() => form.setData('bank_id', String(b.id))}
                                                    className={`flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                                                        active
                                                            ? 'border-[#2563eb] bg-[#2563eb]/5 ring-2 ring-[#2563eb]/15'
                                                            : 'border-border hover:border-[#2563eb]/40 hover:bg-muted/30'
                                                    }`}
                                                >
                                                    <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                                                        active ? 'bg-[#2563eb] text-white' : 'bg-muted text-muted-foreground'
                                                    }`}>
                                                        {b.bank_code}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="font-bold text-sm">{b.short_name}</div>
                                                        <div className="text-xs font-mono text-muted-foreground truncate">
                                                            {b.account_number} • {b.account_name}
                                                        </div>
                                                    </div>
                                                    <div className={`size-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                                        active ? 'border-[#2563eb]' : 'border-muted-foreground/30'
                                                    }`}>
                                                        {active && <div className="size-2 rounded-full bg-[#2563eb]" />}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="space-y-2.5">
                                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Số tiền cần nạp (VNĐ)
                                    </Label>
                                    <Input
                                        type="number"
                                        min={10000}
                                        step={10000}
                                        className="h-12 text-lg font-extrabold text-[#2563eb] tabular-nums"
                                        value={form.data.amount}
                                        onChange={(e) => form.setData('amount', e.target.value)}
                                        required
                                    />
                                    <div className="grid grid-cols-3 gap-2">
                                        {PRESET_AMOUNTS.map((v) => {
                                            const selected = Number(form.data.amount) === v;
                                            return (
                                                <button
                                                    key={v}
                                                    type="button"
                                                    onClick={() => form.setData('amount', String(v))}
                                                    className={`rounded-lg border py-2 text-xs font-bold transition-all cursor-pointer tabular-nums ${
                                                        selected
                                                            ? 'border-[#2563eb] bg-[#2563eb] text-white shadow-xs'
                                                            : 'border-border bg-background hover:border-[#2563eb]/50 hover:text-[#2563eb]'
                                                    }`}
                                                >
                                                    {formatCurrency(v)}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    size="lg"
                                    className="w-full h-11 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold shadow-sm"
                                    disabled={form.processing || banks.length === 0}
                                >
                                    <QrCode className="size-4" /> Tạo hóa đơn & Mã VietQR
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Right: Live VietQR Card */}
                    <div className="lg:col-span-6">
                        {waitingInvoice ? (
                            <Card className="overflow-hidden border-[#2563eb]/40 shadow-md">
                                <div className="bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] px-5 py-4 text-white flex items-center justify-between">
                                    <div>
                                        <div className="font-bold text-base">Quét mã VietQR</div>
                                        <div className="text-xs text-white/80 font-mono">Hóa đơn #{waitingInvoice.trans_id}</div>
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">
                                        <span className="size-2 rounded-full bg-amber-300 animate-pulse" /> Chờ thanh toán
                                    </span>
                                </div>

                                <CardContent className="pt-5 space-y-5">
                                    <div className="flex justify-center">
                                        <div className="rounded-2xl border-2 border-dashed border-[#2563eb]/30 bg-white p-3 shadow-sm">
                                            <img
                                                src={`https://img.vietqr.io/image/${waitingInvoice.bank.bank_code}-${waitingInvoice.bank.account_number}-compact2.png?amount=${waitingInvoice.amount}&addInfo=${encodeURIComponent(waitingInvoice.transfer_content)}&accountName=${encodeURIComponent(waitingInvoice.bank.account_name)}`}
                                                alt="VietQR"
                                                className="h-56 w-auto rounded-lg"
                                            />
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-border bg-muted/30 divide-y divide-border text-sm">
                                        <div className="flex items-center justify-between px-4 py-2.5">
                                            <span className="text-muted-foreground text-xs">Ngân hàng</span>
                                            <span className="font-bold">{waitingInvoice.bank.short_name}</span>
                                        </div>
                                        <div className="flex items-center justify-between px-4 py-2.5">
                                            <span className="text-muted-foreground text-xs">Chủ tài khoản</span>
                                            <span className="font-semibold">{waitingInvoice.bank.account_name}</span>
                                        </div>
                                        <div className="flex items-center justify-between px-4 py-2.5">
                                            <span className="text-muted-foreground text-xs">Số tài khoản</span>
                                            <button type="button" onClick={() => copy(waitingInvoice.bank.account_number, 'số tài khoản')} className="inline-flex items-center gap-1.5 font-mono font-bold text-[#2563eb] hover:underline cursor-pointer">
                                                {waitingInvoice.bank.account_number} <Copy className="size-3.5" />
                                            </button>
                                        </div>
                                        <div className="flex items-center justify-between px-4 py-2.5">
                                            <span className="text-muted-foreground text-xs">Số tiền</span>
                                            <span className="font-extrabold text-base text-emerald-600 tabular-nums">{formatCurrency(waitingInvoice.amount)}</span>
                                        </div>
                                        <div className="flex items-center justify-between px-4 py-2.5 bg-rose-500/5">
                                            <span className="text-muted-foreground text-xs font-medium">Nội dung CK (bắt buộc)</span>
                                            <button type="button" onClick={() => copy(waitingInvoice.transfer_content, 'nội dung CK')} className="inline-flex items-center gap-1.5 font-mono font-extrabold text-[#dc2626] hover:underline cursor-pointer">
                                                {waitingInvoice.transfer_content} <Copy className="size-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    <Button
                                        variant="outline"
                                        className="w-full h-10 border-emerald-500/40 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30 font-semibold"
                                        onClick={() => router.post(`/recharge/bank/${waitingInvoice.id}/demo-confirm`)}
                                    >
                                        <CheckCircle2 className="size-4" /> Xác nhận đã chuyển khoản (Demo)
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <Card className="p-10 text-center space-y-5">
                                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#2563eb]/10 text-[#2563eb]">
                                    <QrCode className="size-8" />
                                </div>
                                <div className="space-y-1.5">
                                    <h3 className="text-base font-bold">Hướng dẫn nạp tiền 3 bước</h3>
                                    <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                                        Hoàn tất giao dịch trong chưa đầy 1 phút bằng mã QR ngân hàng.
                                    </p>
                                </div>
                                <div className="grid gap-3 text-left text-xs max-w-sm mx-auto">
                                    {[
                                        'Chọn ngân hàng và nhập số tiền muốn nạp bên trái.',
                                        'Mở app ngân hàng quét mã VietQR hiển thị tại đây.',
                                        'Giữ nguyên nội dung chuyển khoản để hệ thống cộng tiền tự động.',
                                    ].map((step, i) => (
                                        <div key={i} className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-3">
                                            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#2563eb] text-[11px] font-bold text-white">
                                                {i + 1}
                                            </span>
                                            <span className="text-foreground/85 leading-relaxed">{step}</span>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}
                    </div>
                </div>

                {/* History Table */}
                <Card className="overflow-hidden">
                    <CardHeader className="border-b border-border pb-3">
                        <CardTitle className="text-base">Lịch sử hóa đơn nạp tiền</CardTitle>
                    </CardHeader>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Mã HĐ</TableHead>
                                <TableHead>Ngân hàng</TableHead>
                                <TableHead>Nội dung CK</TableHead>
                                <TableHead>Số tiền</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead>Thời gian</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {invoices.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                                        Chưa có hóa đơn nạp tiền nào.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                invoices.map((inv) => (
                                    <TableRow key={inv.id}>
                                        <TableCell className="font-mono text-xs font-bold text-[#2563eb]">{inv.trans_id}</TableCell>
                                        <TableCell className="font-medium">{inv.bank.short_name}</TableCell>
                                        <TableCell>
                                            <button
                                                type="button"
                                                onClick={() => copy(inv.transfer_content, 'nội dung CK')}
                                                className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-semibold hover:bg-accent cursor-pointer"
                                            >
                                                {inv.transfer_content} <Copy className="size-3 opacity-60" />
                                            </button>
                                        </TableCell>
                                        <TableCell className="font-bold text-emerald-600 tabular-nums">{formatCurrency(inv.amount)}</TableCell>
                                        <TableCell><Badge variant={getStatusVariant(inv.status)}>{getStatusLabel(inv.status)}</Badge></TableCell>
                                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(inv.created_at)}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>
            </div>
        </AccountLayout>
    );
}
