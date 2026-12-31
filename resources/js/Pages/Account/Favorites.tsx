import { Head, Link, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatCurrency } from '@/lib/format';

export default function Favorites({
    favorites,
}: {
    favorites: { id: number; product: { id: number; name: string; slug: string; image?: string; active_plans: { effective_price: number }[] } }[];
}) {
    return (
        <AccountLayout>
            <Head title="Sản phẩm yêu thích" />
            <div className="space-y-4">
                <h1 className="text-xl font-bold">Sản phẩm yêu thích ({favorites.length})</h1>
                {favorites.length === 0 ? (
                    <Card className="p-10 text-center text-muted-foreground">
                        Bạn chưa thêm sản phẩm nào vào mục yêu thích.
                    </Card>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {favorites.map((fav) => {
                            const minPrice = fav.product.active_plans?.length
                                ? Math.min(...fav.product.active_plans.map((p) => p.effective_price))
                                : 0;
                            return (
                                <Card key={fav.id} className="overflow-hidden">
                                    <Link href={`/products/${fav.product.slug}`} className="aspect-[16/10] bg-muted block overflow-hidden">
                                        {fav.product.image && <img src={fav.product.image} alt="" className="h-full w-full object-cover" />}
                                    </Link>
                                    <div className="p-4 flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                            <Link href={`/products/${fav.product.slug}`} className="font-semibold text-sm line-clamp-1 hover:text-primary">
                                                {fav.product.name}
                                            </Link>
                                            <div className="text-sm font-bold text-primary mt-0.5">{formatCurrency(minPrice)}</div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-destructive"
                                            onClick={() => router.post(`/products/${fav.product.id}/favorite`, {}, { preserveScroll: true })}
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>
        </AccountLayout>
    );
}
