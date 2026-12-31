import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { toast } from '@/lib/toast';
import { Copy, Plus, Trash2 } from 'lucide-react';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/format';

export default function ApiKeys({
    apiKeys,
    baseUrl,
}: {
    apiKeys: {
        id: number;
        name: string;
        key: string;
        secret?: string | null;
        status: boolean;
        last_used_at?: string;
        created_at: string;
    }[];
    baseUrl: string;
}) {
    const form = useForm({ name: '' });

    const createKey = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/api-keys', { preserveScroll: true, onSuccess: () => form.reset() });
    };

    const copyText = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`Đã sao chép ${label}`);
    };

    return (
        <AccountLayout>
            <Head title="API Keys & Tài liệu" />
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Tạo API Key & Secret mới</CardTitle>
                        <CardDescription>
                            Tương thích 100% chuẩn <strong>SHOPKEY</strong> gốc — dùng để đấu nối giữa các website mua mã nguồn này.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={createKey} className="flex gap-2">
                            <Input
                                placeholder="Tên API Key (VD: Website đại lý của tôi)"
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                required
                            />
                            <Button type="submit" disabled={form.processing}>
                                <Plus className="size-4" /> Tạo Key
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tên</TableHead>
                                <TableHead>API Key & Secret</TableHead>
                                <TableHead>Dùng lần cuối</TableHead>
                                <TableHead className="text-right">Xóa</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {apiKeys.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                                        Chưa có API Key nào.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                apiKeys.map((k) => (
                                    <TableRow key={k.id}>
                                        <TableCell className="font-medium align-top">{k.name}</TableCell>
                                        <TableCell>
                                            <div className="space-y-1.5 font-mono text-xs">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-muted-foreground w-14 shrink-0">Key:</span>
                                                    <span className="truncate max-w-xs">{k.key}</span>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-7 shrink-0"
                                                        onClick={() => copyText(k.key, 'API Key')}
                                                    >
                                                        <Copy className="size-3.5" />
                                                    </Button>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-muted-foreground w-14 shrink-0">Secret:</span>
                                                    <span className="truncate max-w-xs">{k.secret || '— (tạo key mới để có secret)'}</span>
                                                    {k.secret && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-7 shrink-0"
                                                            onClick={() => copyText(k.secret!, 'API Secret')}
                                                        >
                                                            <Copy className="size-3.5" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground align-top">
                                            {formatDate(k.last_used_at)}
                                        </TableCell>
                                        <TableCell className="text-right align-top">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive"
                                                onClick={() => router.delete(`/api-keys/${k.id}`, { preserveScroll: true })}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Tài liệu API v1 (Chuẩn SHOPKEY gốc)</CardTitle>
                        <CardDescription>
                            Gửi headers <code>X-API-Key: sk_live_...</code> và <code>X-API-Secret: sk_secret_...</code> trong mỗi request
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs font-mono">
                        <div className="rounded-lg bg-muted p-3">GET {baseUrl}/account/balance — Kiểm tra số dư (chuẩn SHOPKEY)</div>
                        <div className="rounded-lg bg-muted p-3">GET {baseUrl}/account/info — Thông tin tài khoản</div>
                        <div className="rounded-lg bg-muted p-3">GET {baseUrl}/categories/list?include_children=1 — Danh sách danh mục</div>
                        <div className="rounded-lg bg-muted p-3">GET {baseUrl}/products/list?page=1&amp;limit=100 — Danh sách sản phẩm &amp; gói (phân trang)</div>
                        <div className="rounded-lg bg-muted p-3">POST {baseUrl}/orders/create — Tạo đơn hàng (`items: [&#123;plan_id, quantity, fields&#125;]`, `coupon_code`)</div>
                        <div className="rounded-lg bg-muted p-3">GET {baseUrl}/orders/status?trans_id=XXX — Kiểm tra trạng thái &amp; nội dung đơn hàng</div>
                    </CardContent>
                </Card>
            </div>
        </AccountLayout>
    );
}
