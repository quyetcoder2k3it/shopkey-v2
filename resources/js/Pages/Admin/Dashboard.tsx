import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Calendar,
    ChevronRight,
    Clock,
    DollarSign,
    GitBranch,
    TrendingUp,
} from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { ArcChartWrapper } from '@/components/ArcChartWrapper';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate, getStatusLabel, getStatusVariant } from '@/lib/format';

export default function AdminDashboard({
    stats,
    chartData,
    recentOrders,
    recentTransactions,
}: {
    stats: {
        today_revenue: number;
        week_revenue?: number;
        month_revenue: number;
        total_revenue: number;
        total_profit: number;
        total_users: number;
        total_products: number;
        pending_orders: number;
        open_tickets: number;
        pending_reviews?: number;
        pending_withdrawals?: number;
        waiting_deposits: number;
    };
    chartData: { date: string; revenue: number; orders: number }[];
    recentOrders: { id: number; trans_id: string; product_name: string; final_amount: number; status: string; created_at: string; user?: { username: string } }[];
    recentTransactions: { id: number; description: string; amount_change: number; created_at: string; user?: { username: string } }[];
}) {
    const [chartType, setChartType] = useState<'bar' | 'area' | 'line'>('bar');
    const [chartMetric, setChartMetric] = useState<'revenue' | 'orders'>('revenue');

    return (
        <AdminLayout title="Dashboard">
            <Head title="Dashboard | SHOPKEY" />
            <div className="space-y-4">
                {/* 1. System Header Card (Exact ShopKey Demo Style) */}
                <Card className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <GitBranch className="size-4 text-[#845adf]" />
                            <span className="font-bold text-[15px]">SHOPKEY</span>
                            <span className="rounded bg-[#845adf] px-2 py-0.5 text-[11px] font-bold text-white">Laravel + React</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Link
                                href="/admin/suppliers"
                                className="rounded-[4px] bg-[#845adf] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                            >
                                Kết nối API nguồn
                            </Link>
                            <Link
                                href="/admin/automations"
                                className="rounded-[4px] bg-[#23b7e5] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                            >
                                Tự động hóa
                            </Link>
                        </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2 rounded-[6px] border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                        <AlertTriangle className="size-4 shrink-0 text-amber-500" />
                        <span>
                            Bạn đang có <strong>{stats.waiting_deposits}</strong> hóa đơn nạp tiền chờ duyệt và{' '}
                            <strong>{stats.pending_orders}</strong> đơn hàng cần xử lý.
                        </span>
                    </div>
                </Card>

                {/* 2. 4 Pending Action Cards with Left Accent Bar (Exact Live Screenshot!) */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        { label: 'Đơn hàng chờ xử lý', value: stats.pending_orders, href: '/admin/orders', border: 'border-l-[#f5b849]' },
                        { label: 'Ticket chờ phản hồi', value: stats.open_tickets, href: '/admin/tickets', border: 'border-l-[#845adf]' },
                        { label: 'Reviews chờ duyệt', value: stats.pending_reviews ?? 0, href: '/admin/reviews', border: 'border-l-[#e6533c]' },
                        { label: 'Rút tiền chờ duyệt', value: stats.pending_withdrawals ?? 0, href: '/admin/affiliate', border: 'border-l-[#26bf94]' },
                    ].map((item, i) => (
                        <div
                            key={i}
                            className={`rounded-[8px] border border-border border-l-4 ${item.border} bg-card p-5 shadow-xs transition-shadow hover:shadow-md`}
                        >
                            <div className="text-[13px] font-medium text-muted-foreground">{item.label}</div>
                            <div className="mt-2 text-3xl font-bold text-foreground">{item.value}</div>
                            <Link
                                href={item.href}
                                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#845adf] hover:underline"
                            >
                                Xem tất cả <ChevronRight className="size-3.5" />
                            </Link>
                        </div>
                    ))}
                </div>

                {/* 3. 4 Solid Colorful Revenue Cards (Exact Live Screenshot!) */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        { title: 'TOÀN THỜI GIAN', value: stats.total_revenue, sub: `Lợi nhuận: ${formatCurrency(stats.total_profit)}`, bg: 'bg-[#2563eb]', icon: DollarSign },
                        { title: 'THÁNG NÀY', value: stats.month_revenue, sub: `${stats.total_products} sản phẩm đang bán`, bg: 'bg-[#845adf]', icon: Calendar },
                        { title: 'TUẦN NÀY', value: stats.week_revenue ?? 0, sub: `${stats.total_users} thành viên`, bg: 'bg-[#10b981]', icon: TrendingUp },
                        { title: 'HÔM NAY', value: stats.today_revenue, sub: 'Cập nhật realtime', bg: 'bg-[#f59e0b]', icon: Clock },
                    ].map((c, i) => (
                        <div key={i} className={`rounded-[8px] ${c.bg} p-5 text-white shadow-sm`}>
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="text-[12px] font-bold uppercase tracking-wide text-white/90">{c.title}</div>
                                    <div className="mt-2 text-2xl font-extrabold">{formatCurrency(c.value)}</div>
                                    <div className="mt-1.5 text-[11px] text-white/80">{c.sub}</div>
                                </div>
                                <div className="flex size-10 items-center justify-center rounded-full bg-white/20">
                                    <c.icon className="size-5 text-white" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* 4. Chart & Recent Activity (Powered by @arclux/arc-ui <arc-chart>) */}
                <Card>
                    <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 pb-2">
                        <CardTitle className="text-[14px] font-bold uppercase tracking-wide">
                            Biểu đồ doanh thu 7 ngày
                        </CardTitle>
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5 text-xs">
                                {(['revenue', 'orders'] as const).map((m) => (
                                    <button
                                        key={m}
                                        type="button"
                                        onClick={() => setChartMetric(m)}
                                        className={`rounded-md px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                                            chartMetric === m
                                                ? 'bg-background text-[#845adf] shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {m === 'revenue' ? 'Doanh thu' : 'Số đơn'}
                                    </button>
                                ))}
                            </div>
                            <div className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5 text-xs">
                                {(['bar', 'area', 'line'] as const).map((t) => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => setChartType(t)}
                                        className={`rounded-md px-2.5 py-1 font-semibold uppercase transition-colors cursor-pointer ${
                                            chartType === t
                                                ? 'bg-[#845adf] text-white shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <ArcChartWrapper
                            type={chartType}
                            height={250}
                            labels={chartData.map((d) => d.date)}
                            series={[
                                chartMetric === 'revenue'
                                    ? { label: 'Doanh thu', data: chartData.map((d) => Number(d.revenue) || 0) }
                                    : { label: 'Số đơn hàng', data: chartData.map((d) => Number(d.orders) || 0) },
                            ]}
                            valueFormat={chartMetric === 'revenue' ? 'currency' : 'number'}
                            currency="VND"
                        />
                    </CardContent>
                </Card>

                <div className="grid gap-4 xl:grid-cols-2 items-stretch">
                    <Card className="overflow-hidden flex flex-col">
                        <CardHeader className="flex-row items-center justify-between pb-3 border-b border-border/60">
                            <CardTitle className="text-[14px] font-bold uppercase">Đơn hàng gần đây</CardTitle>
                            <Link href="/admin/orders" className="text-xs font-semibold text-[#845adf] hover:underline flex items-center gap-1">
                                Xem tất cả <ArrowRight className="size-3" />
                            </Link>
                        </CardHeader>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Mã đơn</TableHead>
                                    <TableHead>Khách</TableHead>
                                    <TableHead>Số tiền</TableHead>
                                    <TableHead>Trạng thái</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentOrders.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="py-10 text-center text-xs text-muted-foreground">
                                            Chưa có đơn hàng nào.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    recentOrders.map((o) => (
                                        <TableRow key={o.id}>
                                            <TableCell className="font-mono text-xs font-semibold text-[#845adf]">{o.trans_id}</TableCell>
                                            <TableCell className="text-sm font-medium">{o.user?.username}</TableCell>
                                            <TableCell className="font-bold text-[#dc2626]">{formatCurrency(o.final_amount)}</TableCell>
                                            <TableCell><Badge variant={getStatusVariant(o.status)}>{getStatusLabel(o.status)}</Badge></TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Card>

                    <Card className="overflow-hidden flex flex-col">
                        <CardHeader className="flex-row items-center justify-between pb-3 border-b border-border/60">
                            <CardTitle className="text-[14px] font-bold uppercase">Biến động số dư gần đây</CardTitle>
                            <Link href="/admin/transactions" className="text-xs font-semibold text-[#845adf] hover:underline flex items-center gap-1">
                                Xem tất cả <ArrowRight className="size-3" />
                            </Link>
                        </CardHeader>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Khách</TableHead>
                                    <TableHead>Nội dung</TableHead>
                                    <TableHead className="text-right">Thay đổi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentTransactions.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={3} className="py-10 text-center text-xs text-muted-foreground">
                                            Chưa có biến động số dư nào.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    recentTransactions.map((t) => (
                                        <TableRow key={t.id}>
                                            <TableCell className="font-medium text-sm">{t.user?.username}</TableCell>
                                            <TableCell>
                                                <div className="text-xs max-w-xs truncate">{t.description}</div>
                                                <div className="text-[10px] text-muted-foreground">{formatDate(t.created_at)}</div>
                                            </TableCell>
                                            <TableCell className={`text-right font-bold text-xs whitespace-nowrap ${t.amount_change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                {t.amount_change >= 0 ? '+' : ''}{formatCurrency(t.amount_change)}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
