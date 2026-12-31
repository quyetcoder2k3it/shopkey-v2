import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Eye } from 'lucide-react';
import { AppLayout } from '@/Layouts/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatShortDate } from '@/lib/format';

export default function BlogShow({
    blog,
    related,
}: {
    blog: { id: number; title: string; content?: string; thumbnail?: string; views: number; published_at?: string; category?: { name: string }; author?: { name: string } };
    related: { id: number; title: string; slug: string; published_at?: string }[];
}) {
    return (
        <AppLayout>
            <Head title={blog.title} />
            <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
                <Link href="/blogs" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
                    <ArrowLeft className="size-4" /> Quay lại danh sách bài viết
                </Link>

                <Card>
                    <CardContent className="pt-6 space-y-5">
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                {blog.category && <Badge variant="secondary">{blog.category.name}</Badge>}
                                <span>{formatShortDate(blog.published_at)}</span>
                                <span className="flex items-center gap-1"><Eye className="size-3.5" /> {blog.views} lượt xem</span>
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold leading-tight">{blog.title}</h1>
                        </div>
                        {blog.thumbnail && (
                            <img src={blog.thumbnail} alt={blog.title} className="w-full max-h-[420px] rounded-xl object-cover" />
                        )}
                        <div
                            className="prose prose-sm md:prose-base dark:prose-invert max-w-none leading-relaxed space-y-3"
                            dangerouslySetInnerHTML={{ __html: blog.content || '' }}
                        />
                    </CardContent>
                </Card>

                {related.length > 0 && (
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold">Bài viết liên quan</h3>
                        <div className="grid gap-3 md:grid-cols-3">
                            {related.map((r) => (
                                <Link key={r.id} href={`/blogs/${r.slug}`} className="rounded-xl border border-border bg-card p-4 hover:border-primary/40 transition-colors">
                                    <div className="text-sm font-medium line-clamp-2">{r.title}</div>
                                    <div className="mt-1 text-xs text-muted-foreground">{formatShortDate(r.published_at)}</div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
