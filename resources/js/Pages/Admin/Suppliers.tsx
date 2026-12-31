import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Copy,
    ExternalLink,
    KeyRound,
    Package,
    Pencil,
    Plug,
    Plus,
    Power,
    RefreshCw,
    Search,
    Trash2,
    Wallet,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, SelectNative } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatCurrency, formatDate } from '@/lib/format';

interface SupplierRow {
    id: number;
    name: string;
    type: string;
    domain: string;
    masked_api_key: string;
    username?: string | null;
    coupon?: string | null;
    balance: number;
    markup_percent: number;
    rate: number;
    round_money: boolean;
    sync_category: boolean;
    sync_image: boolean;
    update_name: boolean;
    update_price: boolean;
    auto_show: boolean;
    status: boolean;
    products_count: number;
    plans_count: number;
    last_synced_at?: string | null;
    last_sync_message?: string | null;
}

const typeColors: Record<string, string> = {
    SHOPKEY_V2: 'bg-indigo-600/12 text-indigo-700 border-indigo-500/30 dark:text-indigo-400',
    SHOPKEY: 'bg-[#845adf]/12 text-[#845adf] border-[#845adf]/25',
    SHOPCLONE7: 'bg-sky-500/12 text-sky-700 border-sky-500/25 dark:text-sky-400',
    SHOPCLONE6: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:text-emerald-400',
    CUSTOM: 'bg-amber-500/12 text-amber-700 border-amber-500/25 dark:text-amber-400',
};

const typeLabels: Record<string, string> = {
    SHOPKEY_V2: 'ShopKey V2',
    SHOPKEY: 'SHOPKEY',
    SHOPCLONE7: 'SHOPCLONE7',
    SHOPCLONE6: 'SHOPCLONE6',
    CUSTOM: 'CUSTOM',
};

const getFaviconUrl = (domain: string): string | null => {
    try {
        const raw = domain.startsWith('http://') || domain.startsWith('https://') ? domain : `https://${domain}`;
        const host = new URL(raw).hostname;
        return host ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64` : null;
    } catch {
        return null;
    }
};

function SupplierIcon({ domain, type }: { domain: string; type: string }) {
    const [failed, setFailed] = useState(false);
    const favicon = getFaviconUrl(domain);
    const fallback = type === 'SHOPKEY_V2' ? 'V2' : type.slice(0, 2);

    if (!favicon || failed) {
        return (
            <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl border text-xs font-extrabold ${typeColors[type] || typeColors.CUSTOM}`}>
                {fallback}
            </div>
        );
    }

    return (
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-white p-1.5 shadow-xs">
            <img
                src={favicon}
                alt={domain}
                className="size-7 rounded-md object-contain"
                loading="lazy"
                onError={() => setFailed(true)}
            />
        </div>
    );
}

