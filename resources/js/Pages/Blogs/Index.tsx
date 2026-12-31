import { Head, Link } from '@inertiajs/react';
import { Eye } from 'lucide-react';
import { AppLayout } from '@/Layouts/AppLayout';
import { PaginationLinks } from '@/components/PaginationLinks';
import { Badge } from '@/components/ui/badge';
import { formatShortDate } from '@/lib/format';
import type { Pagination } from '@/types';

interface BlogItem {
    id: number;
    title: string;
    slug: string;
    excerpt?: string;
    thumbnail?: string;
    views: number;
    published_at?: string;
    category?: { name: string; slug: string };
}

export default function BlogsIndex({
    blogs,
    categories,
    activeCategory,
}: {
    blogs: Pagination<BlogItem>;
    categories: { id: number; name: string; slug: string; blogs_count: number }[];
    activeCategory: string;
}) {
    return (
        <AppLayout>
            <Head title="Tin tức & Hướng dẫn" />
            <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Tin tức & Hướng dẫn</h1>
                        <p className="text-sm text-muted-foreground">Bài viết chia sẻ kinh nghiệm sử dụng key & tài khoản số</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link href="/blogs">
                            <Badge variant={!activeCategory ? 'default' : 'outline'} className="px-3 py-1">Tất cả</Badge>
                        </Link>
                        {categories.map((c) => (
                            <Link key={c.id} href={`/blogs?category=${c.slug}`}>
                                <Badge variant={activeCategory === c.slug ? 'default' : 'outline'} className="px-3 py-1">
                                    {c.name} ({c.blogs_count})
                                </Badge>
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                    {blogs.data.map((blog) => (
                        <Link key={blog.id} href={`/blogs/${blog.slug}`} className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card hover:shadow-md transition-all">
                            <div className="aspect-[16/9] bg-muted overflow-hidden">
                                {blog.thumbnail && (
                                    <img src={blog.thumbnail} alt={blog.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                                )}
                            </div>
                            <div className="p-4 flex flex-col flex-1 gap-2">
                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span className="text-primary font-medium">{blog.category?.name || 'Blog'}</span>
                                    <span className="flex items-center gap-1"><Eye className="size-3" /> {blog.views}</span>
                                </div>
                                <h2 className="font-semibold line-clamp-2 group-hover:text-primary">{blog.title}</h2>
                                <p className="text-xs text-muted-foreground line-clamp-3">{blog.excerpt}</p>
                                <div className="mt-auto pt-2 text-[11px] text-muted-foreground">{formatShortDate(blog.published_at)}</div>
                            </div>
                        </Link>
                    ))}
                </div>

                <PaginationLinks pagination={blogs} />
            </div>
        </AppLayout>
    );
}
