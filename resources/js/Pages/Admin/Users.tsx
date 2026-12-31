import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Ban, Search, ShieldCheck, Users, Wallet } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, SelectNative } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, getAvatarUrl } from '@/lib/format';
import type { Pagination } from '@/types';

interface UserRow {
    id: number;
    name: string;
    username: string;
    email: string;
    balance: number;
    role: string;
    is_banned: boolean;
    orders_count: number;
}

export default function AdminUsers({
    users,
    keyword: initialKeyword,
}: {
    users: Pagination<UserRow>;
    keyword?: string;
}) {
    const [selected, setSelected] = useState<UserRow | null>(null);
    const [search, setSearch] = useState(initialKeyword || '');
    const form = useForm({ action: 'credit', amount: '100000', reason: 'Admin cộng tiền' });

    const totalBalance = users.data.reduce((s, u) => s + Number(u.balance || 0), 0);
    const adminCount = users.data.filter((u) => u.role === 'admin').length;
    const bannedCount = users.data.filter((u) => u.is_banned).length;

    const submitBalance = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selected) return;
        form.post(`/admin/users/${selected.id}/balance`, {
            preserveScroll: true,
            onSuccess: () => setSelected(null),
        });
    };

    return (
        <AdminLayout title="Quản lý thành viên">
            <Head title="Admin - Thành viên" />
            <div className="space-y-5">
                {/* KPI Strip */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-[#845adf]/12 text-[#845adf]"><Users className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Tổng thành viên</div><div className="text-2xl font-bold mt-0.5">{users.total}</div></div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600"><Wallet className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Tổng ví (trang)</div><div className="text-xl font-bold text-emerald-600 mt-0.5">{formatCurrency(totalBalance)}</div></div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600"><ShieldCheck className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Quản trị viên</div><div className="text-2xl font-bold text-sky-600 mt-0.5">{adminCount}</div></div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600"><Ban className="size-5" /></div>
                        <div><div className="text-xs font-medium text-muted-foreground">Đang bị khóa</div><div className="text-2xl font-bold text-rose-600 mt-0.5">{bannedCount}</div></div>
                    </Card>
                </div>

                {/* Toolbar */}
                <Card className="p-3.5 flex-row items-center justify-between gap-3">
                    <form
                        onSubmit={(e) => { e.preventDefault(); router.get('/admin/users', { keyword: search }, { preserveState: true }); }}
                        className="flex gap-2 w-full sm:w-96"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input className="pl-9" placeholder="Tìm tên, email, username..." value={search} onChange={(e) => setSearch(e.target.value)} />
                        </div>
                        <Button type="submit" variant="outline">Tìm</Button>
                    </form>
                </Card>

                {/* Table */}
                <Card className="overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Thành viên</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Số dư ví</TableHead>
                                <TableHead>Đơn hàng</TableHead>
                                <TableHead>Vai trò</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.data.map((u) => (
                                <TableRow key={u.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={getAvatarUrl(u.name, u.role === 'admin' ? '845adf' : '2563eb')}
                                                alt={u.name}
                                                className="size-9 shrink-0 rounded-full object-cover border border-border"
                                            />
                                            <div>
                                                <div className="font-semibold text-[13px]">{u.name}</div>
                                                <div className="text-[11px] text-muted-foreground">@{u.username}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">{u.email}</TableCell>
                                    <TableCell className="font-bold text-[#845adf]">{formatCurrency(u.balance)}</TableCell>
                                    <TableCell className="font-medium">{u.orders_count}</TableCell>
                                    <TableCell className="space-x-1">
                                        <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>{u.role === 'admin' ? 'Admin' : 'Member'}</Badge>
                                        {u.is_banned && <Badge variant="destructive">Khóa</Badge>}
                                    </TableCell>
                                    <TableCell className="text-right space-x-1 whitespace-nowrap">
                                        <Button variant="outline" size="sm" onClick={() => setSelected(u)}>
                                            <Wallet className="size-3.5 text-emerald-600" /> Cộng/Trừ ví
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => router.put(`/admin/users/${u.id}`, { role: u.role === 'admin' ? 'user' : 'admin', is_banned: u.is_banned }, { preserveScroll: true })}
                                        >
                                            {u.role === 'admin' ? 'Hạ User' : 'Lên Admin'}
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className={u.is_banned ? 'text-emerald-600' : 'text-destructive'}
                                            onClick={() => router.put(`/admin/users/${u.id}`, { role: u.role, is_banned: !u.is_banned }, { preserveScroll: true })}
                                        >
                                            {u.is_banned ? 'Mở khóa' : 'Khóa'}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>

                <PaginationLinks pagination={users} />

                <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
                    <DialogContent>
                        <DialogHeader><DialogTitle>Điều chỉnh ví: @{selected?.username}</DialogTitle></DialogHeader>
                        <form onSubmit={submitBalance} className="space-y-3.5">
                            <div className="space-y-1.5">
                                <Label>Loại giao dịch</Label>
                                <SelectNative value={form.data.action} onChange={(e) => form.setData('action', e.target.value)}>
                                    <option value="credit">Cộng tiền (+)</option>
                                    <option value="debit">Trừ tiền (-)</option>
                                </SelectNative>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Số tiền (VNĐ)</Label>
                                <Input type="number" min={1000} value={form.data.amount} onChange={(e) => form.setData('amount', e.target.value)} required />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Lý do</Label>
                                <Input value={form.data.reason} onChange={(e) => form.setData('reason', e.target.value)} required />
                            </div>
                            <Button type="submit" className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white" disabled={form.processing}>Xác nhận</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
