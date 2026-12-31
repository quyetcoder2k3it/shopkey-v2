import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Lock, MessageSquare, ShoppingBag, User, Users, Wallet } from 'lucide-react';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatCurrency } from '@/lib/format';
import type { PageProps } from '@/types';

export default function Profile({
    stats,
}: {
    stats: { orders_count: number; completed_orders: number; referrals_count: number; tickets_count: number };
}) {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user!;

    const profileForm = useForm({ name: user.name, phone: user.phone || '' });
    const pwForm = useForm({ current_password: '', password: '', password_confirmation: '' });

    return (
        <AccountLayout>
            <Head title="Thông tin tài khoản" />
            <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary"><Wallet className="size-5" /></div>
                        <div>
                            <div className="text-xs text-muted-foreground font-medium">Tổng nạp</div>
                            <div className="text-lg font-bold text-primary">{formatCurrency(user.total_deposit)}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600"><ShoppingBag className="size-5" /></div>
                        <div>
                            <div className="text-xs text-muted-foreground font-medium">Đơn đã mua</div>
                            <div className="text-lg font-bold">{stats.orders_count}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600"><Users className="size-5" /></div>
                        <div>
                            <div className="text-xs text-muted-foreground font-medium">Người giới thiệu</div>
                            <div className="text-lg font-bold">{stats.referrals_count}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600"><MessageSquare className="size-5" /></div>
                        <div>
                            <div className="text-xs text-muted-foreground font-medium">Ticket hỗ trợ</div>
                            <div className="text-lg font-bold">{stats.tickets_count}</div>
                        </div>
                    </Card>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <Card>
                        <CardHeader className="border-b border-border pb-3">
                            <CardTitle className="flex items-center gap-2"><User className="size-4 text-primary" /> Cập nhật hồ sơ</CardTitle>
                            <CardDescription>Thông tin cá nhân và liên hệ của bạn</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <form
                                onSubmit={(e) => { e.preventDefault(); profileForm.put('/profile', { preserveScroll: true }); }}
                                className="space-y-3.5"
                            >
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label>Username</Label>
                                        <Input value={user.username} disabled className="bg-muted/50" />
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Mã giới thiệu</Label>
                                        <Input value={user.ref_code} disabled className="bg-muted/50 font-mono" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label>Email</Label>
                                    <Input value={user.email} disabled className="bg-muted/50" />
                                </div>
                                <div className="space-y-1">
                                    <Label>Họ và tên</Label>
                                    <Input value={profileForm.data.name} onChange={(e) => profileForm.setData('name', e.target.value)} required />
                                </div>
                                <div className="space-y-1">
                                    <Label>Số điện thoại</Label>
                                    <Input placeholder="09xx..." value={profileForm.data.phone} onChange={(e) => profileForm.setData('phone', e.target.value)} />
                                </div>
                                <Button type="submit" disabled={profileForm.processing} className="w-full">
                                    Lưu thay đổi
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="border-b border-border pb-3">
                            <CardTitle className="flex items-center gap-2"><Lock className="size-4 text-[#0ab39c]" /> Đổi mật khẩu</CardTitle>
                            <CardDescription>Nên dùng mật khẩu mạnh tối thiểu 6 ký tự</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    pwForm.put('/profile/password', { preserveScroll: true, onSuccess: () => pwForm.reset() });
                                }}
                                className="space-y-3.5"
                            >
                                <div className="space-y-1">
                                    <Label>Mật khẩu hiện tại</Label>
                                    <Input type="password" value={pwForm.data.current_password} onChange={(e) => pwForm.setData('current_password', e.target.value)} required />
                                    {pwForm.errors.current_password && <p className="text-xs text-destructive">{pwForm.errors.current_password}</p>}
                                </div>
                                <div className="space-y-1">
                                    <Label>Mật khẩu mới</Label>
                                    <Input type="password" value={pwForm.data.password} onChange={(e) => pwForm.setData('password', e.target.value)} required />
                                </div>
                                <div className="space-y-1">
                                    <Label>Xác nhận mật khẩu mới</Label>
                                    <Input type="password" value={pwForm.data.password_confirmation} onChange={(e) => pwForm.setData('password_confirmation', e.target.value)} required />
                                    {pwForm.errors.password && <p className="text-xs text-destructive">{pwForm.errors.password}</p>}
                                </div>
                                <Button type="submit" variant="outline" disabled={pwForm.processing} className="w-full">
                                    Cập nhật mật khẩu
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AccountLayout>
    );
}
