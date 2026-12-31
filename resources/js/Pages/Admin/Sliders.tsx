import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminSliders({
    sliders,
}: {
    sliders: { id: number; title: string; subtitle?: string; badge?: string; image?: string; link?: string; sort_order: number }[];
}) {
    const form = useForm({
        title: '',
        subtitle: '',
        badge: 'GIAO TỰ ĐỘNG 24/7',
        image: '',
        link: '/products',
        sort_order: 0,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/sliders', { preserveScroll: true, onSuccess: () => form.reset('title', 'subtitle', 'image') });
    };

    return (
        <AdminLayout title="Quản lý Sliders trang chủ">
            <Head title="Admin - Sliders" />
            <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-4 h-fit">
                    <CardHeader><CardTitle>Thêm Slider mới</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-3">
                            <div className="space-y-1"><Label>Tiêu đề</Label><Input value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} required /></div>
                            <div className="space-y-1"><Label>Mô tả phụ</Label><Input value={form.data.subtitle} onChange={(e) => form.setData('subtitle', e.target.value)} /></div>
                            <div className="space-y-1"><Label>Badge</Label><Input value={form.data.badge} onChange={(e) => form.setData('badge', e.target.value)} /></div>
                            <div className="space-y-1"><Label>URL ảnh nền</Label><Input value={form.data.image} onChange={(e) => form.setData('image', e.target.value)} placeholder="https://..." /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1"><Label>Link đích</Label><Input value={form.data.link} onChange={(e) => form.setData('link', e.target.value)} /></div>
                                <div className="space-y-1"><Label>Thứ tự</Label><Input type="number" value={form.data.sort_order} onChange={(e) => form.setData('sort_order', Number(e.target.value))} /></div>
                            </div>
                            <Button type="submit" className="w-full" disabled={form.processing}><Plus className="size-4" /> Thêm Slider</Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="lg:col-span-8 space-y-4">
                    {sliders.map((s) => (
                        <Card key={s.id} className="p-4 flex-row items-center gap-4">
                            {s.image && <img src={s.image} alt="" className="h-20 w-36 rounded-lg object-cover bg-muted shrink-0" />}
                            <div className="min-w-0 flex-1 space-y-1">
                                <div className="font-bold text-sm truncate">{s.title}</div>
                                <div className="text-xs text-muted-foreground line-clamp-2">{s.subtitle}</div>
                                <div className="text-[11px] text-primary">{s.link}</div>
                            </div>
                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/sliders/${s.id}`, { preserveScroll: true })}>
                                <Trash2 className="size-4" />
                            </Button>
                        </Card>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
