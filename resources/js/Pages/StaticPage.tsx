import { Head, usePage } from '@inertiajs/react';
import { AppLayout } from '@/Layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { PageProps } from '@/types';

export default function StaticPage({ page }: { page: string }) {
    const { siteSettings } = usePage<PageProps>().props;

    const content: Record<string, { title: string; sections: { h: string; p: string }[] }> = {
        faq: {
            title: 'Câu hỏi thường gặp (FAQ)',
            sections: [
                { h: '1. Sau khi thanh toán tôi nhận hàng bằng cách nào?', p: 'Với các gói có nhãn "Giao ngay", hệ thống tự động xuất key/tài khoản ngay lập tức trong trang Chi tiết đơn hàng.' },
                { h: '2. Nạp tiền vào ví bao lâu thì nhận được?', p: 'Hệ thống hỗ trợ chuyển khoản VietQR tự động 24/7. Bạn cũng có thể gửi ticket nếu cần kiểm tra giao dịch.' },
                { h: '3. Chính sách bảo hành như thế nào?', p: 'Mọi sản phẩm tại ShopKey đều được bảo hành 1 đổi 1 theo đúng thời hạn gói bạn đã mua.' },
            ],
        },
        policy: {
            title: 'Chính sách bảo hành & Hoàn tiền',
            sections: [
                { h: 'Điều kiện bảo hành', p: 'Sản phẩm còn trong thời hạn gói, khách hàng không tự ý thay đổi thông tin đối với các gói tài khoản cấp sẵn.' },
                { h: 'Thời gian xử lý', p: 'Hỗ trợ bảo hành nhanh chóng trong vòng 15 phút – 24 giờ qua Ticket hỗ trợ hoặc Zalo/Telegram.' },
                { h: 'Hoàn tiền', p: 'Hoàn tiền về số dư ví trong trường hợp hết kho thay thế hoặc sản phẩm gặp sự cố không thể khắc phục.' },
            ],
        },
        contact: {
            title: 'Liên hệ hỗ trợ',
            sections: [
                { h: 'Email hỗ trợ', p: siteSettings?.contact_email || 'support@shopkey.vn' },
                { h: 'Hotline / Zalo', p: siteSettings?.contact_phone || '0947.838.128' },
                { h: 'Telegram', p: siteSettings?.contact_telegram || 'https://t.me/shopkeyvn' },
            ],
        },
    };

    const data = content[page] || content.faq;

    return (
        <AppLayout>
            <Head title={data.title} />
            <div className="mx-auto max-w-3xl px-4 py-10">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-2xl">{data.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {data.sections.map((s, i) => (
                            <div key={i} className="space-y-1.5">
                                <h3 className="font-semibold text-base">{s.h}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">{s.p}</p>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
