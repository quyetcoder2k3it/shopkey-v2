import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, SelectNative, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatShortDate } from '@/lib/format';

export default function AdminCms({
    blogs,
    blogCategories,
}: {
    blogs: { id: number; title: string; views: number; published_at?: string; category?: { name: string } }[];
    blogCategories: { id: number; name: string }[];
}) {
    const form = useForm({
        title: '',
        category_id: blogCategories[0]?.id || '',
        excerpt: '',
        thumbnail: '',
        content: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/blogs', { preserveScroll: true, onSuccess: () => form.reset('title', 'excerpt', 'thumbnail', 'content') });
    };

    return (
        <AdminLayout title="Quản lý Blog & CMS">
            <Head title="Admin - Blog & CMS" />
            <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-5 h-fit">
                    <CardHeader><CardTitle>Đăng bài viết mới</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-3">
                            <div className="space-y-1"><Label>Tiêu đề</Label><Input value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required /></div>
                            <div className="space-y-1">
                                <Label>Chuyên mục</Label>
                                <SelectNative value={form.data.category_id} onChange={(e) => form.setData('category_id', e.target.value)}>
                                    {blogCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </SelectNative>
                            </div>
                            <div className="space-y-1"><Label>URL ảnh đại diện</Label><Input value={form.data.thumbnail} onChange={(e) => form.setData('thumbnail', e.target.value)} /></div>
                            <div className="space-y-1"><Label>Tóm tắt</Label><Textarea value={form.data.excerpt} onChange={(e) => form.setData('excerpt', e.target.value)} /></div>
                            <div className="space-y-1"><Label>Nội dung (HTML)</Label><Textarea rows={5} value={form.data.content} onChange={(e) => form.setData('content', e.target.value)} required /></div>
                            <Button type="submit" className="w-full" disabled={form.processing}><Plus className="size-4" /> Xuất bản</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-7">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tiêu đề</TableHead>
                                <TableHead>Chuyên mục</TableHead>
                                <TableHead>Lượt xem</TableHead>
                                <TableHead>Ngày đăng</TableHead>
                                <TableHead className="text-right">Xóa</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {blogs.map((b) => (
                                <TableRow key={b.id}>
                                    <TableCell className="font-medium line-clamp-1">{b.title}</TableCell>
                                    <TableCell className="text-xs text-muted-foreground">{b.category?.name || '—'}</TableCell>
                                    <TableCell>{b.views}</TableCell>
                                    <TableCell className="text-xs text-muted-foreground">{formatShortDate(b.published_at)}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/blogs/${b.id}`, { preserveScroll: true })}>
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
            </div>
        </AdminLayout>
    );
}
