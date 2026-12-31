import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Database,
    Layers,
    Pencil,
    Plug,
    Plus,
    Search,
    Trash2,
    Zap,
} from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, SelectNative } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '@/lib/format';
import type { Pagination } from '@/types';

interface PlanRow {
    id: number;
    product_id: number;
    supplier_id?: number | null;
    api_stock: number;
    name: string;
    duration_type: string;
    duration_value: number;
    duration_label: string;
    cost_price: number;
    price: number;
    sale_price: number;
    is_instant: boolean;
    status: boolean;
    available_stocks_count: number;
    stocks_count: number;
    product?: { id: number; name: string; image?: string | null };
    supplier?: { id: number; name: string };
}

export default function AdminPlans({
    plans,
    products,
    filters,
    stats,
}: {
    plans: Pagination<PlanRow>;
    products: { id: number; name: string }[];
    filters: { keyword: string; product_id: string; status: string };
    stats: { total: number; active: number; instant: number; api_linked: number };
}) {
    const [keyword, setKeyword] = useState(filters.keyword || '');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<PlanRow | null>(null);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkOpen, setBulkOpen] = useState(false);
    const bulkForm = useForm({ product_id: '', status: '', is_instant: '' });

    const allChecked = plans.data.length > 0 && selectedIds.length === plans.data.length;
    const toggleAll = () => setSelectedIds(allChecked ? [] : plans.data.map((p) => p.id));
    const toggleOne = (id: number) =>
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

    const form = useForm({
        product_id: '',
        name: '',
        duration_type: 'lifetime',
        duration_value: 1,
        cost_price: 0,
        price: 0,
        sale_price: 0,
        is_instant: true,
        status: true,
    });

    const applyFilter = (patch: Partial<typeof filters>) => {
        router.get('/admin/plans', { ...filters, keyword, ...patch }, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditing(null);
        form.setData({
            product_id: products[0] ? String(products[0].id) : '',
            name: '',
            duration_type: 'lifetime',
            duration_value: 1,
            cost_price: 0,
            price: 0,
            sale_price: 0,
            is_instant: true,
            status: true,
        });
        setOpen(true);
    };

    const openEdit = (p: PlanRow) => {
        setEditing(p);
        form.setData({
            product_id: String(p.product_id),
            name: p.name,
            duration_type: p.duration_type || 'lifetime',
            duration_value: p.duration_value || 1,
            cost_price: p.cost_price || 0,
            price: p.price || 0,
            sale_price: p.sale_price || 0,
            is_instant: !!p.is_instant,
            status: !!p.status,
        });
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/plans/${editing.id}`, { preserveScroll: true, onSuccess: () => setOpen(false) });
        } else {
            form.post('/admin/plans', { preserveScroll: true, onSuccess: () => setOpen(false) });
        }
    };

    return (
        <AdminLayout title="Gói sản phẩm">
            <Head title="Admin - Gói sản phẩm" />
            <div className="space-y-5">
                {/* KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-[#845adf]/12 text-[#845adf]">
                            <Layers className="size-5" />
                        </div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Tổng gói SP</div>
                            <div className="text-2xl font-bold mt-0.5">{stats.total}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600">
                            <CheckCircle2 className="size-5" />
                        </div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Đang mở bán</div>
                            <div className="text-2xl font-bold text-emerald-600 mt-0.5">{stats.active}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600">
                            <Zap className="size-5" />
                        </div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Giao tự động</div>
                            <div className="text-2xl font-bold text-amber-600 mt-0.5">{stats.instant}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600">
                            <Plug className="size-5" />
                        </div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Đấu nối API</div>
                            <div className="text-2xl font-bold text-sky-600 mt-0.5">{stats.api_linked}</div>
                        </div>
                    </Card>
                </div>

                {/* Toolbar */}
                <Card className="p-3.5 flex-row flex-wrap items-center justify-between gap-3">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilter({ keyword });
                        }}
                        className="flex flex-wrap items-center gap-2"
                    >
                        <div className="relative w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input
                                className="pl-9"
                                placeholder="Tìm tên gói hoặc SP..."
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                            />
                        </div>
                        <SelectNative
                            value={filters.product_id}
                            onChange={(e) => applyFilter({ product_id: e.target.value })}
                            className="w-52"
                        >
                            <option value="">Tất cả sản phẩm</option>
                            {products.map((p) => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </SelectNative>
                        <SelectNative
                            value={filters.status}
                            onChange={(e) => applyFilter({ status: e.target.value })}
                            className="w-36"
                        >
                            <option value="">Tất cả TT</option>
                            <option value="1">Đang bật</option>
                            <option value="0">Đang tắt</option>
                        </SelectNative>
                        <Button type="submit" variant="outline">Lọc</Button>
                    </form>

                    <Button onClick={openCreate} className="bg-[#845adf] hover:bg-[#6e42d1] text-white">
                        <Plus className="size-4" /> Thêm gói mới
                    </Button>
                </Card>

                {/* Bulk Actions Toolbar */}
                {selectedIds.length > 0 && (
                    <Card className="p-3 border-[#845adf]/30 bg-[#845adf]/5 flex-row flex-wrap items-center justify-between gap-3">
                        <div className="text-sm font-semibold text-[#845adf]">
                            Đã chọn {selectedIds.length} gói sản phẩm
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                    bulkForm.setData({ product_id: '', status: '', is_instant: '' });
                                    setBulkOpen(true);
                                }}
                            >
                                <Pencil className="size-3.5" /> Cập nhật nhanh
                            </Button>
                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                    if (confirm(`Xóa ${selectedIds.length} gói sản phẩm đã chọn?`)) {
                                        router.post('/admin/plans/bulk-delete', { ids: selectedIds }, {
                                            preserveScroll: true,
                                            onSuccess: () => setSelectedIds([]),
                                        });
                                    }
                                }}
                            >
                                <Trash2 className="size-3.5" /> Xóa đã chọn
                            </Button>
                        </div>
                    </Card>
                )}

                {/* Table */}
                <Card className="overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-10">
                                    <input type="checkbox" checked={allChecked} onChange={toggleAll} className="cursor-pointer" />
                                </TableHead>
                                <TableHead>Gói / Sản phẩm</TableHead>
                                <TableHead>Thời hạn</TableHead>
                                <TableHead>Giá vốn / Bán</TableHead>
                                <TableHead>Tồn kho</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {plans.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                                        Chưa có gói sản phẩm nào.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                plans.data.map((p) => {
                                    const stock = p.supplier_id ? p.api_stock : p.available_stocks_count;
                                    return (
                                        <TableRow key={p.id}>
                                            <TableCell>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.includes(p.id)}
                                                    onChange={() => toggleOne(p.id)}
                                                    className="cursor-pointer"
                                                />
                                            </TableCell>
                                            <TableCell className="max-w-xs">
                                                <div className="font-semibold truncate">{p.name}</div>
                                                <div className="text-xs text-muted-foreground truncate flex items-center gap-1.5 mt-0.5">
                                                    <span>{p.product?.name || '—'}</span>
                                                    {p.supplier && (
                                                        <Badge variant="secondary" className="text-[10px] py-0 px-1.5">
                                                            API: {p.supplier.name}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-xs">{p.duration_label}</TableCell>
                                            <TableCell className="tabular-nums">
                                                <div className="text-xs text-muted-foreground">{formatCurrency(p.cost_price)}</div>
                                                <div className="text-sm font-bold text-[#845adf]">{formatCurrency(p.price)}</div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={stock > 0 ? 'success' : 'secondary'}>
                                                    {p.is_instant ? `${stock}` : 'Order'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(`/admin/plans/${p.id}/toggle`, {}, { preserveScroll: true })}
                                                    className="cursor-pointer"
                                                >
                                                    <Badge variant={p.status ? 'success' : 'secondary'}>
                                                        {p.status ? 'Mở bán' : 'Đang ẩn'}
                                                    </Badge>
                                                </button>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <Button variant="ghost" size="icon" className="size-8" title="Kho hàng" asChild>
                                                        <Link href={`/admin/stocks?plan_id=${p.id}`}>
                                                            <Database className="size-4 text-sky-600" />
                                                        </Link>
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="size-8" title="Sửa" onClick={() => openEdit(p)}>
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 text-destructive"
                                                        title="Xóa"
                                                        onClick={() => router.delete(`/admin/plans/${p.id}`, { preserveScroll: true })}
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </Card>

                <PaginationLinks pagination={plans} />

                {/* Bulk Quick Update Modal */}
                <Dialog open={bulkOpen} onOpenChange={setBulkOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Cập nhật nhanh {selectedIds.length} gói đã chọn</DialogTitle>
                        </DialogHeader>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                router.post(
                                    '/admin/plans/bulk-update',
                                    { ids: selectedIds, ...bulkForm.data },
                                    {
                                        preserveScroll: true,
                                        onSuccess: () => {
                                            setBulkOpen(false);
                                            setSelectedIds([]);
                                        },
                                    }
                                );
                            }}
                            className="space-y-4"
                        >
                            <div className="space-y-1.5">
                                <Label>Chuyển sang sản phẩm (bỏ trống nếu giữ nguyên)</Label>
                                <SelectNative
                                    value={bulkForm.data.product_id}
                                    onChange={(e) => bulkForm.setData('product_id', e.target.value)}
                                >
                                    <option value="">-- Giữ nguyên --</option>
                                    {products.map((p) => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </SelectNative>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label>Trạng thái</Label>
                                    <SelectNative
                                        value={bulkForm.data.status}
                                        onChange={(e) => bulkForm.setData('status', e.target.value)}
                                    >
                                        <option value="">-- Giữ nguyên --</option>
                                        <option value="1">Mở bán</option>
                                        <option value="0">Đang ẩn</option>
                                    </SelectNative>
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Hình thức giao</Label>
                                    <SelectNative
                                        value={bulkForm.data.is_instant}
                                        onChange={(e) => bulkForm.setData('is_instant', e.target.value)}
                                    >
                                        <option value="">-- Giữ nguyên --</option>
                                        <option value="1">Giao tự động</option>
                                        <option value="0">Order thủ công</option>
                                    </SelectNative>
                                </div>
                            </div>
                            <Button type="submit" className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white">
                                Áp dụng cho {selectedIds.length} gói
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Create/Edit Modal */}
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{editing ? `Sửa gói: ${editing.name}` : 'Thêm gói sản phẩm mới'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label>Sản phẩm</Label>
                                <SelectNative
                                    value={form.data.product_id}
                                    onChange={(e) => form.setData('product_id', e.target.value)}
                                    required
                                >
                                    <option value="">-- Chọn sản phẩm --</option>
                                    {products.map((p) => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </SelectNative>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Tên gói</Label>
                                <Input
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    placeholder="VD: Gói 1 Tháng, Vĩnh Viễn..."
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label>Loại thời hạn</Label>
                                    <SelectNative
                                        value={form.data.duration_type}
                                        onChange={(e) => form.setData('duration_type', e.target.value)}
                                    >
                                        <option value="lifetime">Vĩnh viễn</option>
                                        <option value="day">Ngày</option>
                                        <option value="month">Tháng</option>
                                        <option value="year">Năm</option>
                                    </SelectNative>
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Số lượng thời hạn</Label>
                                    <Input
                                        type="number"
                                        min={1}
                                        value={form.data.duration_value}
                                        onChange={(e) => form.setData('duration_value', Number(e.target.value))}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div className="space-y-1.5">
                                    <Label>Giá vốn</Label>
                                    <Input type="number" min={0} value={form.data.cost_price} onChange={(e) => form.setData('cost_price', Number(e.target.value))} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Giá bán</Label>
                                    <Input type="number" min={0} value={form.data.price} onChange={(e) => form.setData('price', Number(e.target.value))} required />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Giá KM</Label>
                                    <Input type="number" min={0} value={form.data.sale_price} onChange={(e) => form.setData('sale_price', Number(e.target.value))} />
                                </div>
                            </div>
                            <div className="flex gap-5 text-xs font-medium">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.data.is_instant} onChange={(e) => form.setData('is_instant', e.target.checked)} />
                                    Giao tự động ngay
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.data.status} onChange={(e) => form.setData('status', e.target.checked)} />
                                    Mở bán
                                </label>
                            </div>
                            <Button type="submit" className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white" disabled={form.processing}>
                                {editing ? 'Lưu thay đổi' : 'Tạo gói'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
