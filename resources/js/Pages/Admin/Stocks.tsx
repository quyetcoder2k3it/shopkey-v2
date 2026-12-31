import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Database,
    PackageCheck,
    Pencil,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, SelectNative, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/format';
import type { Pagination } from '@/types';

interface StockRow {
    id: number;
    plan_id: number;
    stock_value: string;
    status: string;
    created_at: string;
    plan?: { id: number; name: string; product?: { id: number; name: string } };
}

export default function AdminStocks({
    stocks,
    plans,
    filters,
    stats,
}: {
    stocks: Pagination<StockRow>;
    plans: { id: number; name: string; product?: { id: number; name: string } }[];
    filters: { keyword: string; plan_id: string; status: string };
    stats: { total: number; available: number; sold: number };
}) {
    const [keyword, setKeyword] = useState(filters.keyword || '');
    const [open, setOpen] = useState(false);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [editStock, setEditStock] = useState<StockRow | null>(null);
    const [bulkStatusOpen, setBulkStatusOpen] = useState(false);
    const [bulkPlanOpen, setBulkPlanOpen] = useState(false);
    const [bulkStatus, setBulkStatus] = useState<'available' | 'sold'>('available');
    const [bulkPlanId, setBulkPlanId] = useState('');

    const editForm = useForm({ stock_value: '', status: 'available' });

    const allChecked = stocks.data.length > 0 && selectedIds.length === stocks.data.length;
    const toggleAll = () => setSelectedIds(allChecked ? [] : stocks.data.map((s) => s.id));
    const toggleOne = (id: number) =>
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

    const form = useForm({
        plan_id: filters.plan_id || (plans[0] ? String(plans[0].id) : ''),
        lines: '',
    });

    const applyFilter = (patch: Partial<typeof filters>) => {
        router.get('/admin/stocks', { ...filters, keyword, ...patch }, { preserveState: true, replace: true });
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/stocks', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset('lines');
                setOpen(false);
            },
        });
    };

    return (
        <AdminLayout title="Kho hàng">
            <Head title="Admin - Kho hàng" />
            <div className="space-y-5">
                {/* KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-[#845adf]/12 text-[#845adf]">
                            <Database className="size-5" />
                        </div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Tổng kho hàng</div>
                            <div className="text-2xl font-bold mt-0.5">{stats.total}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600">
                            <CheckCircle2 className="size-5" />
                        </div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Chưa bán (sẵn sàng)</div>
                            <div className="text-2xl font-bold text-emerald-600 mt-0.5">{stats.available}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600">
                            <PackageCheck className="size-5" />
                        </div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Đã bán</div>
                            <div className="text-2xl font-bold text-sky-600 mt-0.5">{stats.sold}</div>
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
                        <div className="relative w-60">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input
                                className="pl-9"
                                placeholder="Tìm key / tài khoản..."
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                            />
                        </div>
                        <SelectNative
                            value={filters.plan_id}
                            onChange={(e) => applyFilter({ plan_id: e.target.value })}
                            className="w-60"
                        >
                            <option value="">Tất cả gói sản phẩm</option>
                            {plans.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.product ? `${p.product.name} — ` : ''}{p.name}
                                </option>
                            ))}
                        </SelectNative>
                        <SelectNative
                            value={filters.status}
                            onChange={(e) => applyFilter({ status: e.target.value })}
                            className="w-36"
                        >
                            <option value="">Tất cả TT</option>
                            <option value="available">Chưa bán</option>
                            <option value="sold">Đã bán</option>
                        </SelectNative>
                        <Button type="submit" variant="outline">Lọc</Button>
                    </form>

                    <div className="flex items-center gap-2">
                        {stats.available > 0 && (
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => {
                                    if (confirm('Xóa toàn bộ tồn kho chưa bán theo bộ lọc hiện tại?')) {
                                        router.delete(`/admin/stocks/clear-available${filters.plan_id ? `?plan_id=${filters.plan_id}` : ''}`, {
                                            preserveScroll: true,
                                        });
                                    }
                                }}
                            >
                                <Trash2 className="size-4" /> Xóa chưa bán
                            </Button>
                        )}
                        <Button onClick={() => setOpen(true)} className="bg-[#845adf] hover:bg-[#6e42d1] text-white">
                            <Plus className="size-4" /> Nhập kho nhanh
                        </Button>
                    </div>
                </Card>

                {/* Bulk Actions Toolbar */}
                {selectedIds.length > 0 && (
                    <Card className="p-3 border-[#845adf]/30 bg-[#845adf]/5 flex-row flex-wrap items-center justify-between gap-3">
                        <div className="text-sm font-semibold text-[#845adf]">
                            Đã chọn {selectedIds.length} mục kho hàng
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Button size="sm" variant="outline" onClick={() => setBulkStatusOpen(true)}>
                                Đổi trạng thái
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                    setBulkPlanId(plans[0] ? String(plans[0].id) : '');
                                    setBulkPlanOpen(true);
                                }}
                            >
                                Chuyển gói SP
                            </Button>
                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                    if (confirm(`Xóa ${selectedIds.length} mục kho hàng đã chọn?`)) {
                                        router.post('/admin/stocks/bulk-delete', { ids: selectedIds }, {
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
                                <TableHead>ID</TableHead>
                                <TableHead>Gói / Sản phẩm</TableHead>
                                <TableHead>Nội dung tài khoản / Key</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead>Ngày nhập</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {stocks.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                                        Kho hàng hiện đang trống.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                stocks.data.map((s) => (
                                    <TableRow key={s.id}>
                                        <TableCell>
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(s.id)}
                                                onChange={() => toggleOne(s.id)}
                                                className="cursor-pointer"
                                            />
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">#{s.id}</TableCell>
                                        <TableCell className="max-w-[220px]">
                                            <div className="text-xs font-semibold truncate">{s.plan?.name || '—'}</div>
                                            <div className="text-[11px] text-muted-foreground truncate">{s.plan?.product?.name || ''}</div>
                                        </TableCell>
                                        <TableCell className="font-mono text-xs max-w-md truncate">{s.stock_value}</TableCell>
                                        <TableCell>
                                            <Badge variant={s.status === 'available' ? 'success' : 'secondary'}>
                                                {s.status === 'available' ? 'Sẵn sàng' : 'Đã bán'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{formatDate(s.created_at)}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex items-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8"
                                                    onClick={() => {
                                                        setEditStock(s);
                                                        editForm.setData({ stock_value: s.stock_value, status: s.status });
                                                    }}
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-destructive"
                                                    onClick={() => router.delete(`/admin/stocks/${s.id}`, { preserveScroll: true })}
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </Card>

                <PaginationLinks pagination={stocks} />

                {/* Edit Single Stock Modal */}
                <Dialog open={!!editStock} onOpenChange={(v) => !v && setEditStock(null)}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Sửa kho hàng #{editStock?.id}</DialogTitle>
                        </DialogHeader>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                if (!editStock) return;
                                editForm.put(`/admin/stocks/${editStock.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => setEditStock(null),
                                });
                            }}
                            className="space-y-4"
                        >
                            <div className="space-y-1.5">
                                <Label>Nội dung tài khoản / Key</Label>
                                <Textarea
                                    rows={4}
                                    className="font-mono text-xs"
                                    value={editForm.data.stock_value}
                                    onChange={(e) => editForm.setData('stock_value', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Trạng thái</Label>
                                <SelectNative
                                    value={editForm.data.status}
                                    onChange={(e) => editForm.setData('status', e.target.value)}
                                >
                                    <option value="available">Sẵn sàng (chưa bán)</option>
                                    <option value="sold">Đã bán</option>
                                </SelectNative>
                            </div>
                            <Button type="submit" className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white" disabled={editForm.processing}>
                                Lưu thay đổi
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Bulk Status Modal */}
                <Dialog open={bulkStatusOpen} onOpenChange={setBulkStatusOpen}>
                    <DialogContent className="max-w-sm">
                        <DialogHeader>
                            <DialogTitle>Đổi trạng thái {selectedIds.length} mục kho</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <SelectNative value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value as 'available' | 'sold')}>
                                <option value="available">Sẵn sàng (chưa bán)</option>
                                <option value="sold">Đã bán</option>
                            </SelectNative>
                            <Button
                                className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white"
                                onClick={() =>
                                    router.post('/admin/stocks/bulk-status', { ids: selectedIds, status: bulkStatus }, {
                                        preserveScroll: true,
                                        onSuccess: () => {
                                            setBulkStatusOpen(false);
                                            setSelectedIds([]);
                                        },
                                    })
                                }
                            >
                                Cập nhật
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Bulk Move Plan Modal */}
                <Dialog open={bulkPlanOpen} onOpenChange={setBulkPlanOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Chuyển {selectedIds.length} mục kho sang gói khác</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <SelectNative value={bulkPlanId} onChange={(e) => setBulkPlanId(e.target.value)}>
                                {plans.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.product ? `${p.product.name} — ` : ''}{p.name}
                                    </option>
                                ))}
                            </SelectNative>
                            <Button
                                className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white"
                                onClick={() =>
                                    router.post('/admin/stocks/bulk-plan', { ids: selectedIds, plan_id: bulkPlanId }, {
                                        preserveScroll: true,
                                        onSuccess: () => {
                                            setBulkPlanOpen(false);
                                            setSelectedIds([]);
                                        },
                                    })
                                }
                            >
                                Chuyển ngay
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Bulk Import Modal */}
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle>Nhập kho hàng loạt</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label>Chọn gói sản phẩm</Label>
                                <SelectNative
                                    value={form.data.plan_id}
                                    onChange={(e) => form.setData('plan_id', e.target.value)}
                                    required
                                >
                                    <option value="">-- Chọn gói --</option>
                                    {plans.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.product ? `${p.product.name} — ` : ''}{p.name}
                                        </option>
                                    ))}
                                </SelectNative>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Danh sách key / tài khoản (mỗi dòng 1 mục)</Label>
                                <Textarea
                                    rows={8}
                                    className="font-mono text-xs"
                                    placeholder={'user1|pass1\nuser2|pass2\nXXXXX-XXXXX-XXXXX'}
                                    value={form.data.lines}
                                    onChange={(e) => form.setData('lines', e.target.value)}
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white" disabled={form.processing}>
                                Nhập vào kho
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
