import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { toast } from '@/lib/toast';
import { Copy } from 'lucide-react';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate, getStatusLabel, getStatusVariant } from '@/lib/format';
import type { PageProps } from '@/types';

export default function Affiliate({
    stats,
    commissions,
    withdrawals,
}: {
    stats: {
        referrals_count: number;
        total_earned: number;
        available_balance: number;
        total_withdrawn: number;
        commission_rate: number;
        min_withdraw: number;
    };
    commissions: { id: number; source_amount: number; commission_amount: number; created_at: string; referral?: { username: string } }[];
    withdrawals: { id: number; trans_id: string; bank_name: string; account_number: string; amount: number; status: string; created_at: string }[];
}) {
    const { auth } = usePage<PageProps>().props;
    const refUrl = `${window.location.origin}/?aff=${auth.user?.ref_code}`;

    const form = useForm({
        amount: String(stats.min_withdraw || 100000),
        bank_name: 'MB Bank',
        account_number: '',
        account_name: '',
    });

    const copyLink = () => {
        navigator.clipboard.writeText(refUrl);
        toast.success('Đã sao chép link giới thiệu!');
    };

    return (
        <AccountLayout>
            <Head title="Tiếp thị liên kết (Affiliate)" />
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-4">
                    <Card className="p-4">
                        <div className="text-xs text-muted-foreground">Hoa hồng khả dụng</div>
                        <div className="text-xl font-bold text-primary mt-1">{formatCurrency(stats.available_balance)}</div>
                    </Card>
                    <Card className="p-4">
                        <div className="text-xs text-muted-foreground">Tổng đã kiếm</div>
                        <div className="text-xl font-bold text-emerald-600 mt-1">{formatCurrency(stats.total_earned)}</div>
                    </Card>
                    <Card className="p-4">
                        <div className="text-xs text-muted-foreground">Người giới thiệu</div>
                        <div className="text-xl font-bold mt-1">{stats.referrals_count}</div>
                    </Card>
                    <Card className="p-4">
                        <div className="text-xs text-muted-foreground">Tỷ lệ hoa hồng</div>
                        <div className="text-xl font-bold mt-1">{stats.commission_rate}%</div>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Link giới thiệu của bạn</CardTitle>
                        <CardDescription>Chia sẻ link để nhận ngay {stats.commission_rate}% giá trị mỗi đơn hàng từ người được giới thiệu.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex gap-2">
                        <Input value={refUrl} readOnly className="font-mono text-xs" />
                        <Button onClick={copyLink}><Copy className="size-4" /> Copy</Button>
                    </CardContent>
                </Card>

                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Yêu cầu rút hoa hồng</CardTitle>
                            <CardDescription>Tối thiểu {formatCurrency(stats.min_withdraw)}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    form.post('/affiliate/withdraw', { preserveScroll: true, onSuccess: () => form.reset('account_number', 'account_name') });
                                }}
                                className="space-y-3"
                            >
                                <div className="space-y-1">
                                    <Label>Số tiền rút</Label>
                                    <Input type="number" value={form.data.amount} onChange={(e) => form.setData('amount', e.target.value)} required />
                                </div>
                                <div className="space-y-1">
                                    <Label>Ngân hàng</Label>
                                    <Input value={form.data.bank_name} onChange={(e) => form.setData('bank_name', e.target.value)} required />
                                </div>
                                <div className="space-y-1">
                                    <Label>Số tài khoản</Label>
                                    <Input value={form.data.account_number} onChange={(e) => form.setData('account_number', e.target.value)} required />
                                </div>
                                <div className="space-y-1">
                                    <Label>Tên chủ tài khoản</Label>
                                    <Input value={form.data.account_name} onChange={(e) => form.setData('account_name', e.target.value)} required />
                                </div>
                                <Button type="submit" className="w-full" disabled={form.processing}>Gửi yêu cầu rút tiền</Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Lịch sử hoa hồng gần đây</CardTitle></CardHeader>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Khách</TableHead>
                                    <TableHead>Hoa hồng</TableHead>
                                    <TableHead>Ngày</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {commissions.length === 0 ? (
                                    <TableRow><TableCell colSpan={3} className="text-center py-6 text-muted-foreground">Chưa có hoa hồng.</TableCell></TableRow>
                                ) : (
                                    commissions.map((c) => (
                                        <TableRow key={c.id}>
                                            <TableCell>{c.referral?.username || '—'}</TableCell>
                                            <TableCell className="text-emerald-600 font-semibold">+{formatCurrency(c.commission_amount)}</TableCell>
                                            <TableCell className="text-xs text-muted-foreground">{formatDate(c.created_at)}</TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </div>

                {withdrawals.length > 0 && (
                    <Card>
                        <CardHeader><CardTitle>Lịch sử rút tiền</CardTitle></CardHeader>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Mã</TableHead>
                                    <TableHead>Ngân hàng</TableHead>
                                    <TableHead>Số tiền</TableHead>
                                    <TableHead>Trạng thái</TableHead>
                                    <TableHead>Ngày</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {withdrawals.map((w) => (
                                    <TableRow key={w.id}>
                                        <TableCell className="font-mono text-xs">{w.trans_id}</TableCell>
                                        <TableCell>{w.bank_name} - {w.account_number}</TableCell>
                                        <TableCell className="font-semibold">{formatCurrency(w.amount)}</TableCell>
                                        <TableCell><Badge variant={getStatusVariant(w.status)}>{getStatusLabel(w.status)}</Badge></TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{formatDate(w.created_at)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Card>
                )}
            </div>
        </AccountLayout>
    );
}
