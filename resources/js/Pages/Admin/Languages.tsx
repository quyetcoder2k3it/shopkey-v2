import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Globe, Plus, Star, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function AdminLanguages({
    languages,
}: {
    languages: { id: number; name: string; code: string; flag?: string; is_default: boolean }[];
}) {
    const form = useForm({ name: '', code: '', flag: '' });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/languages', { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <AdminLayout title="Quản lý ngôn ngữ">
            <Head title="Admin - Ngôn ngữ" />
            <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-4 h-fit">
                    <CardHeader><CardTitle className="flex items-center gap-2"><Globe className="size-4 text-primary" /> Thêm ngôn ngữ</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-3">
                            <div className="space-y-1"><Label>Tên ngôn ngữ</Label><Input placeholder="VD: English" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1"><Label>Mã (code)</Label><Input placeholder="en" value={form.data.code} onChange={(e) => form.setData('code', e.target.value)} required /></div>
                                <div className="space-y-1"><Label>Emoji cờ</Label><Input placeholder="🇺🇸" value={form.data.flag} onChange={(e) => form.setData('flag', e.target.value)} /></div>
                            </div>
                            <Button type="submit" className="w-full" disabled={form.processing}><Plus className="size-4" /> Thêm ngôn ngữ</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-8">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Ngôn ngữ</TableHead>
                                <TableHead>Mã</TableHead>
                                <TableHead>Mặc định</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {languages.map((l) => (
                                <TableRow key={l.id}>
                                    <TableCell className="font-medium">{l.flag} {l.name}</TableCell>
                                    <TableCell className="font-mono text-xs">{l.code}</TableCell>
                                    <TableCell>{l.is_default ? <Badge variant="success"><Star className="size-3" /> Mặc định</Badge> : '—'}</TableCell>
                                    <TableCell className="text-right space-x-1">
                                        {!l.is_default && (
                                            <>
                                                <Button variant="outline" size="sm" onClick={() => router.post(`/admin/languages/${l.id}/default`, {}, { preserveScroll: true })}>Đặt mặc định</Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/languages/${l.id}`, { preserveScroll: true })}><Trash2 className="size-4" /></Button>
                                            </>
                                        )}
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
