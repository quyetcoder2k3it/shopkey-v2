import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import { AppLayout } from '@/Layouts/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Register({ refCode }: { refCode?: string }) {
    const form = useForm({
        name: '',
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        ref_code: refCode || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/register');
    };

    return (
        <AppLayout>
            <Head title="Đăng ký tài khoản" />
            <div className="mx-auto flex min-h-[75vh] max-w-md items-center justify-center px-4 py-12">
                <Card className="w-full">
                    <CardHeader className="text-center items-center">
                        <div className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
                            <KeyRound className="size-6" />
                        </div>
                        <CardTitle className="text-xl">Tạo tài khoản mới</CardTitle>
                        <CardDescription>Mua key bản quyền & nhận bảo hành tự động</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-3.5">
                            <div className="space-y-1">
                                <Label>Họ và tên</Label>
                                <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                                {form.errors.name && <p className="text-xs text-destructive">{form.errors.name}</p>}
                            </div>
                            <div className="space-y-1">
                                <Label>Tên đăng nhập</Label>
                                <Input value={form.data.username} onChange={(e) => form.setData('username', e.target.value)} required />
                                {form.errors.username && <p className="text-xs text-destructive">{form.errors.username}</p>}
                            </div>
                            <div className="space-y-1">
                                <Label>Email</Label>
                                <Input type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} required />
                                {form.errors.email && <p className="text-xs text-destructive">{form.errors.email}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <Label>Mật khẩu</Label>
                                    <Input type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} required />
                                </div>
                                <div className="space-y-1">
                                    <Label>Nhập lại</Label>
                                    <Input type="password" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} required />
                                </div>
                            </div>
                            {form.errors.password && <p className="text-xs text-destructive">{form.errors.password}</p>}
                            <div className="space-y-1">
                                <Label>Mã giới thiệu (không bắt buộc)</Label>
                                <Input value={form.data.ref_code} onChange={(e) => form.setData('ref_code', e.target.value)} />
                            </div>
                            <Button type="submit" className="w-full" size="lg" disabled={form.processing}>
                                Đăng ký
                            </Button>
                        </form>
                        <p className="mt-4 text-center text-sm text-muted-foreground">
                            Đã có tài khoản?{' '}
                            <Link href="/login" className="font-medium text-primary hover:underline">Đăng nhập</Link>
                        </p>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
