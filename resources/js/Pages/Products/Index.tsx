import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { AppLayout } from '@/Layouts/AppLayout';
import { ProductCard } from '@/components/ProductCard';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Category, Pagination, ProductCardData } from '@/types';

interface Props {
    products: Pagination<ProductCardData>;
    categories: Category[];
    filters: { keyword: string; category: string; delivery: string; sort: string };
}

export default function ProductsIndex({ products, categories, filters }: Props) {
    const [keyword, setKeyword] = useState(filters.keyword || '');

    const applyFilter = (patch: Partial<typeof filters>) => {
        router.get('/products', { ...filters, keyword, ...patch }, { preserveState: true, replace: true });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilter({ keyword });
    };

    const hasFilters = !!(filters.keyword || filters.category || (filters.delivery && filters.delivery !== 'all'));

    return (
        <AppLayout>
            <Head title="Tất cả sản phẩm" />
            <div className="mx-auto max-w-[1280px] px-4 py-6">
                {/* Clean Header Bar */}
                <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">Danh sách sản phẩm</h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Tìm thấy <strong className="text-[var(--sk-primary)]">{products.total.toLocaleString('vi-VN')}</strong> sản phẩm phù hợp
                        </p>
                    </div>
                    <form onSubmit={handleSubmit} className="flex gap-2 w-full md:w-[400px]">
                        <div className="relative flex-1">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                            <Input
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                placeholder="Tìm sản phẩm..."
                                className="pl-10 rounded-xl border-slate-200 bg-slate-50/70 focus:bg-white"
                            />
                        </div>
                        <Button type="submit" className="rounded-xl sk-primary-bg text-white px-5 font-semibold">
                            Lọc
                        </Button>
                        {hasFilters && (
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                title="Xóa bộ lọc"
                                className="rounded-xl shrink-0"
                                onClick={() => {
                                    setKeyword('');
                                    router.get('/products');
                                }}
                            >
                                <X className="size-4" />
                            </Button>
                        )}
                    </form>
                </div>

                <div className="grid gap-5 lg:grid-cols-[248px_1fr]">
                    {/* Filter Sidebar */}
                    <aside className="space-y-4">
                        <div className="sticky top-20 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                                    <SlidersHorizontal className="size-4 text-[var(--sk-primary)]" /> Bộ lọc
                                </div>
                                {hasFilters && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setKeyword('');
                                            router.get('/products');
                                        }}
                                        className="text-[11px] font-semibold text-[var(--sk-primary)] hover:underline cursor-pointer"
                                    >
                                        Đặt lại
                                    </button>
                                )}
                            </div>

                            <div className="space-y-2">
                                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Danh mục</div>
                                <div className="space-y-0.5 max-h-[320px] overflow-y-auto pr-1.5 light-scroll">
                                    <button
                                        type="button"
                                        onClick={() => applyFilter({ category: '' })}
                                        className={`w-full text-left rounded-xl px-3 py-2 text-[13px] transition-colors cursor-pointer ${
                                            !filters.category
                                                ? 'sk-primary-bg text-white font-semibold shadow-xs'
                                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                        }`}
                                    >
                                        Tất cả danh mục
                                    </button>
                                    {categories.map((c) => (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() => applyFilter({ category: c.slug })}
                                            className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-[13px] transition-colors cursor-pointer ${
                                                filters.category === c.slug
                                                    ? 'sk-primary-bg text-white font-semibold shadow-xs'
                                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                            }`}
                                        >
                                            <span className="truncate">{c.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1.5 border-t border-slate-100 pt-3">
                                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Hình thức giao</div>
                                <Select
                                    value={filters.delivery || 'all'}
                                    onValueChange={(val) => applyFilter({ delivery: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Chọn hình thức" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Tất cả</SelectItem>
                                        <SelectItem value="instant">Giao ngay tự động</SelectItem>
                                        <SelectItem value="order">Nâng cấp / Order</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Sắp xếp</div>
                                <Select
                                    value={filters.sort || 'featured'}
                                    onValueChange={(val) => applyFilter({ sort: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sắp xếp theo" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="featured">Nổi bật</SelectItem>
                                        <SelectItem value="best_selling">Bán chạy nhất</SelectItem>
                                        <SelectItem value="newest">Mới nhất</SelectItem>
                                        <SelectItem value="rating">Đánh giá cao</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </aside>

                    {/* Products Grid */}
                    <div>
                        {products.data.length === 0 ? (
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-14 text-center shadow-xs">
                                <p className="text-slate-500 text-sm">Không tìm thấy sản phẩm nào phù hợp với bộ lọc.</p>
                                <Button
                                    variant="outline"
                                    className="mt-4 rounded-xl"
                                    onClick={() => router.get('/products')}
                                >
                                    Xóa bộ lọc
                                </Button>
                            </div>
                        ) : (
                            <>
                                <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                                    {products.data.map((p) => (
                                        <ProductCard key={p.id} product={p} />
                                    ))}
                                </div>
                                <div className="mt-6">
                                    <PaginationLinks pagination={products} />
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
