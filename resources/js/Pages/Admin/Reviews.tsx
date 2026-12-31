import { Head, router } from '@inertiajs/react';
import { Star, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/format';
import type { Pagination } from '@/types';

export default function AdminReviews({
    reviews,
}: {
    reviews: Pagination<{
        id: number;
        rating: number;
        comment: string;
        is_approved: boolean;
        created_at: string;
        user?: { username: string };
        product?: { name: string };
    }>;
}) {
    return (
        <AdminLayout title="Quản lý đánh giá sản phẩm">
            <Head title="Admin - Đánh giá" />
            <div className="space-y-4">
                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Khách hàng</TableHead>
                                <TableHead>Sản phẩm</TableHead>
                                <TableHead>Sao</TableHead>
                                <TableHead>Nội dung</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {reviews.data.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Chưa có đánh giá nào.</TableCell></TableRow>
                            ) : (
                                reviews.data.map((r) => (
                                    <TableRow key={r.id}>
                                        <TableCell className="font-medium text-sm">{r.user?.username}</TableCell>
                                        <TableCell className="text-xs max-w-[200px] truncate">{r.product?.name}</TableCell>
                                        <TableCell>
                                            <span className="inline-flex items-center gap-0.5 font-semibold text-amber-500">
                                                {r.rating} <Star className="size-3.5 fill-amber-400 text-amber-400" />
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-xs max-w-sm">
                                            <div>{r.comment}</div>
                                            <div className="text-[10px] text-muted-foreground mt-0.5">{formatDate(r.created_at)}</div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={r.is_approved ? 'success' : 'secondary'}>
                                                {r.is_approved ? 'Hiển thị' : 'Đang ẩn'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right space-x-1 whitespace-nowrap">
                                            <Button variant="outline" size="sm" onClick={() => router.post(`/admin/reviews/${r.id}/toggle`, {}, { preserveScroll: true })}>
                                                {r.is_approved ? 'Ẩn' : 'Duyệt'}
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/reviews/${r.id}`, { preserveScroll: true })}>
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>
                <PaginationLinks pagination={reviews} />
            </div>
        </AdminLayout>
    );
}
