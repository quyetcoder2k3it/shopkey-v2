import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface RoleRow {
    id: number;
    name: string;
    permissions: string[];
    users_count: number;
}

export default function AdminRoles({
    roles,
    availablePermissions,
}: {
    roles: RoleRow[];
    availablePermissions: Record<string, string>;
}) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<RoleRow | null>(null);
    const form = useForm<{ name: string; permissions: string[] }>({ name: '', permissions: [] });

    const permEntries = Object.entries(availablePermissions);

    const openCreate = () => {
        setEditing(null);
        form.setData({ name: '', permissions: [] });
        setOpen(true);
    };

    const openEdit = (r: RoleRow) => {
        setEditing(r);
        form.setData({ name: r.name, permissions: r.permissions || [] });
        setOpen(true);
    };

    const togglePerm = (key: string) => {
        const cur = form.data.permissions;
        form.setData(
            'permissions',
            cur.includes(key) ? cur.filter((p) => p !== key) : [...cur, key]
        );
    };

    const selectAll = () => {
        form.setData('permissions', permEntries.map(([k]) => k));
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/roles/${editing.id}`, { preserveScroll: true, onSuccess: () => setOpen(false) });
        } else {
            form.post('/admin/roles', { preserveScroll: true, onSuccess: () => setOpen(false) });
        }
    };

    return (
        <AdminLayout title="Phân quyền Admin Role">
            <Head title="Admin - Phân quyền" />
            <div className="space-y-4">
                <div className="flex justify-end">
                    <Button onClick={openCreate}><Plus className="size-4" /> Thêm nhóm quyền</Button>
                </div>

                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tên nhóm quyền</TableHead>
                                <TableHead>Số quyền</TableHead>
                                <TableHead>Thành viên</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {roles.length === 0 ? (
                                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Chưa có nhóm quyền nào. Nhấn "Thêm nhóm quyền" để tạo.</TableCell></TableRow>
                            ) : (
                                roles.map((r) => (
                                    <TableRow key={r.id}>
                                        <TableCell className="font-semibold flex items-center gap-2">
                                            <ShieldCheck className="size-4 text-primary" /> {r.name}
                                        </TableCell>
                                        <TableCell><Badge variant="secondary">{(r.permissions || []).length} / {permEntries.length} quyền</Badge></TableCell>
                                        <TableCell>{r.users_count} tài khoản</TableCell>
                                        <TableCell className="text-right space-x-1 whitespace-nowrap">
                                            <Button variant="outline" size="sm" onClick={() => openEdit(r)}><Pencil className="size-3.5" /> Sửa quyền</Button>
                                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.delete(`/admin/roles/${r.id}`, { preserveScroll: true })}>
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>

                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader><DialogTitle>{editing ? `Chỉnh sửa quyền: ${editing.name}` : 'Tạo nhóm quyền Admin mới'}</DialogTitle></DialogHeader>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="space-y-1">
                                <Label>Tên nhóm quyền</Label>
                                <Input placeholder="VD: Super Admin, Sales, Support..." value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label>Danh sách quyền hạn</Label>
                                    <div className="space-x-2">
                                        <Button type="button" variant="outline" size="sm" onClick={selectAll}>Chọn tất cả</Button>
                                        <Button type="button" variant="ghost" size="sm" onClick={() => form.setData('permissions', [])}>Bỏ chọn</Button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto rounded-lg border border-border p-3 bg-muted/30">
                                    {permEntries.map(([key, label]) => (
                                        <label key={key} className="flex items-center gap-2 text-xs cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={form.data.permissions.includes(key)}
                                                onChange={() => togglePerm(key)}
                                            />
                                            <span>{label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <Button type="submit" className="w-full" disabled={form.processing}>
                                {editing ? 'Lưu phân quyền' : 'Tạo nhóm quyền'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
