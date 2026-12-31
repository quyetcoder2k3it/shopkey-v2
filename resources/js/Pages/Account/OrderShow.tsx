import { Head, Link } from '@inertiajs/react';
import { toast } from '@/lib/toast';
import { ArrowLeft, Copy, Download } from 'lucide-react';
import { AccountLayout } from '@/Layouts/AccountLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatCurrency, formatDate, getStatusLabel, getStatusVariant } from '@/lib/format';

interface OrderDetail {
    id: number;
    trans_id: string;
    product_name: string;
    plan_name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    discount_amount: number;
    coupon_code?: string | null;
    final_amount: number;
    customer_input?: string | null;
    delivered_content?: string | null;
    status: string;
    created_at: string;
    expires_at?: string | null;
}

export default function OrderShow({ order }: { order: OrderDetail }) {
    const copyKeys = () => {
        if (!order.delivered_content) return;
        navigator.clipboard.writeText(order.delivered_content);
        toast.success('Đã sao chép nội dung key/tài khoản!');
    };

    return (
        <AccountLayout>
            <Head title={`Đơn hàng #${order.trans_id}`} />
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link href="/orders" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
                        <ArrowLeft className="size-4" /> Danh sách đơn hàng
                    </Link>
                    <Badge variant={getStatusVariant(order.status)} className="px-3 py-1">
                        {getStatusLabel(order.status)}
                    </Badge>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between gap-2">
                            <span>Đơn hàng #{order.trans_id}</span>
                            <span className="text-sm font-normal text-muted-foreground">{formatDate(order.created_at)}</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2 text-sm">
                            <div>
                                <div className="text-muted-foreground">Sản phẩm</div>
                                <div className="font-semibold mt-0.5">{order.product_name}</div>
                                <div className="text-xs text-muted-foreground">{order.plan_name}</div>
                            </div>
                            <div>
                                <div className="text-muted-foreground">Số lượng / Hạn sử dụng</div>
                                <div className="font-semibold mt-0.5">x{order.quantity}</div>
                                <div className="text-xs text-muted-foreground">
                                    Hết hạn: {order.expires_at ? formatDate(order.expires_at) : 'Vĩnh viễn'}
                                </div>
                            </div>
                        </div>

                        {order.customer_input && (
                            <div className="rounded-lg bg-muted/60 p-3 text-sm">
                                <span className="text-muted-foreground">Thông tin khách gửi: </span>
                                <span className="font-medium">{order.customer_input}</span>
                            </div>
                        )}

                        <Separator />

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-sm">Nội dung bàn giao (Key / Tài khoản)</h3>
                                {order.delivered_content && (
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" onClick={copyKeys}>
                                            <Copy className="size-3.5" /> Sao chép
                                        </Button>
                                        <Button variant="outline" size="sm" asChild>
                                            <a href={`/orders/${order.trans_id}/download`}>
                                                <Download className="size-3.5" /> Tải .txt
                                            </a>
                                        </Button>
                                    </div>
                                )}
                            </div>
                            {order.delivered_content ? (
                                <pre className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 font-mono text-xs sm:text-sm whitespace-pre-wrap break-all select-all">
                                    {order.delivered_content}
                                </pre>
                            ) : (
                                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-700 dark:text-amber-400">
                                    Đơn hàng đang chờ quản trị viên xử lý và bàn giao. Vui lòng quay lại sau ít phút hoặc tạo Ticket hỗ trợ nếu cần gấp.
                                </div>
                            )}
                        </div>

                        <Separator />

                        <div className="space-y-1.5 text-sm max-w-xs ml-auto">
                            <div className="flex justify-between text-muted-foreground">
                                <span>Tạm tính</span>
                                <span>{formatCurrency(order.total_price)}</span>
                            </div>
                            {order.discount_amount > 0 && (
                                <div className="flex justify-between text-emerald-600">
                                    <span>Giảm giá ({order.coupon_code})</span>
                                    <span>-{formatCurrency(order.discount_amount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between font-bold text-base pt-1">
                                <span>Đã thanh toán</span>
                                <span className="text-primary">{formatCurrency(order.final_amount)}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AccountLayout>
    );
}