export default function AdminSuppliers({
    suppliers,
    stats,
}: {
    suppliers: SupplierRow[];
    stats: { total: number; active: number; total_balance: number; synced_products: number };
}) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<SupplierRow | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('ALL');

    const form = useForm({
        name: '',
        type: 'SHOPKEY_V2',
        domain: '',
        api_key: '',
        username: '',
        password: '',
        coupon: '',
        markup_percent: 10,
        rate: 1,
        round_money: true,
        sync_category: true,
        sync_image: true,
        update_name: false,
        update_price: true,
        auto_show: true,
        status: true,
    });

    const filtered = suppliers.filter((s) => {
        const matchType = filterType === 'ALL' || s.type === filterType;
        const q = search.trim().toLowerCase();
        const matchSearch = !q || s.name.toLowerCase().includes(q) || s.domain.toLowerCase().includes(q);
        return matchType && matchSearch;
    });

    const openCreate = () => {
        setEditing(null);
        form.setData({
            name: '',
            type: 'SHOPKEY_V2',
            domain: '',
            api_key: '',
            username: '',
            password: '',
            coupon: '',
            markup_percent: 10,
            rate: 1,
            round_money: true,
            sync_category: true,
            sync_image: true,
            update_name: false,
            update_price: true,
            auto_show: true,
            status: true,
        });
        setOpen(true);
    };

    const openEdit = (s: SupplierRow) => {
        setEditing(s);
        form.setData({
            name: s.name,
            type: s.type,
            domain: s.domain,
            api_key: '',
            username: s.username || '',
            password: '',
            coupon: s.coupon || '',
            markup_percent: s.markup_percent,
            rate: s.rate,
            round_money: !!s.round_money,
            sync_category: !!s.sync_category,
            sync_image: !!s.sync_image,
            update_name: !!s.update_name,
            update_price: !!s.update_price,
            auto_show: !!s.auto_show,
            status: !!s.status,
        });
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/suppliers/${editing.id}`, { preserveScroll: true, onSuccess: () => setOpen(false) });
        } else {
            form.post('/admin/suppliers', { onSuccess: () => setOpen(false) });
        }
    };

    const handleSync = (id: number) => {
        setBusyId(id);
        router.post(`/admin/suppliers/${id}/sync`, {}, { preserveScroll: true, onFinish: () => setBusyId(null) });
    };

    const handleBalance = (id: number) => {
        setBusyId(id);
        router.post(`/admin/suppliers/${id}/check-balance`, {}, { preserveScroll: true, onFinish: () => setBusyId(null) });
    };

    return (
        <AdminLayout title="Đấu nối API nguồn (Suppliers)">
            <Head title="Admin - Kết nối API nguồn" />
            <div className="space-y-5">
                {/* 1. Clean KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#845adf]/12 text-[#845adf]">
                            <Plug className="size-5" />
                        </div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Tổng kết nối API</div>
                            <div className="text-2xl font-bold leading-tight mt-0.5">{stats.total}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600">
                            <CheckCircle2 className="size-5" />
                        </div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Đang hoạt động</div>
                            <div className="text-2xl font-bold text-emerald-600 leading-tight mt-0.5">{stats.active}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600">
                            <Package className="size-5" />
                        </div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Sản phẩm đồng bộ</div>
                            <div className="text-2xl font-bold leading-tight mt-0.5">{stats.synced_products}</div>
                        </div>
                    </Card>
                    <Card className="p-4 flex-row items-center gap-3.5">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-600">
                            <Wallet className="size-5" />
                        </div>
                        <div>
                            <div className="text-xs font-medium text-muted-foreground">Tổng số dư API</div>
                            <div className="text-xl font-bold text-[#845adf] leading-tight mt-0.5">{formatCurrency(stats.total_balance)}</div>
                        </div>
                    </Card>
                </div>

                {/* 2. Site-to-Site Provider Info */}
                <Card className="p-3.5 border-[#845adf]/25 bg-[#845adf]/5 flex-row flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                        <div className="text-xs font-bold text-[#845adf] flex items-center gap-1.5">
                            <KeyRound className="size-3.5" /> Hỗ trợ đấu nối chéo giữa các website dùng mã nguồn này & SHOPKEY gốc
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Bên mua tạo <strong>API Key + API Secret</strong> tại mục <code>/api-keys</code> rồi chọn loại <strong>ShopKey V2</strong> để đấu nối trực tiếp giữa các website.
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="shrink-0 bg-background"
                        onClick={() => {
                            navigator.clipboard.writeText(window.location.origin);
                            toast.success('Đã sao chép domain kết nối: ' + window.location.origin);
                        }}
                    >
                        <Copy className="size-3.5" /> Copy Domain API
                    </Button>
                </Card>

                {/* 3. Filter Toolbar */}
                <Card className="p-3.5 flex-row flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                            <Input
                                placeholder="Tìm tên hoặc domain API..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <div className="flex flex-wrap gap-1">
                            {['ALL', 'SHOPKEY_V2', 'SHOPKEY', 'SHOPCLONE7', 'SHOPCLONE6', 'CUSTOM'].map((t) => (
                                <button
                                    key={t}
                                    type="button"
                                    onClick={() => setFilterType(t)}
                                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                        filterType === t
                                            ? 'bg-[#845adf] text-white'
                                            : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
                                    }`}
                                >
                                    {t === 'ALL' ? 'Tất cả' : typeLabels[t] || t}
                                </button>
                            ))}
                        </div>
                    </div>

                    <Button onClick={openCreate} className="bg-[#845adf] hover:bg-[#6e42d1] text-white">
                        <Plus className="size-4" /> Thêm website API
                    </Button>
                </Card>

                {/* 3. Modern 2-Column Supplier Cards */}
                {filtered.length === 0 ? (
                    <Card className="p-14 text-center items-center justify-center gap-3">
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-[#845adf]/10 text-[#845adf]">
                            <Plug className="size-7" />
                        </div>
                        <div className="space-y-1 max-w-md">
                            <h3 className="text-base font-bold">Chưa có kết nối API nguồn nào</h3>
                            <p className="text-sm text-muted-foreground">
                                Kết nối các website <strong>SHOPKEY, SHOPCLONE7, SHOPCLONE6</strong> hoặc API tùy chỉnh để tự động đồng bộ sản phẩm, giá bán và tồn kho.
                            </p>
                        </div>
                        <Button onClick={openCreate} className="mt-2 bg-[#845adf] hover:bg-[#6e42d1] text-white">
                            <Plus className="size-4" /> Thêm website API đầu tiên
                        </Button>
                    </Card>
                ) : (
                    <div className="grid gap-4 xl:grid-cols-2">
                        {filtered.map((s) => (
                            <Card key={s.id} className="p-5 gap-4 hover:border-[#845adf]/40 transition-colors">
                                {/* Card Header */}
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3 min-w-0">
                                        <SupplierIcon domain={s.domain} type={s.type} />
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="font-bold text-[15px] truncate">{s.name}</h3>
                                                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${typeColors[s.type] || typeColors.CUSTOM}`}>
                                                    {typeLabels[s.type] || s.type}
                                                </span>
                                            </div>
                                            <a
                                                href={s.domain.startsWith('http') ? s.domain : `https://${s.domain}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-primary truncate max-w-full"
                                            >
                                                {s.domain} <ExternalLink className="size-3 shrink-0" />
                                            </a>
                                        </div>
                                    </div>

                                    <Badge variant={s.status ? 'success' : 'secondary'}>
                                        <span className={`size-1.5 rounded-full ${s.status ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                        {s.status ? 'Hoạt động' : 'Đang tắt'}
                                    </Badge>
                                </div>

                                {/* Key Chip */}
                                <div className="flex items-center gap-2 rounded-lg bg-muted/50 border border-border/60 px-3 py-2 text-xs font-mono text-muted-foreground">
                                    <KeyRound className="size-3.5 text-[#845adf] shrink-0" />
                                    <span className="truncate">API Key: <strong className="text-foreground">{s.masked_api_key}</strong></span>
                                </div>

                                {/* 4 Mini Metrics */}
                                <div className="grid grid-cols-4 gap-2.5 text-center">
                                    <div className="rounded-lg border border-border/70 bg-background p-2.5">
                                        <div className="text-[10px] text-muted-foreground uppercase font-medium">Số dư</div>
                                        <div className="text-sm font-bold text-emerald-600 mt-0.5 truncate">{formatCurrency(s.balance)}</div>
                                    </div>
                                    <div className="rounded-lg border border-border/70 bg-background p-2.5">
                                        <div className="text-[10px] text-muted-foreground uppercase font-medium">Cộng giá</div>
                                        <div className="text-sm font-bold text-[#845adf] mt-0.5">+{s.markup_percent}%</div>
                                    </div>
                                    <div className="rounded-lg border border-border/70 bg-background p-2.5">
                                        <div className="text-[10px] text-muted-foreground uppercase font-medium">Tỷ giá</div>
                                        <div className="text-sm font-bold mt-0.5">{s.rate}</div>
                                    </div>
                                    <div className="rounded-lg border border-border/70 bg-background p-2.5">
                                        <div className="text-[10px] text-muted-foreground uppercase font-medium">SP / Gói</div>
                                        <div className="text-sm font-bold mt-0.5">{s.products_count} / {s.plans_count}</div>
                                    </div>
                                </div>

                                {/* Feature Flags */}
                                <div className="flex flex-wrap gap-1.5 text-[11px]">
                                    {s.sync_category && <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">✓ Danh mục</span>}
                                    {s.sync_image && <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">✓ Hình ảnh</span>}
                                    {s.update_price && <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">✓ Giá tự động</span>}
                                    {s.round_money && <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">✓ Làm tròn 1k</span>}
                                    {s.auto_show && <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">✓ Tự hiển thị</span>}
                                </div>

                                {/* Last Sync */}
                                <div className="text-[11px] text-muted-foreground flex items-center justify-between gap-2 pt-2 border-t border-border/60">
                                    <span className="truncate">{s.last_sync_message || 'Chưa đồng bộ lần nào'}</span>
                                    <span className="shrink-0">{formatDate(s.last_synced_at)}</span>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            disabled={busyId === s.id}
                                            onClick={() => handleSync(s.id)}
                                            className="bg-[#845adf] hover:bg-[#6e42d1] text-white"
                                        >
                                            <RefreshCw className={`size-3.5 ${busyId === s.id ? 'animate-spin' : ''}`} />
                                            Đồng bộ ngay
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={busyId === s.id}
                                            onClick={() => handleBalance(s.id)}
                                        >
                                            <Wallet className="size-3.5" /> Check ví
                                        </Button>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-8"
                                            title={s.status ? 'Tạm tắt' : 'Bật lại'}
                                            onClick={() => router.post(`/admin/suppliers/${s.id}/toggle`, {}, { preserveScroll: true })}
                                        >
                                            <Power className={`size-4 ${s.status ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="size-8" title="Chỉnh sửa" onClick={() => openEdit(s)}>
                                            <Pencil className="size-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-8 text-destructive hover:bg-destructive/10"
                                            title="Xóa"
                                            onClick={() => router.delete(`/admin/suppliers/${s.id}`, { preserveScroll: true })}
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Modal Thêm/Sửa */}
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="max-w-xl">
                        <DialogHeader>
                            <DialogTitle>{editing ? `Cập nhật API: ${editing.name}` : 'Thêm kết nối API sản phẩm'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label>Tên gợi nhớ</Label>
                                    <Input placeholder="VD: ShopKey Tổng" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Loại API</Label>
                                    <SelectNative value={form.data.type} onChange={(e) => form.setData('type', e.target.value)}>
                                        <option value="SHOPKEY_V2">ShopKey V2</option>
                                        <option value="SHOPKEY">SHOPKEY CMSNT</option>
                                        <option value="SHOPCLONE7">SHOPCLONE7 CMSNT</option>
                                        <option value="SHOPCLONE6">SHOPCLONE5 / 6 CMSNT</option>
                                        <option value="CUSTOM">CUSTOM JSON</option>
                                    </SelectNative>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label>Domain API nguồn</Label>
                                <Input placeholder="https://nguonkey.vn" value={form.data.domain} onChange={(e) => form.setData('domain', e.target.value)} required />
                            </div>

                            {form.data.type !== 'SHOPCLONE6' && (
                                <div className="space-y-1.5">
                                    <Label>API Key {editing && <span className="text-xs font-normal text-muted-foreground">(Để trống nếu giữ nguyên)</span>}</Label>
                                    <Input className="font-mono" placeholder={form.data.type === 'SHOPKEY' || form.data.type === 'SHOPKEY_V2' ? 'sk_live_...' : 'Nhập API Key...'} value={form.data.api_key} onChange={(e) => form.setData('api_key', e.target.value)} />
                                </div>
                            )}

                            {(form.data.type === 'SHOPKEY' || form.data.type === 'SHOPKEY_V2') && (
                                <div className="space-y-1.5">
                                    <Label>API Secret <span className="text-xs font-normal text-muted-foreground">(Để trống nếu giữ nguyên khi sửa)</span></Label>
                                    <Input className="font-mono" placeholder="sk_secret_..." value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                                </div>
                            )}

                            {form.data.type === 'SHOPCLONE6' && (
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <Label>Username</Label>
                                        <Input placeholder="Tài khoản SHOPCLONE6" value={form.data.username} onChange={(e) => form.setData('username', e.target.value)} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Password {editing && <span className="text-xs font-normal text-muted-foreground">(Để trống nếu giữ)</span>}</Label>
                                        <Input type="password" placeholder="Mật khẩu" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-3 gap-3">
                                <div className="space-y-1.5">
                                    <Label>Cộng giá (%)</Label>
                                    <Input type="number" step="0.1" value={form.data.markup_percent} onChange={(e) => form.setData('markup_percent', Number(e.target.value))} required />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Tỷ giá (Rate)</Label>
                                    <Input type="number" step="0.0001" value={form.data.rate} onChange={(e) => form.setData('rate', Number(e.target.value))} required />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Mã giảm giá</Label>
                                    <Input value={form.data.coupon} onChange={(e) => form.setData('coupon', e.target.value)} />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-border bg-muted/40 p-3.5 text-xs font-medium">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.data.sync_category} onChange={(e) => form.setData('sync_category', e.target.checked)} />
                                    Đồng bộ danh mục
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.data.sync_image} onChange={(e) => form.setData('sync_image', e.target.checked)} />
                                    Đồng bộ hình ảnh
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.data.update_price} onChange={(e) => form.setData('update_price', e.target.checked)} />
                                    Tự cập nhật giá bán
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.data.update_name} onChange={(e) => form.setData('update_name', e.target.checked)} />
                                    Tự cập nhật tên SP
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.data.round_money} onChange={(e) => form.setData('round_money', e.target.checked)} />
                                    Làm tròn tiền (1.000đ)
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={form.data.auto_show} onChange={(e) => form.setData('auto_show', e.target.checked)} />
                                    Tự hiển thị SP mới
                                </label>
                            </div>

                            <Button type="submit" className="w-full bg-[#845adf] hover:bg-[#6e42d1] text-white" disabled={form.processing}>
                                {editing ? 'Lưu cấu hình' : 'Tạo kết nối API'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
