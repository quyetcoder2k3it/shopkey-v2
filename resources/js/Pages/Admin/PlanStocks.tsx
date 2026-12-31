import React from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Trash2, Upload } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Pagination } from '@/types';

export default function AdminPlanStocks({
    plan,
    stocks,
}: {
    plan: { id: number; name: string; product_id: number; product: { id: number; name: string } };
    stocks: Pagination<{ id: number; stock_value: string; status: string; order?: { trans_id: string } }>;
}) {
    const form = useForm({ lines: '' });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(`/admin/plans/${plan.id}/stocks/import`, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <AdminLayout title={`Kho key: ${plan.name}`}>
            <Head title={`Kho - ${plan.name}`} />
            <div className="space-y-5">
                <Link href={`/admin/products/${plan.product_id}/plans`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
                    <ArrowLeft className="size-4" /> Quay lại gói sản phẩm ({plan.product.name})
                </Link>

                <Card>
                    <CardHeader>
                        <CardTitle>Nhập hàng loạt vào kho</CardTitle>
                        <CardDescription>Mỗi dòng là một key hoặc một tài khoản (`email|pass`)</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-3">
                            <Textarea
                                rows={5}
                                placeholder={"KEY-AAAA-BBBB-CCCC\nKEY-DDDD-EEEE-FFFF"}
                                className="font-mono text-xs"
                                value={form.data.lines}
                                onChange={(e) => form.setData('lines', e.target.value)}
                                required
                            />
                            <Button type="submit" disabled={form.processing}>
                                <Upload className="size-4" /> Nhập vào kho
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nội dung key / tài khoản</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead>Đơn hàng</TableHead>
                                <TableHead className="text-right">Xóa</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {stocks.data.map((s) => (
                                <TableRow key={s.id}>
                                    <TableCell className="font-mono text-xs">{s.stock_value}</TableCell>
                                    <TableCell>
                                        <Badge variant={s.status === 'available' ? 'success' : 'secondary'}>
                                            {s.status === 'available' ? 'Còn hàng' : 'Đã bán'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-mono text-xs">{s.order?.trans_id || '—'}</TableCell>
                                    <TableCell className="text-right">
                                        {s.status === 'available' && (
                                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/stocks/${s.id}`, { preserveScroll: true })}>
                                                <Trash2 className="size-4" />
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
                <PaginationLinks pagination={stocks} />
            </div>
        </AdminLayout>
    );
}
