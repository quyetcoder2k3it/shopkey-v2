import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import type { Pagination } from '@/types';

export function PaginationLinks<T>({ pagination }: { pagination: Pagination<T> }) {
    if (pagination.last_page <= 1) return null;

    return (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
            {pagination.links.map((link, idx) => {
                const label = link.label
                    .replace('&laquo; Previous', 'Trước')
                    .replace('Next &raquo;', 'Tiếp');

                if (!link.url) {
                    return (
                        <Button key={idx} variant="outline" size="sm" disabled>
                            {label}
                        </Button>
                    );
                }

                return (
                    <Button
                        key={idx}
                        variant={link.active ? 'default' : 'outline'}
                        size="sm"
                        asChild
                    >
                        <Link href={link.url} preserveScroll>
                            {label}
                        </Link>
                    </Button>
                );
            })}
        </div>
    );
}
