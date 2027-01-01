import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { toast } from '@/lib/toast';
import {
    ArrowLeft,
    Bot,
    ChevronDown,
    Code2,
    Coins,
    Database,
    ExternalLink,
    FileText,
    FolderTree,
    Globe,
    History,
    Image as ImageIcon,
    Images,
    KeyRound,
    Layers,
    LayoutDashboard,
    Mail,
    Menu,
    MessageSquare,
    Moon,
    Package,
    Plug,
    ScrollText,
    Settings,
    Share2,
    ShieldAlert,
    ShieldCheck,
    ShoppingBag,
    ShoppingCart,
    Star,
    Sun,
    Tag,
    Users,
    Wallet,
    X,
    Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getAvatarUrl } from '@/lib/format';
import type { PageProps } from '@/types';

const shopkeySubItems = [
    { href: '/admin/categories', label: 'Chuyên mục', icon: FolderTree },
    { href: '/admin/products', label: 'Sản phẩm', icon: Package },
    { href: '/admin/plans', label: 'Gói sản phẩm', icon: Layers },
    { href: '/admin/stocks', label: 'Kho hàng', icon: Database },
    { href: '/admin/orders', label: 'Đơn hàng', icon: ShoppingBag, badgeKey: 'pending_orders' as const },
    { href: '/admin/suppliers', label: 'Kết nối API', icon: Plug },
    { href: '/admin/reviews', label: 'Đánh giá sản phẩm', icon: Star, badgeKey: 'pending_reviews' as const },
];

const navGroups = [
    {
        label: 'MAIN',
        items: [
            { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, color: 'text-[#9c78f0]', exact: true },
            { href: '/admin/transactions', label: 'Lịch sử GD', icon: History, color: 'text-sky-400' },
            { href: '/admin/logs', label: 'Nhật ký hoạt động', icon: ScrollText, color: 'text-indigo-400' },
            { href: '/admin/automations', label: 'Tự động hóa', icon: Bot, color: 'text-emerald-400' },
            { href: '/admin/block-ip', label: 'Block IP', icon: ShieldAlert, color: 'text-rose-400' },
            { href: '/admin/media-library', label: 'Thư viện ảnh', icon: Images, color: 'text-purple-400' },
        ],
    },
    {
        label: 'QUẢN LÝ',
        items: [
            { href: '/admin/users', label: 'Thành viên', icon: Users, color: 'text-sky-400' },
            { href: '/admin/coupons', label: 'Mã giảm giá', icon: Tag, color: 'text-purple-400' },
            { href: '/admin/flash-sales', label: 'Flash Sale', icon: Zap, color: 'text-amber-400' },
            { href: '/admin/tickets', label: 'Ticket hỗ trợ', icon: MessageSquare, color: 'text-emerald-400' },
            { href: '/admin/roles', label: 'Admin Role', icon: ShieldCheck, color: 'text-yellow-400' },
            { href: '/admin/deposits', label: 'Nạp tiền', icon: Wallet, color: 'text-teal-400' },
            { href: '/admin/affiliate', label: 'Affiliate Program', icon: Share2, color: 'text-violet-400' },
            { href: '/admin/email-campaigns', label: 'Email Campaigns', icon: Mail, color: 'text-pink-400' },
            { href: '/admin/cms', label: 'Bài viết', icon: FileText, color: 'text-blue-400' },
            { href: '/admin/sliders', label: 'Sliders & Banner', icon: ImageIcon, color: 'text-indigo-400' },
        ],
    },
    {
        label: 'CÀI ĐẶT HỆ THỐNG',
        items: [
            { href: '/admin/api-keys', label: 'API Management', icon: Code2, color: 'text-cyan-400' },
            { href: '/admin/languages', label: 'Ngôn ngữ', icon: Globe, color: 'text-emerald-400' },
            { href: '/admin/currencies', label: 'Tiền tệ', icon: Coins, color: 'text-amber-400' },
            { href: '/admin/settings', label: 'Cài đặt', icon: Settings, color: 'text-slate-300' },
        ],
    },
];

