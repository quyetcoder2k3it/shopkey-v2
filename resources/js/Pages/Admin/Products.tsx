import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { CheckCircle2, Layers, Package, Pencil, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, SelectNative, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Pagination } from '@/types';

interface AdminProductRow {
    id: number;
    name: string;
    category_id?: number | null;
    short_description?: string | null;
    description?: string | null;
    image?: string | null;
    is_featured?: boolean;
    sold: number;
    status: boolean;
    category?: { name: string };
    plans: { id: number; name: string; available_stocks_count?: number }[];
}

export default function AdminProducts({
    products,
    categories,
    keyword: initialKeyword,
}: {
    products: Pagination<AdminProductRow>;
    categories: { id: number; name: string }[];
    keyword?: string;
}) {
    const [open, setOpen] = useState(false);
    const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
    const [deletingAll, setDeletingAll] = useState(false);
    const [editing, setEditing] = useState<AdminProductRow | null>(null);
    const [search, setSearch] = useState(initialKeyword || '');

    const form = useForm({
        name: '',
        category_id: String(categories[0]?.id || ''),
        short_description: '',
        description: '',
        image: '',
        is_featured: false,
        status: true,
    });

    const activeCount = products.data.filter((p) => p.status).length;
    const featuredCount = products.data.filter((p) => p.is_featured).length;
    const totalStock = products.data.reduce(
        (acc, p) => acc + p.plans.reduce((s, pl) => s + (pl.available_stocks_count || 0), 0),
        0
    );

    const openCreate = () => {
        setEditing(null);
        form.setData({
            name: '',
            category_id: String(categories[0]?.id || ''),
            short_description: '',
            description: '',
            image: '',
            is_featured: false,
            status: true,
        });
        setOpen(true);
    };

    const openEdit = (p: AdminProductRow) => {
        setEditing(p);
        form.setData({
            name: p.name,
            category_id: String(p.category_id || ''),
            short_description: p.short_description || '',
            description: p.description || '',
            image: p.image || '',
            is_featured: !!p.is_featured,
            status: !!p.status,
        });
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/products/${editing.id}`, {
                preserveScroll: true,
                onSuccess: () => setOpen(false),
            });
        } else {
            form.post('/admin/products', {
                onSuccess: () => setOpen(false),
            });
        }
    };

    return (
        <AdminLayout title="Quản lý sản phẩm & Kho">
            <Head title="Admin - Sản phẩm" />
            <div className="space-y-5">
                {/* KPI Strip */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-[#845adf]/12 text-[#845adf]"><Package className="size-5" /></div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Tổng sản phẩm</div>
                            <div className="text-2xl font-bold mt-0.5">{products.total}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600"><CheckCircle2 className="size-5" /></div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Đang mở bán (trang)</div>
                            <div className="text-2xl font-bold text-emerald-600 mt-0.5">{activeCount}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600"><Sparkles className="size-5" /></div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Sản phẩm nổi bật</div>
                            <div className="text-2xl font-bold text-amber-600 mt-0.5">{featuredCount}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600"><Layers className="size-5" /></div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Tổng key sẵn (trang)</div>
                            <div className="text-2xl font-bold text-sky-600 mt-0.5">{totalStock}</div>
                        </div>
                    </Card>
                </div>

                {/* Toolbar */}
                <Card className="p-3.5 flex-row flex-wrap items-center justify-between gap-3">
                    <form
                        onSubmit={(e) => { e.preventDefault(); router.get('/admin/products', { keyword: search }, { preserveState: true }); }}
                        className="flex gap-2 w-full sm:w-96"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input className="pl-9" placeholder="Tìm tên sản phẩm..." value={search} onChange={(e) => setSearch(e.target.value)} />
                        </div>
                        <Button type="submit" variant="outline">Tìm</Button>
                    </form>
                    <div className="flex items-center gap-2">
                        {products.total > 0 && (
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={() => setConfirmDeleteAll(true)}
                            >
                                <Trash2 className="size-4" /> Xóa tất cả ({products.total})
                            </Button>
                        )}
                        <Button onClick={openCreate} className="bg-[#845adf] hover:bg-[#6e42d1] text-white">
                            <Plus className="size-4" /> Thêm sản phẩm
                        </Button>
                    </div>
                </Card>

                {/* Confirm Delete All Dialog */}
                <Dialog open={confirmDeleteAll} onOpenChange={setConfirmDeleteAll}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle className="text-destructive">Xác nhận xóa tất cả sản phẩm?</DialogTitle>
                        </DialogHeader>
                        <p className="text-sm text-muted-foreground">
                            Hành động này sẽ xóa vĩnh viễn <strong>{products.total} sản phẩm</strong> cùng toàn bộ gói và kho key đi kèm. Bạn có chắc chắn muốn tiếp tục?
                        </p>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button variant="outline" onClick={() => setConfirmDeleteAll(false)} disabled={deletingAll}>
                                Hủy
                            </Button>
                            <Button
                                variant="destructive"
                                disabled={deletingAll}
                                onClick={() => {
                                    setDeletingAll(true);
                                    router.delete('/admin/products/destroy-all', {
                                        preserveScroll: true,
                                        onFinish: () => {
                                            setDeletingAll(false);
                                            setConfirmDeleteAll(false);
                                        },
                                    });
                                }}
                            >
                                <Trash2 className="size-4" /> {deletingAll ? 'Đang xóa...' : 'Xóa tất cả'}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Table */}
                <Card className="overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Sản phẩm</TableHead>
                                <TableHead>Danh mục</TableHead>
                                <TableHead>Gói / Kho sẵn</TableHead>
                                <TableHead>Đã bán</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.data.map((p) => {
                                const stock = p.plans.reduce((s, pl) => s + (pl.available_stocks_count || 0), 0);
                                return (
                                    <TableRow key={p.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                {p.image ? (
                                                    <img src={p.image} alt="" className="h-11 w-18 rounded-lg object-cover bg-muted border border-border shrink-0" />
                                                ) : (
                                                    <div className="flex h-11 w-18 items-center justify-center rounded-lg bg-muted text-muted-foreground shrink-0">
                                                        <Package className="size-4" />
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <div className="font-semibold text-[13.5px] line-clamp-1">{p.name}</div>
                                                    {p.is_featured && (
                                                        <Badge variant="warning" className="mt-1 text-[10px]">
                                                            <Sparkles className="size-2.5" /> Nổi bật
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{p.category?.name || 'Chưa phân loại'}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-xs font-semibold">{p.plans.length} gói</div>
                                            <div className={`text-[11px] font-semibold ${stock > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                                                {stock > 0 ? `Còn ${stock} key` : 'Hết kho'}
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-semibold">{p.sold.toLocaleString('vi-VN')}</TableCell>
                                        <TableCell>
                                            <Badge variant={p.status ? 'success' : 'secondary'}>
                                                <span className={`size-1.5 rounded-full ${p.status ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                                {p.status ? 'Đang bán' : 'Đang ẩn'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right space-x-1 whitespace-nowrap">
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={`/admin/products/${p.id}/plans`}><Layers className="size-3.5 text-[#845adf]" /> Gói & Kho</Link>
                                            </Button>
                                            <Button variant="ghost" size="icon" className="size-8" onClick={() => openEdit(p)} title="Sửa">
                                                <Pencil className="size-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="size-8 text-destructive hover:bg-destructive/10" onClick={() => router.delete(`/admin/products/${p.id}`, { preserveScroll: true })} title="Xóa">
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </Card>

                <PaginationLinks pagination={products} />

                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="max-w-xl">
                        <DialogHeader><DialogTitle>{editing ? 'Cập nhật sản phẩm' : 'Tạo sản phẩm mới'}</DialogTitle></DialogHeader>
                        <form onSubmit={submit} className="space-y-3.5">
                            <div className="space-y-1.5"><Label>Tên sản phẩm</Label><Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required /></div>
                            <div className="space-y-1.5">
                                <Label>Danh mục</Label>
                                <SelectNative value={form.data.category_id} onChange={(e) => form.setData('category_id', e.target.value)}>
                                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </SelectNative>
                            </div>
                            <div className="space-y-1.5"><Label>URL ảnh bìa</Label><Input value={form.data.image} onChange={(e) => form.setData('image', e.target.value)} placeholder="https://..." /></div>
                            <div className="space-y-1.5"><Label>Mô tả ngắn</Label><Textarea value={form.data.short_description} onChange={(e) => form.setData('short_description', e.target.value)} /></div>
                            <div className="space-y-1.5"><Label>Mô tả chi tiết (HTML)</Label><Textarea rows={4} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} /></div>
                            <div className="flex gap-5 rounded-lg border border-border bg-muted/40 p-3 text-xs font-medium">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.data.is_featured} onChange={(e) => form.setData('is_featured', e.target.checked)} />
                                    Sản phẩm nổi bật
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.data.status} onChange={(e) => form.setData('status', e.target.checked)} />
                                    Đang mở bán
                                </label>
                            </div>
                            <Button type="submit" className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white" disabled={form.processing}>
                                {editing ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
