import React, { useMemo, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    ArrowUpDown,
    ChevronDown,
    ChevronsDown,
    ChevronsUp,
    Folder,
    FolderTree,
    GripVertical,
    Info,
    Link2Off,
    List,
    Pencil,
    Plus,
    Sparkles,
    Trash2,
} from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, SelectNative } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Category } from '@/types';

function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: () => void }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={onChange}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                checked ? 'bg-[#845adf]' : 'bg-slate-200 dark:bg-slate-700'
            }`}
        >
            <span
                className={`inline-block size-4.5 rounded-full bg-white shadow-sm transition-transform ${
                    checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
                }`}
            />
        </button>
    );
}

export default function AdminCategories({
    categories,
    parents,
}: {
    categories: Category[];
    parents: { id: number; name: string }[];
}) {
    const [tab, setTab] = useState<'all' | 'orphan'>('all');
    const [expanded, setExpanded] = useState<Record<number, boolean>>({});
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Category | null>(null);
    const [dragId, setDragId] = useState<number | null>(null);
    const [overId, setOverId] = useState<number | null>(null);

    const form = useForm<{
        name: string;
        parent_id: string;
        icon: string;
        image: string;
        image_file: File | null;
        sort_order: number;
        status: boolean;
    }>({
        name: '',
        parent_id: '',
        icon: 'Sparkles',
        image: '',
        image_file: null,
        sort_order: 0,
        status: true,
    });
    const [preview, setPreview] = useState<string>('');

    const parentList = useMemo(
        () => categories.filter((c) => !c.parent_id),
        [categories]
    );

    const childrenMap = useMemo(() => {
        const map: Record<number, Category[]> = {};
        categories.forEach((c) => {
            if (c.parent_id) {
                if (!map[c.parent_id]) map[c.parent_id] = [];
                map[c.parent_id].push(c);
            }
        });
        return map;
    }, [categories]);

    const orphanList = useMemo(
        () => parentList.filter((p) => (childrenMap[p.id]?.length ?? 0) === 0),
        [parentList, childrenMap]
    );

    const displayedParents = tab === 'orphan' ? orphanList : parentList;

    const expandAll = () => {
        const next: Record<number, boolean> = {};
        parentList.forEach((p) => {
            next[p.id] = true;
        });
        setExpanded(next);
    };

    const collapseAll = () => setExpanded({});

    const toggleExpand = (id: number) =>
        setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

    const openCreate = (parentId?: number) => {
        setEditing(null);
        setPreview('');
        form.setData({
            name: '',
            parent_id: parentId ? String(parentId) : '',
            icon: 'Sparkles',
            image: '',
            image_file: null,
            sort_order: parentId ? (childrenMap[parentId]?.length ?? 0) : parentList.length,
            status: true,
        });
        setOpen(true);
    };

    const openEdit = (cat: Category) => {
        setEditing(cat);
        setPreview(cat.image || '');
        form.setData({
            name: cat.name,
            parent_id: cat.parent_id ? String(cat.parent_id) : '',
            icon: cat.icon || 'Sparkles',
            image: cat.image || '',
            image_file: null,
            sort_order: cat.sort_order ?? 0,
            status: !!cat.status,
        });
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(`/admin/categories/${editing.id}`, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setOpen(false),
                onFinish: () => form.transform((d) => d),
            });
        } else {
            form.post('/admin/categories', {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setOpen(false),
            });
        }
    };

    const handleDrop = (targetId: number) => {
        if (dragId === null || dragId === targetId) {
            setDragId(null);
            setOverId(null);
            return;
        }
        const ids = displayedParents.map((p) => p.id);
        const from = ids.indexOf(dragId);
        const to = ids.indexOf(targetId);
        if (from === -1 || to === -1) return;

        const next = [...ids];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);

        setDragId(null);
        setOverId(null);

        router.post('/admin/categories/reorder', { ids: next }, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Quản lý chuyên mục">
            <Head title="Admin - Quản lý chuyên mục" />
            <div className="space-y-4">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <FolderTree className="size-5 text-[#845adf]" />
                        <h1 className="text-lg font-bold tracking-tight">Quản lý chuyên mục</h1>
                    </div>
                    <Button
                        onClick={() => openCreate()}
                        className="bg-[#845adf] hover:bg-[#6e42d1] text-white shadow-xs"
                    >
                        <Plus className="size-4" /> Thêm chuyên mục cha
                    </Button>
                </div>

                {/* Main Card Container */}
                <Card className="p-4 sm:p-5 space-y-4">
                    {/* Tabs */}
                    <div className="flex items-center gap-2 border-b border-border pb-3">
                        <button
                            type="button"
                            onClick={() => setTab('all')}
                            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                                tab === 'all'
                                    ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                            }`}
                        >
                            <List className="size-4" /> Tất cả
                            <span className="text-xs text-muted-foreground">({parentList.length})</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('orphan')}
                            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                                tab === 'orphan'
                                    ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                            }`}
                        >
                            <Link2Off className="size-4" /> Mồ côi
                            <span className="text-xs text-muted-foreground">({orphanList.length})</span>
                        </button>
                    </div>

                    {/* Collapse / Expand Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={collapseAll}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/70 bg-sky-50/50 px-3 py-1.5 text-xs font-semibold text-sky-600 hover:bg-sky-100/70 transition-colors cursor-pointer dark:bg-sky-950/30 dark:text-sky-400"
                        >
                            <ChevronsUp className="size-3.5" /> Đóng tất cả
                        </button>
                        <button
                            type="button"
                            onClick={expandAll}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#845adf]/70 bg-[#845adf]/5 px-3 py-1.5 text-xs font-semibold text-[#845adf] hover:bg-[#845adf]/12 transition-colors cursor-pointer"
                        >
                            <ChevronsDown className="size-3.5" /> Mở tất cả
                        </button>
                    </div>

                    {/* Accordion Tree List */}
                    <div className="space-y-2.5">
                        {displayedParents.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
                                Chưa có chuyên mục nào trong mục này.
                            </div>
                        ) : (
                            displayedParents.map((parent) => {
                                const children = childrenMap[parent.id] || [];
                                const isOpen = !!expanded[parent.id];
                                const isOver = overId === parent.id && dragId !== parent.id;

                                return (
                                    <div
                                        key={parent.id}
                                        draggable
                                        onDragStart={() => setDragId(parent.id)}
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setOverId(parent.id);
                                        }}
                                        onDragLeave={() => setOverId(null)}
                                        onDrop={() => handleDrop(parent.id)}
                                        onDragEnd={() => {
                                            setDragId(null);
                                            setOverId(null);
                                        }}
                                        className={`overflow-hidden rounded-xl border bg-white dark:bg-slate-900/50 transition-all ${
                                            isOver
                                                ? 'border-[#845adf] ring-2 ring-[#845adf]/25'
                                                : 'border-slate-200/90 dark:border-slate-800 hover:border-slate-300'
                                        }`}
                                    >
                                        {/* Parent Row */}
                                        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                                <GripVertical
                                                    className="size-4 text-slate-400 cursor-grab active:cursor-grabbing shrink-0"
                                                />
                                                <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#845adf]/12 to-sky-500/12 text-[#845adf] p-1">
                                                    {parent.image ? (
                                                        <img src={parent.image} alt={parent.name} className="size-full rounded-lg object-contain" />
                                                    ) : (
                                                        <Sparkles className="size-4" />
                                                    )}
                                                </div>
                                                <span className="font-bold text-[14.5px] text-slate-900 dark:text-white truncate">
                                                    {parent.name}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                                {/* Children count pill (purple) */}
                                                <span
                                                    title="Số chuyên mục con"
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#845adf] px-3 py-1 text-xs font-bold text-white tabular-nums"
                                                >
                                                    <Folder className="size-3.5" /> {children.length}
                                                </span>

                                                {/* Products count pill (sky blue) */}
                                                <span
                                                    title="Số sản phẩm"
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-sky-400 px-3 py-1 text-xs font-bold text-white tabular-nums"
                                                >
                                                    <ArrowUpDown className="size-3.5" /> {parent.products_count ?? 0}
                                                </span>

                                                {/* Status toggle */}
                                                <ToggleSwitch
                                                    checked={!!parent.status}
                                                    onChange={() =>
                                                        router.post(`/admin/categories/${parent.id}/toggle`, {}, { preserveScroll: true })
                                                    }
                                                />

                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-slate-500 hover:text-[#845adf]"
                                                    title="Chỉnh sửa"
                                                    onClick={() => openEdit(parent)}
                                                >
                                                    <Pencil className="size-3.5" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-slate-400 hover:text-destructive"
                                                    title="Xóa"
                                                    onClick={() =>
                                                        router.delete(`/admin/categories/${parent.id}`, { preserveScroll: true })
                                                    }
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>

                                                <button
                                                    type="button"
                                                    onClick={() => toggleExpand(parent.id)}
                                                    className="flex size-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-transform"
                                                    aria-label="Mở rộng"
                                                >
                                                    <ChevronDown className={`size-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Expanded Children */}
                                        {isOpen && (
                                            <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/80 px-4 py-3 space-y-2">
                                                {children.length === 0 ? (
                                                    <div className="text-xs text-muted-foreground pl-7">
                                                        Chưa có chuyên mục con nào.
                                                    </div>
                                                ) : (
                                                    children.map((ch) => (
                                                        <div
                                                            key={ch.id}
                                                            className="ml-6 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/60 px-3.5 py-2.5"
                                                        >
                                                            <div className="flex items-center gap-2.5 min-w-0">
                                                                {ch.image ? (
                                                                    <img src={ch.image} alt={ch.name} className="size-6 shrink-0 rounded-md object-contain" />
                                                                ) : (
                                                                    <span className="size-1.5 rounded-full bg-[#845adf]/70 shrink-0" />
                                                                )}
                                                                <span className="text-[13.5px] font-semibold truncate">{ch.name}</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-400/90 px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                                                                    {ch.products_count ?? 0} SP
                                                                </span>
                                                                <ToggleSwitch
                                                                    checked={!!ch.status}
                                                                    onChange={() =>
                                                                        router.post(`/admin/categories/${ch.id}/toggle`, {}, { preserveScroll: true })
                                                                    }
                                                                />
                                                                <Button variant="ghost" size="icon" className="size-7" onClick={() => openEdit(ch)}>
                                                                    <Pencil className="size-3.5" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="size-7 text-destructive"
                                                                    onClick={() =>
                                                                        router.delete(`/admin/categories/${ch.id}`, { preserveScroll: true })
                                                                    }
                                                                >
                                                                    <Trash2 className="size-3.5" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ))
                                                )}

                                                <div className="ml-6 pt-1">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => openCreate(parent.id)}
                                                        className="text-xs border-dashed"
                                                    >
                                                        <Plus className="size-3.5" /> Thêm chuyên mục con
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Bottom Info Tip */}
                    <div className="flex items-center gap-2 rounded-xl border border-sky-200/80 bg-sky-50/70 px-4 py-3 text-xs text-sky-700 dark:border-sky-900 dark:bg-sky-950/30 dark:text-sky-300">
                        <Info className="size-4 shrink-0" />
                        <span>
                            Bạn có thể kéo thả các chuyên mục cha để sắp xếp thứ tự. Nhấp vào biểu tượng{' '}
                            <GripVertical className="inline size-3.5 align-text-bottom" /> và kéo thả để thay đổi vị trí.
                        </span>
                    </div>
                </Card>

                {/* Create / Edit Modal */}
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>
                                {editing ? `Cập nhật: ${editing.name}` : form.data.parent_id ? 'Thêm chuyên mục con' : 'Thêm chuyên mục cha'}
                            </DialogTitle>
                        </DialogHeader>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label>Tên chuyên mục</Label>
                                <Input
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    placeholder="VD: Tài khoản AI, Tiện ích..."
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Chuyên mục cha</Label>
                                <SelectNative
                                    value={form.data.parent_id}
                                    onChange={(e) => form.setData('parent_id', e.target.value)}
                                >
                                    <option value="">-- Là chuyên mục cha --</option>
                                    {parents
                                        .filter((p) => p.id !== editing?.id)
                                        .map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.name}
                                            </option>
                                        ))}
                                </SelectNative>
                            </div>
                            <div className="space-y-2">
                                <Label>Ảnh / Icon chuyên mục</Label>
                                <div className="flex items-center gap-3">
                                    <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-muted/40 p-1">
                                        {preview || form.data.image ? (
                                            <img
                                                src={preview || form.data.image}
                                                alt="Preview"
                                                className="size-full rounded-lg object-contain"
                                            />
                                        ) : (
                                            <Sparkles className="size-5 text-muted-foreground" />
                                        )}
                                    </div>
                                    <div className="flex-1 space-y-1.5">
                                        <Input
                                            type="file"
                                            accept="image/*"
                                            className="text-xs cursor-pointer"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0] || null;
                                                form.setData('image_file', file);
                                                if (file) {
                                                    setPreview(URL.createObjectURL(file));
                                                }
                                            }}
                                        />
                                        <Input
                                            placeholder="Hoặc dán URL ảnh (https://...)"
                                            value={form.data.image}
                                            onChange={(e) => {
                                                form.setData('image', e.target.value);
                                                if (!form.data.image_file) setPreview(e.target.value);
                                            }}
                                            className="text-xs"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label>Icon (Lucide)</Label>
                                    <Input
                                        value={form.data.icon}
                                        onChange={(e) => form.setData('icon', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Thứ tự</Label>
                                    <Input
                                        type="number"
                                        value={form.data.sort_order}
                                        onChange={(e) => form.setData('sort_order', Number(e.target.value))}
                                    />
                                </div>
                            </div>
                            <Button
                                type="submit"
                                className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white"
                                disabled={form.processing}
                            >
                                {editing ? 'Lưu thay đổi' : 'Tạo chuyên mục'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
