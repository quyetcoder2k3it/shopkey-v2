import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import { AppLayout } from '@/Layouts/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Login() {
    const form = useForm({
        email: '',
        password: '',
        remember: true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/login');
    };

    return (
        <AppLayout>
            <Head title="Đăng nhập" />
            <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4 py-12">
                <Card className="w-full">
                    <CardHeader className="text-center items-center">
                        <div className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
                            <KeyRound className="size-6" />
                        </div>
                        <CardTitle className="text-xl">Đăng nhập tài khoản</CardTitle>
                        <CardDescription>Nhập email hoặc tên đăng nhập để tiếp tục</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="email">Email hoặc Username</Label>
                                <Input
                                    id="email"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    placeholder="admin@shopkey.vn"
                                    required
                                />
                                {form.errors.email && <p className="text-xs text-destructive">{form.errors.email}</p>}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="password">Mật khẩu</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.data.remember}
                                    onChange={(e) => form.setData('remember', e.target.checked)}
                                    className="rounded border-input"
                                />
                                Ghi nhớ đăng nhập
                            </label>
                            <Button type="submit" className="w-full" size="lg" disabled={form.processing}>
                                Đăng nhập
                            </Button>
                        </form>
                        <div className="mt-4 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground space-y-1">
                            <div className="font-semibold text-foreground">Tài khoản demo:</div>
                            <div>Admin: <code>admin@shopkey.vn</code> / <code>password</code></div>
                            <div>Khách hàng: <code>user@shopkey.vn</code> / <code>password</code></div>
                        </div>
                        <p className="mt-4 text-center text-sm text-muted-foreground">
                            Chưa có tài khoản?{' '}
                            <Link href="/register" className="font-medium text-primary hover:underline">Đăng ký ngay</Link>
                        </p>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
