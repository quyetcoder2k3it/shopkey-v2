import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    Code2,
    Heart,
    History,
    MessageSquare,
    Plus,
    Share2,
    ShoppingBag,
    User,
    Wallet,
} from 'lucide-react';
import { AppLayout } from '@/Layouts/AppLayout';
import { Button } from '@/components/ui/button';
import { formatCurrency, getAvatarUrl } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';

const navItems = [
    { href: '/profile', label: 'Tài khoản', icon: User },
    { href: '/orders', label: 'Đơn hàng', icon: ShoppingBag },
    { href: '/recharge', label: 'Nạp tiền', icon: Wallet },
    { href: '/transactions', label: 'Biến động ví', icon: History },
    { href: '/favorites', label: 'Yêu thích', icon: Heart },
    { href: '/tickets', label: 'Hỗ trợ', icon: MessageSquare },
    { href: '/affiliate', label: 'Affiliate', icon: Share2 },
    { href: '/api-keys', label: 'API Keys', icon: Code2 },
];

export function AccountLayout({ children }: { children: React.ReactNode }) {
    const { url, props } = usePage<PageProps>();
    const user = props.auth.user;

    return (
        <AppLayout>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
                <div className="grid gap-8 lg:grid-cols-[240px_1fr] items-start">
                    <aside className="space-y-5 lg:sticky lg:top-24">
                        {user && (
                            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 p-4 space-y-3">
                                <div className="flex items-center gap-3">
                                    <img
                                        src={getAvatarUrl(user.name, '2563eb')}
                                        alt={user.name}
                                        className="size-10 shrink-0 rounded-lg object-cover border border-zinc-200 dark:border-zinc-700"
                                    />
                                    <div className="min-w-0">
                                        <div className="text-sm font-semibold truncate">{user.name}</div>
                                        <div className="text-[11px] text-zinc-500 truncate">@{user.username}</div>
                                    </div>
                                </div>
                                <div className="pt-2 border-t border-zinc-200/70 dark:border-zinc-800">
                                    <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">Số dư ví</div>
                                    <div className="text-lg font-bold tabular-nums tracking-tight mt-0.5">{formatCurrency(user.balance)}</div>
                                </div>
                                <Button size="sm" className="w-full bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900" asChild>
                                    <Link href="/recharge"><Plus className="size-3.5" /> Nạp tiền</Link>
                                </Button>
                            </div>
                        )}

                        <nav className="flex flex-row lg:flex-col gap-0.5 overflow-x-auto scrollbar-none">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const active = url.startsWith(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-colors',
                                            active
                                                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-white font-semibold'
                                                : 'text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 hover:text-zinc-900 dark:hover:text-zinc-200'
                                        )}
                                    >
                                        <Icon className="size-4 shrink-0" />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </aside>

                    <div className="min-w-0">{children}</div>
                </div>
            </div>
        </AppLayout>
    );
}