export function AdminLayout({ title, children }: { title?: string; children: React.ReactNode }) {
    const page = usePage<PageProps>();
    const url = page.url;
    const props = page.props;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [dark, setDark] = useState(false);
    const [shopkeyOpen, setShopkeyOpen] = useState(true);

    useEffect(() => {
        if (localStorage.getItem('shopkey_theme') === 'dark') {
            document.documentElement.classList.add('dark');
            setDark(true);
        }
    }, []);

    useEffect(() => {
        if (props.flash?.success) toast.success(props.flash.success);
        if (props.flash?.error) toast.error(props.flash.error);
    }, [props.flash]);

    const toggleTheme = () => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle('dark', next);
        localStorage.setItem('shopkey_theme', next ? 'dark' : 'light');
    };

    const SidebarContent = () => (
        <>
            <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-white/[0.07] px-5">
                <Link href="/admin" className="flex items-center gap-2.5 font-extrabold text-white tracking-tight">
                    {(props.siteSettings?.logo_dark || props.siteSettings?.logo_light) ? (
                        <img
                            src={props.siteSettings.logo_dark || props.siteSettings.logo_light}
                            alt="Logo"
                            className="h-10 max-w-[190px] object-contain"
                        />
                    ) : (
                        <>
                            <div className="flex size-8 items-center justify-center rounded-lg bg-[#2f6df6] text-white shadow-sm">
                                <KeyRound className="size-4" />
                            </div>
                            <span className="text-[16px] tracking-wide">SHOPKEY<span className="text-[#0ab39c]">.VN</span></span>
                        </>
                    )}
                </Link>
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
                >
                    <X className="size-5" />
                </button>
            </div>

            <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4 space-y-5 sidebar-scroll">
                {/* Collapsible SHOPKEY Menu Group (matches original PHP sidebar) */}
                <div className="space-y-1">
                    <button
                        type="button"
                        onClick={() => setShopkeyOpen((v) => !v)}
                        className="flex w-full items-center justify-between rounded-lg bg-white/[0.06] px-3 py-2.5 text-[13px] font-bold tracking-wide text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
                    >
                        <span className="flex items-center gap-2.5">
                            <ShoppingCart className="size-4 text-emerald-400" />
                            SHOPKEY
                        </span>
                        <ChevronDown className={cn('size-4 text-slate-300 transition-transform', !shopkeyOpen && '-rotate-90')} />
                    </button>

                    {shopkeyOpen && (
                        <div className="space-y-0.5 pt-1 pl-2">
                            {shopkeySubItems.map((item) => {
                                const active = url.startsWith(item.href);
                                const badgeCount = item.badgeKey ? (props.adminBadges?.[item.badgeKey] ?? 0) : 0;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={cn(
                                            'flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] transition-colors',
                                            active
                                                ? 'text-white font-bold bg-white/[0.07]'
                                                : 'text-[#a3aed1] hover:text-white hover:bg-white/[0.04]'
                                        )}
                                    >
                                        <span className="flex items-center gap-2.5 min-w-0">
                                            <span
                                                className={cn(
                                                    'size-1.5 rounded-full border shrink-0',
                                                    active ? 'border-white bg-white' : 'border-[#7c8db5]'
                                                )}
                                            />
                                            <span className="truncate">{item.label}</span>
                                        </span>
                                        {badgeCount > 0 && (
                                            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-white/[0.08] px-1.5 text-[11px] font-bold text-amber-400 tabular-nums shrink-0">
                                                {badgeCount}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>

                {navGroups.map((group) => (
                    <div key={group.label} className="space-y-0.5">
                        <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#5e6e82]">
                            {group.label}
                        </div>
                        {group.items.map((item) => {
                            const Icon = item.icon;
                            const active = item.exact ? url === '/admin' : url.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={cn(
                                        'group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-all border-l-2',
                                        active
                                            ? 'bg-white/[0.11] text-white font-semibold border-[#a78bfa]'
                                            : 'border-transparent text-[#a3aed1] hover:bg-white/[0.06] hover:text-white'
                                    )}
                                >
                                    <Icon className={cn('size-[16px] shrink-0 transition-transform group-hover:scale-105', item.color)} />
                                    <span className="truncate">{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>

            <div className="shrink-0 border-t border-white/[0.07] bg-[#0c1430] p-3">
                <Link
                    href="/"
                    className="flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-[13px] font-medium text-[#a3aed1] hover:bg-white/[0.05] hover:text-white transition-colors"
                >
                    <ArrowLeft className="size-4" /> Về trang cửa hàng
                </Link>
            </div>
        </>
    );

    return (
        <div className="min-h-screen w-full bg-[#f4f6fb] dark:bg-[#0f172a] text-foreground">
            {/* Fixed Ynex Dark Navy Sidebar (always full viewport height) */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-[244px] flex-col overflow-hidden bg-gradient-to-b from-[#111c43] via-[#10193b] to-[#0c1430] lg:flex shadow-xl">
                <SidebarContent />
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
                    <aside className="relative z-10 flex w-[244px] h-full flex-col overflow-hidden bg-gradient-to-b from-[#111c43] to-[#0c1430] shadow-2xl">
                        <SidebarContent />
                    </aside>
                </div>
            )}

            <div className="flex min-h-screen min-w-0 flex-col lg:pl-[244px]">
                <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-4 border-b border-border/80 bg-card/95 backdrop-blur-md px-4 md:px-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-lg border border-border p-1.5 text-muted-foreground hover:bg-accent lg:hidden cursor-pointer"
                        >
                            <Menu className="size-5" />
                        </button>
                        <div className="min-w-0">
                            <h1 className="text-[15.5px] font-bold tracking-tight truncate">{title || 'Dashboard'}</h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/"
                            target="_blank"
                            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent transition-colors"
                        >
                            <ExternalLink className="size-3.5 text-primary" /> Xem cửa hàng
                        </Link>
                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="flex size-8.5 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
                            title="Chế độ sáng/tối"
                        >
                            {dark ? <Sun className="size-4 text-amber-400" /> : <Moon className="size-4" />}
                        </button>
                        <Link
                            href="/admin/settings"
                            className="flex size-8.5 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                            title="Cài đặt"
                        >
                            <Settings className="size-4" />
                        </Link>
                        <div className="hidden sm:flex items-center gap-2 ml-1 pl-2.5 border-l border-border">
                            <img
                                src={getAvatarUrl(props.auth?.user?.name || 'Admin', '845adf')}
                                alt={props.auth?.user?.name || 'Admin'}
                                className="size-8 rounded-lg object-cover shadow-xs"
                            />
                            <div className="leading-tight">
                                <div className="text-xs font-semibold">{props.auth?.user?.name || 'Admin'}</div>
                                <div className="text-[10px] text-muted-foreground">Quản trị viên</div>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-4 md:p-6 w-full max-w-[1600px] mx-auto">{children}</main>
            </div>
        </div>
    );
}
