import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { toast } from '@/lib/toast';
import {
    Activity,
    Bell,
    Clock,
    Code2,
    Cog,
    Copy,
    Download,
    Home as HomeIcon,
    Image as ImageIcon,
    Images,
    LayoutPanelTop,
    Mail,
    MoreHorizontal,
    Palette,
    Plug,
    Plus,
    Save,
    Send,
    ShieldCheck,
    ShoppingBag,
    SlidersHorizontal,
    Trash2,
} from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, SelectNative, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const tabs = [
    { id: 'general', label: 'Cài đặt chung', icon: Cog },
    { id: 'theme', label: 'Hình ảnh', icon: ImageIcon },
    { id: 'homepage', label: 'Homepage', icon: HomeIcon },
    { id: 'color', label: 'Màu sắc', icon: Palette },
    { id: 'shopkey', label: 'Cài đặt SHOPKEY', icon: SlidersHorizontal },
    { id: 'connection', label: 'Kết nối', icon: Plug },
    { id: 'notification', label: 'Thông báo', icon: Bell },
    { id: 'telegram-template', label: 'Telegram Template', icon: Send },
    { id: 'mail-template', label: 'Mail Template', icon: Mail },
    { id: 'security', label: 'Bảo mật', icon: ShieldCheck },
    { id: 'telegram-shop', label: 'Telegram Shop', icon: ShoppingBag },
    { id: 'widget', label: 'Widget', icon: Code2 },
    { id: 'cron-jobs', label: 'Cron Jobs', icon: Clock },
    { id: 'banners', label: 'Banner', icon: LayoutPanelTop },
    { id: 'sliders', label: 'Slider', icon: Images },
    { id: 'check-live', label: 'Check live tài khoản', icon: Activity },
    { id: 'other', label: 'Khác', icon: MoreHorizontal },
] as const;

const TELEGRAM_TEMPLATES = [
    {
        key: 'tg_tpl_order_admin',
        label: 'Thông báo đơn hàng mới cho Admin',
        vars: '{domain}, {username}, {order_count}, {total_amount}, {discount_amount}, {coupon_code}, {order_ids}, {order_details}, {new_balance}, {ip}, {time}',
        defaultVal: `📦 **Đơn hàng mới từ khách hàng**: {username}\n🌐 **Website**: {domain}\n🕒 **Thời gian đặt hàng**: {time}\n🔢 **Số đơn hàng**: {order_count}\n💰 **Tổng số tiền**: {total_amount} VNĐ\n🎟️ **Mã giảm giá**: {coupon_code} (Giảm: {discount_amount} VNĐ)\n🆔 **ID đơn hàng**: {order_ids}`,
    },
    {
        key: 'tg_tpl_order_user',
        label: 'Thông báo mua hàng thành công cho User',
        vars: '{domain}, {username}, {order_count}, {total_amount}, {discount_amount}, {coupon_code}, {order_ids}, {new_balance}, {ip}, {time}',
        defaultVal: `🎉 **Chúc mừng bạn, {username}!** 🎉\n\nCảm ơn bạn đã mua sắm tại {domain}. Đơn hàng của bạn đã được xác nhận thành công! 🛒\n\n**Thông tin đơn hàng:**\n- **Số lượng sản phẩm:** {order_count}\n- **Tổng số tiền:** {total_amount} VNĐ\n- **Giảm giá:** {discount_amount} VNĐ (Mã giảm giá: {coupon_code})\n- **Mã đơn hàng:** {order_ids}\n- **Thời gian đặt hàng:** {time}\n\n🔄 **Số dư tài khoản còn lại:** {new_balance} VNĐ\n🌐 **Địa chỉ IP:** {ip}\n\nChúc bạn có những trải nghiệm tuyệt vời cùng sản phẩm! ❤️`,
    },
    {
        key: 'tg_tpl_order_manual_admin',
        label: 'Thông báo đơn hàng ORDER cần xử lý cho Admin',
        vars: '{domain}, {username}, {order_count}, {total_amount}, {order_ids}, {order_details}, {ip}, {time}',
        defaultVal: `⏳ *ĐƠN HÀNG ORDER MỚI*\n\n👤 *Khách hàng:* {username}\n📦 *Số đơn ORDER:* {order_count}\n💰 *Tổng tiền:* {total_amount}\n📋 *Mã đơn:* {order_ids}\n\n📝 *Chi tiết:*\n{order_details}\n\n⚠️ Vui lòng xử lý đơn hàng!\n🌐 {domain}\n🕐 {time} | 📍 {ip}`,
    },
    {
        key: 'tg_tpl_api_low_balance',
        label: 'Thông báo API hết tiền cho Admin',
        vars: '{domain}, {username}, {supplier_name}, {product_name}, {product_id}, {plan_id}, {pay}, {amount}, {ip}, {time}, {http_code}',
        defaultVal: `🚨 **CẢNH BÁO QUAN TRỌNG** 🚨\n\n📢 **Nhà cung cấp API**: *{supplier_name}*\n🛑 **Sản phẩm**: *{product_name}*\n🔍 **ID sản phẩm**: *{product_id}*\n📅 **Thời gian thông báo**: *{time}*\n💻 **Địa chỉ IP**: *{ip}*\n🆘 **Mã HTTP**: *{http_code}*\n\n⚠️ **Tình trạng**: Tài khoản API đã **hết tiền**!\n👉 **Số tiền cần nạp**: *{amount}*`,
    },
    {
        key: 'tg_tpl_api_error',
        label: 'Thông báo lỗi kết nối API cho Admin',
        vars: '{domain}, {username}, {supplier_name}, {product_name}, {product_id}, {plan_id}, {pay}, {amount}, {ip}, {time}, {http_code}',
        defaultVal: `🚨 *CẢNH BÁO LỖI KẾT NỐI* 🚨\n\nCó lỗi xảy ra khi kết nối đến API của nhà cung cấp *{supplier_name}*.\n\n🔹 *Mã lỗi HTTP:* \`{http_code}\`\n🔹 *Tài khoản:* \`{username}\`\n🔹 *Tên sản phẩm:* \`{product_name}\`\n🔹 *ID sản phẩm:* \`{product_id}\`\n🔹 *Kế hoạch:* \`{plan_id}\`\n🔹 *Số tiền:* \`{amount}\`\n🔹 *Địa chỉ IP:* \`{ip}\`\n🔹 *Thời gian:* \`{time}\``,
    },
    {
        key: 'tg_tpl_deposit_admin',
        label: 'Thông báo nạp tiền cho Admin',
        vars: '{domain}, {username}, {trans_id}, {method}, {amount}, {price}, {time}',
        defaultVal: `📢 **THÔNG BÁO GIAO DỊCH NẠP TIỀN MỚI**\n\n🕒 **Thời gian:** {time}\n👤 **Người dùng:** {username}\n💳 **Phương thức thanh toán:** {method}\n💰 **Số tiền nạp:** {amount}\n🔗 **Mã giao dịch:** {trans_id}\n🌐 **Tên miền:** {domain}`,
    },
    {
        key: 'tg_tpl_action_admin',
        label: 'Thông báo hành động cho Admin',
        vars: '{domain}, {username}, {action}, {ip}, {time}',
        defaultVal: '',
    },
    {
        key: 'tg_tpl_withdraw_admin',
        label: 'Thông báo rút số dư hoa hồng cho Admin',
        vars: '{domain}, {username}, {bank}, {account_number}, {account_name}, {amount}, {ip}, {time}',
        defaultVal: `🎉 **Yêu cầu rút hoa hồng mới** 🎉\n\n🔹 **Tài khoản:** {username}\n🔹 **Số tiền rút:** {amount} VND\n🔹 **Ngân hàng:** {bank}\n🔹 **Số tài khoản:** {account_number}\n🔹 **Tên tài khoản:** {account_name}\n🔹 **Thời gian yêu cầu:** {time}\n🔹 **Địa chỉ IP:** {ip}\n🌐 **Tên miền:** {domain}`,
    },
    {
        key: 'tg_tpl_ticket_new_admin',
        label: 'Thông báo khi có ticket mới cho Admin',
        vars: '{domain}, {username}, {subject}, {content}, {status}, {category}, {quantity}, {ip}, {time}, {device}',
        defaultVal: `📩 Yêu cầu hỗ trợ mới từ {username}`,
    },
    {
        key: 'tg_tpl_ticket_reply_admin',
        label: 'Thông báo khi User trả lời ticket cho Admin',
        vars: '{domain}, {username}, {subject}, {message}, {category}, {ip}, {time}, {device}',
        defaultVal: `User {username} đã reply ticket của bạn. Subject: {subject} - Content: {content} - Status: {status} - Category: {category} - Quantity: {quantity} - IP: {ip} - Time: {time} - Device: {device} - Order ID: {order_id}`,
    },
    {
        key: 'tg_tpl_login_user',
        label: 'Thông báo đăng nhập cho User',
        vars: '{domain}, {username}, {ip}, {device}, {time}',
        defaultVal: `🎉 Chào mừng bạn, {username}! 🎉\n\nBạn đã đăng nhập thành công vào hệ thống **{domain}**.\n\n🕒 **Thời gian:** {time}\n💻 **Thiết bị:** {device}\n🌐 **Địa chỉ IP:** {ip}`,
    },
    {
        key: 'tg_tpl_ticket_reply_user',
        label: 'Thông báo khi Admin reply ticket cho User',
        vars: '{username}, {subject}, {message}, {time}',
        defaultVal: `Admin đã reply ticket của bạn. Subject: {subject} - Content: {content} - Status: {status} - Category: {category} - Quantity: {quantity} - IP: {ip} - Time: {time} - Device: {device}`,
    },
    {
        key: 'tg_tpl_review_admin',
        label: 'Thông báo đánh giá sản phẩm mới cho Admin',
        vars: '{domain}, {username}, {product_name}, {rating}, {stars}, {title}, {content}, {time}',
        defaultVal: `📢 **Thông báo đánh giá sản phẩm mới**\n\n🔹 **Tên sản phẩm:** {product_name}\n🔹 **Người đánh giá:** {username}\n🔹 **Số sao:** {stars} ⭐\n🔹 **Tiêu đề đánh giá:** {title}\n🔹 **Nội dung đánh giá:** 📝 {content}\n🔹 **Thời gian đánh giá:** {time}\n\nVui lòng xem xét và duyệt đánh giá này!`,
    },
];

type TabId = (typeof tabs)[number]['id'];

interface CheckLiveApiRow {
    id: number;
    name: string;
    method: 'GET' | 'POST';
    url: string;
    headers?: string | null;
    body?: string | null;
    live_keyword: string;
    timeout: number;
    status: boolean;
}

export default function AdminSettings({
    settings,
    checkLiveApis = [],
}: {
    settings: Record<string, string>;
    checkLiveApis?: CheckLiveApiRow[];
}) {
    const [tab, setTab] = useState<TabId>('general');
    const [apiModalOpen, setApiModalOpen] = useState(false);

    const apiForm = useForm({
        name: '',
        method: 'GET',
        url: '',
        headers: '',
        body: '',
        live_keyword: 'live',
        timeout: '10',
    });

    const submitNewApi = (e: React.FormEvent) => {
        e.preventDefault();
        apiForm.post('/admin/check-live-apis', {
            preserveScroll: true,
            onSuccess: () => { setApiModalOpen(false); apiForm.reset(); },
        });
    };

    const exportApiJson = (api: CheckLiveApiRow) => {
        const payload = JSON.stringify(api, null, 2);
        navigator.clipboard.writeText(payload);
        toast.success(`Đã sao chép JSON của API "${api.name}"!`);
    };

    const tgDefaults = Object.fromEntries(
        TELEGRAM_TEMPLATES.map((t) => [t.key, settings[t.key] ?? t.defaultVal])
    );

    const form = useForm<Record<string, string>>({
        // General
        site_name: settings.site_name || 'ShopKey.vn',
        site_tagline: settings.site_tagline || '',
        site_description: settings.site_description || '',
        site_keywords: settings.site_keywords || '',
        contact_email: settings.contact_email || '',
        contact_phone: settings.contact_phone || '',
        contact_address: settings.contact_address || '',
        contact_zalo: settings.contact_zalo || '',
        contact_telegram: settings.contact_telegram || '',
        maintenance_mode: settings.maintenance_mode || '0',
        // Theme
        logo_light: settings.logo_light || '',
        logo_dark: settings.logo_dark || '',
        favicon: settings.favicon || '',
        og_image: settings.og_image || '',
        // Color
        primary_color: settings.primary_color || '#405189',
        accent_color: settings.accent_color || '#0ab39c',
        default_theme: settings.default_theme || 'light',
        // ShopKey
        login_required_to_view: settings.login_required_to_view || '0',
        show_sold_count: settings.show_sold_count || '1',
        affiliate_rate: settings.affiliate_rate || '5',
        affiliate_min_withdraw: settings.affiliate_min_withdraw || '100000',
        affiliate_cookie_days: settings.affiliate_cookie_days || '30',
        transfer_prefix: settings.transfer_prefix || 'SHOPKEY',
        min_deposit: settings.min_deposit || '10000',
        max_deposit: settings.max_deposit || '100000000',
        // Connection (All 6 ShopKey PHP services)
        smtp_status: settings.smtp_status || '0',
        smtp_host: settings.smtp_host || '',
        smtp_port: settings.smtp_port || '587',
        smtp_encryption: settings.smtp_encryption || 'tls',
        smtp_user: settings.smtp_user || '',
        smtp_pass: settings.smtp_pass || '',
        telegram_status: settings.telegram_status || '0',
        telegram_bot_token: settings.telegram_bot_token || '',
        telegram_chat_id: settings.telegram_chat_id || '',
        telegram_bot_username: settings.telegram_bot_username || '',
        telegram_url: settings.telegram_url || '',
        telegram_webhook_secret: settings.telegram_webhook_secret || '',
        google_login_status: settings.google_login_status || '0',
        google_client_id: settings.google_client_id || '',
        google_client_secret: settings.google_client_secret || '',
        chatgpt_api_key: settings.chatgpt_api_key || '',
        chatgpt_model: settings.chatgpt_model || 'gpt-4o-mini',
        google_analytics_status: settings.google_analytics_status || '0',
        google_analytics_id: settings.google_analytics_id || '',
        google_ads_status: settings.google_ads_status || '0',
        google_ads_id: settings.google_ads_id || '',
        // Notification
        notice_home: settings.notice_home || '',
        notice_popup: settings.notice_popup || '',
        notice_recharge: settings.notice_recharge || '',
        // Full 13 Telegram Templates
        ...tgDefaults,
        // Mail Templates
        mail_welcome_subject: settings.mail_welcome_subject || 'Chào mừng bạn đến với {site_name}',
        mail_order_subject: settings.mail_order_subject || 'Xác nhận đơn hàng #{trans_id}',
        // Security
        recaptcha_status: settings.recaptcha_status || '0',
        max_login_attempts: settings.max_login_attempts || '5',
        ban_duration_minutes: settings.ban_duration_minutes || '15',
        require_2fa_admin: settings.require_2fa_admin || '0',
        // Widget
        header_script: settings.header_script || '',
        footer_script: settings.footer_script || '',
        chat_widget_url: settings.chat_widget_url || '',
        // Homepage
        home_show_sliders: settings.home_show_sliders || '1',
        home_show_banners: settings.home_show_banners || '1',
        home_show_sidebar_banners: settings.home_show_sidebar_banners || '0',
        home_show_flashsale: settings.home_show_flashsale || '1',
        home_show_categories: settings.home_show_categories || '1',
        home_show_featured: settings.home_show_featured || '1',
        home_show_bestselling: settings.home_show_bestselling || '1',
        home_show_blogs: settings.home_show_blogs || '1',
        // Telegram Shop
        tg_shop_status: settings.tg_shop_status || '0',
        tg_shop_token: settings.tg_shop_token || '',
        tg_shop_username: settings.tg_shop_username || '',
        tg_shop_welcome: settings.tg_shop_welcome || 'Chào mừng bạn đến với ShopKey Bot! Chọn danh mục bên dưới để mua hàng tự động 24/7.',
        tg_shop_support: settings.tg_shop_support || '',
        // Banner & Slider
        banner_sidebar_status: settings.banner_sidebar_status || '0',
        slider_autoplay_ms: settings.slider_autoplay_ms || '5500',
        // Check live
        check_live_status: settings.check_live_status || '0',
        check_live_api_url: settings.check_live_api_url || '',
        check_live_timeout: settings.check_live_timeout || '10',
        // Other
        status_demo: settings.status_demo || '0',
        debug_auto_bank: settings.debug_auto_bank || '0',
        status_update: settings.status_update || '1',
        timezone: settings.timezone || 'Asia/Ho_Chi_Minh',
        date_format: settings.date_format || 'd/m/Y H:i',
        // Cron
        cron_key: settings.cron_key || 'sk_cron_2027',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/settings', { preserveScroll: true });
    };

    const copyText = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('Đã sao chép!');
    };

    const origin = typeof window !== 'undefined' ? window.location.origin : '';

    return (
        <AdminLayout title="Cài đặt hệ thống">
            <Head title="Admin - Cài đặt hệ thống" />
            <div className="grid gap-5 lg:grid-cols-[240px_1fr] items-start">
                {/* Clean Vertical Settings Sidebar (instead of cramped wrapped horizontal pills) */}
                <Card className="p-2 lg:sticky lg:top-[76px] max-h-[calc(100vh-96px)] overflow-y-auto scrollbar-none">
                    <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        Mục cài đặt (17)
                    </div>
                    <nav className="flex flex-row lg:flex-col gap-0.5 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0">
                        {tabs.map((t) => {
                            const Icon = t.icon;
                            const active = tab === t.id;
                            return (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setTab(t.id)}
                                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-all cursor-pointer text-left ${
                                        active
                                            ? 'bg-[#845adf] text-white shadow-xs'
                                            : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                                    }`}
                                >
                                    <Icon className="size-4 shrink-0" />
                                    <span className="truncate">{t.label}</span>
                                </button>
                            );
                        })}
                    </nav>
                </Card>

                <form onSubmit={submit} className="min-w-0">
                    <Card>
                        <CardHeader className="flex-row items-center justify-between border-b border-border pb-4">
                            <div>
                                <CardTitle>{tabs.find((x) => x.id === tab)?.label}</CardTitle>
                                <CardDescription className="mt-1">Thay đổi sẽ được áp dụng ngay sau khi nhấn Lưu cài đặt.</CardDescription>
                            </div>
                            <Button type="submit" disabled={form.processing} className="bg-[#845adf] hover:bg-[#6d42d4] text-white">
                                <Save className="size-4" /> Lưu cài đặt
                            </Button>
                        </CardHeader>

                        <CardContent className="pt-6 space-y-5">
                            {tab === 'general' && (
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-1.5"><Label>Tên website (Title)</Label><Input value={form.data.site_name} onChange={(e) => form.setData('site_name', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Khẩu hiệu (Tagline)</Label><Input value={form.data.site_tagline} onChange={(e) => form.setData('site_tagline', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Email liên hệ</Label><Input value={form.data.contact_email} onChange={(e) => form.setData('contact_email', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Hotline / Số điện thoại</Label><Input value={form.data.contact_phone} onChange={(e) => form.setData('contact_phone', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Link Zalo</Label><Input value={form.data.contact_zalo} onChange={(e) => form.setData('contact_zalo', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Link Telegram</Label><Input value={form.data.contact_telegram} onChange={(e) => form.setData('contact_telegram', e.target.value)} /></div>
                                    <div className="space-y-1.5 md:col-span-2"><Label>Địa chỉ</Label><Input value={form.data.contact_address} onChange={(e) => form.setData('contact_address', e.target.value)} /></div>
                                    <div className="space-y-1.5 md:col-span-2"><Label>Mô tả SEO (Description)</Label><Textarea value={form.data.site_description} onChange={(e) => form.setData('site_description', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Từ khóa SEO (Keywords)</Label><Input value={form.data.site_keywords} onChange={(e) => form.setData('site_keywords', e.target.value)} /></div>
                                    <div className="space-y-1.5">
                                        <Label>Chế độ bảo trì</Label>
                                        <SelectNative value={form.data.maintenance_mode} onChange={(e) => form.setData('maintenance_mode', e.target.value)}>
                                            <option value="0">Tắt (Website hoạt động bình thường)</option>
                                            <option value="1">Bật (Chỉ Admin truy cập được)</option>
                                        </SelectNative>
                                    </div>
                                </div>
                            )}

                            {tab === 'theme' && (
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-1.5"><Label>URL Logo sáng (Light)</Label><Input placeholder="https://..." value={form.data.logo_light} onChange={(e) => form.setData('logo_light', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>URL Logo tối (Dark)</Label><Input placeholder="https://..." value={form.data.logo_dark} onChange={(e) => form.setData('logo_dark', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>URL Favicon</Label><Input placeholder="https://..." value={form.data.favicon} onChange={(e) => form.setData('favicon', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>URL Ảnh chia sẻ (OG Image)</Label><Input placeholder="https://..." value={form.data.og_image} onChange={(e) => form.setData('og_image', e.target.value)} /></div>
                                    <div className="md:col-span-2 text-xs text-muted-foreground">
                                        Mẹo: Tải ảnh lên tại{' '}
                                        <Link href="/admin/media-library" className="text-[#845adf] font-semibold hover:underline">
                                            Thư viện ảnh (Media Library)
                                        </Link>{' '}
                                        rồi dán URL vào đây.
                                    </div>
                                </div>
                            )}

                            {tab === 'color' && (
                                <div className="grid gap-4 md:grid-cols-3">
                                    <div className="space-y-1.5">
                                        <Label>Màu chủ đạo (--primary)</Label>
                                        <div className="flex gap-2">
                                            <input type="color" value={form.data.primary_color} onChange={(e) => form.setData('primary_color', e.target.value)} className="h-9 w-12 rounded border border-input cursor-pointer" />
                                            <Input value={form.data.primary_color} onChange={(e) => form.setData('primary_color', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Màu nhấn (--primary1)</Label>
                                        <div className="flex gap-2">
                                            <input type="color" value={form.data.accent_color} onChange={(e) => form.setData('accent_color', e.target.value)} className="h-9 w-12 rounded border border-input cursor-pointer" />
                                            <Input value={form.data.accent_color} onChange={(e) => form.setData('accent_color', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Giao diện mặc định</Label>
                                        <SelectNative value={form.data.default_theme} onChange={(e) => form.setData('default_theme', e.target.value)}>
                                            <option value="light">Sáng (Light Mode)</option>
                                            <option value="dark">Tối (Dark Mode)</option>
                                        </SelectNative>
                                    </div>
                                </div>
                            )}

                            {tab === 'shopkey' && (
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label>Bắt buộc đăng nhập để xem sản phẩm</Label>
                                        <SelectNative value={form.data.login_required_to_view} onChange={(e) => form.setData('login_required_to_view', e.target.value)}>
                                            <option value="0">Tắt (Ai cũng xem được)</option>
                                            <option value="1">Bật (Phải đăng nhập)</option>
                                        </SelectNative>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Hiển thị số lượng đã bán</Label>
                                        <SelectNative value={form.data.show_sold_count} onChange={(e) => form.setData('show_sold_count', e.target.value)}>
                                            <option value="1">Bật</option>
                                            <option value="0">Tắt</option>
                                        </SelectNative>
                                    </div>
                                    <div className="space-y-1.5"><Label>Tiền tố nội dung nạp tiền</Label><Input value={form.data.transfer_prefix} onChange={(e) => form.setData('transfer_prefix', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Số ngày lưu Cookie Affiliate</Label><Input type="number" value={form.data.affiliate_cookie_days} onChange={(e) => form.setData('affiliate_cookie_days', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Hoa hồng Affiliate (%)</Label><Input type="number" value={form.data.affiliate_rate} onChange={(e) => form.setData('affiliate_rate', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Rút hoa hồng tối thiểu (VNĐ)</Label><Input type="number" value={form.data.affiliate_min_withdraw} onChange={(e) => form.setData('affiliate_min_withdraw', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Nạp tiền tối thiểu (VNĐ)</Label><Input type="number" value={form.data.min_deposit} onChange={(e) => form.setData('min_deposit', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Nạp tiền tối đa (VNĐ)</Label><Input type="number" value={form.data.max_deposit} onChange={(e) => form.setData('max_deposit', e.target.value)} /></div>
                                </div>
                            )}

                            {tab === 'connection' && (
                                <div className="grid gap-5 lg:grid-cols-2">
                                    {/* 1. SMTP Mail */}
                                    <div className="overflow-hidden rounded-xl border border-border">
                                        <div className="bg-[#405189] px-4 py-2.5 text-sm font-semibold text-white">
                                            1. Cấu hình SMTP Mail
                                        </div>
                                        <div className="grid gap-3 p-4 sm:grid-cols-2">
                                            <div className="space-y-1">
                                                <Label>Trạng thái</Label>
                                                <SelectNative value={form.data.smtp_status} onChange={(e) => form.setData('smtp_status', e.target.value)}>
                                                    <option value="0">Tắt</option>
                                                    <option value="1">Bật</option>
                                                </SelectNative>
                                            </div>
                                            <div className="space-y-1">
                                                <Label>Mã hóa</Label>
                                                <SelectNative value={form.data.smtp_encryption} onChange={(e) => form.setData('smtp_encryption', e.target.value)}>
                                                    <option value="tls">TLS</option>
                                                    <option value="ssl">SSL</option>
                                                </SelectNative>
                                            </div>
                                            <div className="space-y-1"><Label>SMTP Host</Label><Input placeholder="smtp.gmail.com" value={form.data.smtp_host} onChange={(e) => form.setData('smtp_host', e.target.value)} /></div>
                                            <div className="space-y-1"><Label>SMTP Port</Label><Input value={form.data.smtp_port} onChange={(e) => form.setData('smtp_port', e.target.value)} /></div>
                                            <div className="space-y-1 sm:col-span-2"><Label>SMTP Email</Label><Input value={form.data.smtp_user} onChange={(e) => form.setData('smtp_user', e.target.value)} /></div>
                                            <div className="space-y-1 sm:col-span-2"><Label>SMTP App Password</Label><Input type="password" value={form.data.smtp_pass} onChange={(e) => form.setData('smtp_pass', e.target.value)} /></div>
                                        </div>
                                    </div>

                                    {/* 2. Telegram Bot */}
                                    <div className="overflow-hidden rounded-xl border border-border">
                                        <div className="bg-[#0088cc] px-4 py-2.5 text-sm font-semibold text-white">
                                            2. Telegram Bot & Webhook
                                        </div>
                                        <div className="grid gap-3 p-4 sm:grid-cols-2">
                                            <div className="space-y-1">
                                                <Label>Trạng thái</Label>
                                                <SelectNative value={form.data.telegram_status} onChange={(e) => form.setData('telegram_status', e.target.value)}>
                                                    <option value="0">Tắt</option>
                                                    <option value="1">Bật</option>
                                                </SelectNative>
                                            </div>
                                            <div className="space-y-1"><Label>Bot Username</Label><Input placeholder="@shopkey_bot" value={form.data.telegram_bot_username} onChange={(e) => form.setData('telegram_bot_username', e.target.value)} /></div>
                                            <div className="space-y-1 sm:col-span-2"><Label>Telegram Bot Token</Label><Input value={form.data.telegram_bot_token} onChange={(e) => form.setData('telegram_bot_token', e.target.value)} /></div>
                                            <div className="space-y-1"><Label>Admin Chat ID</Label><Input value={form.data.telegram_chat_id} onChange={(e) => form.setData('telegram_chat_id', e.target.value)} /></div>
                                            <div className="space-y-1"><Label>Webhook Secret</Label><Input value={form.data.telegram_webhook_secret} onChange={(e) => form.setData('telegram_webhook_secret', e.target.value)} /></div>
                                            <div className="space-y-1 sm:col-span-2"><Label>Link nhóm / kênh Telegram</Label><Input placeholder="https://t.me/..." value={form.data.telegram_url} onChange={(e) => form.setData('telegram_url', e.target.value)} /></div>
                                        </div>
                                    </div>

                                    {/* 3. Google Login */}
                                    <div className="overflow-hidden rounded-xl border border-border">
                                        <div className="bg-[#dc2626] px-4 py-2.5 text-sm font-semibold text-white">
                                            3. Đăng nhập Google (OAuth 2.0)
                                        </div>
                                        <div className="grid gap-3 p-4">
                                            <div className="space-y-1">
                                                <Label>Trạng thái</Label>
                                                <SelectNative value={form.data.google_login_status} onChange={(e) => form.setData('google_login_status', e.target.value)}>
                                                    <option value="0">Tắt</option>
                                                    <option value="1">Bật</option>
                                                </SelectNative>
                                            </div>
                                            <div className="space-y-1"><Label>Google Client ID</Label><Input value={form.data.google_client_id} onChange={(e) => form.setData('google_client_id', e.target.value)} /></div>
                                            <div className="space-y-1"><Label>Google Client Secret</Label><Input type="password" value={form.data.google_client_secret} onChange={(e) => form.setData('google_client_secret', e.target.value)} /></div>
                                        </div>
                                    </div>

                                    {/* 4. ChatGPT / OpenAI API */}
                                    <div className="overflow-hidden rounded-xl border border-border">
                                        <div className="bg-[#0ab39c] px-4 py-2.5 text-sm font-semibold text-white">
                                            4. ChatGPT / OpenAI API (AI Assistant)
                                        </div>
                                        <div className="grid gap-3 p-4">
                                            <div className="space-y-1"><Label>OpenAI API Key</Label><Input type="password" placeholder="sk-..." value={form.data.chatgpt_api_key} onChange={(e) => form.setData('chatgpt_api_key', e.target.value)} /></div>
                                            <div className="space-y-1">
                                                <Label>Model AI</Label>
                                                <SelectNative value={form.data.chatgpt_model} onChange={(e) => form.setData('chatgpt_model', e.target.value)}>
                                                    <option value="gpt-4o-mini">gpt-4o-mini</option>
                                                    <option value="gpt-4o">gpt-4o</option>
                                                    <option value="gpt-4.1-mini">gpt-4.1-mini</option>
                                                </SelectNative>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 5. Google Analytics */}
                                    <div className="overflow-hidden rounded-xl border border-border">
                                        <div className="bg-[#f59e0b] px-4 py-2.5 text-sm font-semibold text-white">
                                            5. Google Analytics (GA4)
                                        </div>
                                        <div className="grid gap-3 p-4">
                                            <div className="space-y-1">
                                                <Label>Trạng thái</Label>
                                                <SelectNative value={form.data.google_analytics_status} onChange={(e) => form.setData('google_analytics_status', e.target.value)}>
                                                    <option value="0">Tắt</option>
                                                    <option value="1">Bật</option>
                                                </SelectNative>
                                            </div>
                                            <div className="space-y-1"><Label>Measurement ID (VD: G-XXXXXXXXXX)</Label><Input value={form.data.google_analytics_id} onChange={(e) => form.setData('google_analytics_id', e.target.value)} /></div>
                                        </div>
                                    </div>

                                    {/* 6. Google Ads */}
                                    <div className="overflow-hidden rounded-xl border border-border">
                                        <div className="bg-[#845adf] px-4 py-2.5 text-sm font-semibold text-white">
                                            6. Google Ads Tracking
                                        </div>
                                        <div className="grid gap-3 p-4">
                                            <div className="space-y-1">
                                                <Label>Trạng thái</Label>
                                                <SelectNative value={form.data.google_ads_status} onChange={(e) => form.setData('google_ads_status', e.target.value)}>
                                                    <option value="0">Tắt</option>
                                                    <option value="1">Bật</option>
                                                </SelectNative>
                                            </div>
                                            <div className="space-y-1"><Label>Google Ads ID (VD: AW-XXXXXXXXX)</Label><Input value={form.data.google_ads_id} onChange={(e) => form.setData('google_ads_id', e.target.value)} /></div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {tab === 'notification' && (
                                <div className="space-y-4">
                                    <div className="space-y-1.5"><Label>Thông báo thanh chạy trang chủ</Label><Textarea rows={3} value={form.data.notice_home} onChange={(e) => form.setData('notice_home', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Thông báo Popup trang chủ (HTML)</Label><Textarea rows={3} value={form.data.notice_popup} onChange={(e) => form.setData('notice_popup', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Lưu ý tại trang nạp tiền</Label><Textarea rows={3} value={form.data.notice_recharge} onChange={(e) => form.setData('notice_recharge', e.target.value)} /></div>
                                </div>
                            )}

                            {tab === 'telegram-template' && (
                                <div className="space-y-5">
                                    <div className="rounded-lg border border-sky-200 bg-sky-50 dark:bg-sky-950/20 dark:border-sky-900 px-4 py-2.5 text-xs text-sky-800 dark:text-sky-300">
                                        <strong>Lưu ý:</strong> Để mặc định nếu bạn không có nhu cầu tùy chỉnh. Xóa toàn bộ nội dung trong ô nếu không muốn bật thông báo.
                                    </div>
                                    <div className="space-y-5">
                                        {TELEGRAM_TEMPLATES.map((tpl) => (
                                            <div key={tpl.key} className="space-y-1.5 rounded-lg border border-border p-4 bg-muted/20">
                                                <Label className="text-sm font-semibold">{tpl.label}</Label>
                                                <Textarea
                                                    rows={tpl.defaultVal.includes('\n') ? 6 : 2}
                                                    placeholder="Nhập nội dung thông báo..."
                                                    className="font-mono text-xs bg-background"
                                                    value={form.data[tpl.key] ?? ''}
                                                    onChange={(e) => form.setData(tpl.key, e.target.value)}
                                                />
                                                <div className="text-[11px] text-muted-foreground">
                                                    <strong>Biến sử dụng:</strong>{' '}
                                                    <span className="font-mono text-[#845adf]">{tpl.vars}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {tab === 'mail-template' && (
                                <div className="space-y-4">
                                    <div className="space-y-1.5"><Label>Tiêu đề email chào mừng</Label><Input value={form.data.mail_welcome_subject} onChange={(e) => form.setData('mail_welcome_subject', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Tiêu đề email xác nhận đơn hàng</Label><Input value={form.data.mail_order_subject} onChange={(e) => form.setData('mail_order_subject', e.target.value)} /></div>
                                </div>
                            )}

                            {tab === 'security' && (
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label>Bật Google reCAPTCHA</Label>
                                        <SelectNative value={form.data.recaptcha_status} onChange={(e) => form.setData('recaptcha_status', e.target.value)}>
                                            <option value="0">Tắt</option>
                                            <option value="1">Bật</option>
                                        </SelectNative>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Yêu cầu 2FA cho Admin</Label>
                                        <SelectNative value={form.data.require_2fa_admin} onChange={(e) => form.setData('require_2fa_admin', e.target.value)}>
                                            <option value="0">Tắt</option>
                                            <option value="1">Bật</option>
                                        </SelectNative>
                                    </div>
                                    <div className="space-y-1.5"><Label>Số lần đăng nhập sai tối đa</Label><Input type="number" value={form.data.max_login_attempts} onChange={(e) => form.setData('max_login_attempts', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Thời gian khóa tạm (phút)</Label><Input type="number" value={form.data.ban_duration_minutes} onChange={(e) => form.setData('ban_duration_minutes', e.target.value)} /></div>
                                </div>
                            )}

                            {tab === 'widget' && (
                                <div className="space-y-4">
                                    <div className="space-y-1.5"><Label>Script chèn vào &lt;head&gt; (Google Analytics, Pixel...)</Label><Textarea rows={4} className="font-mono text-xs" value={form.data.header_script} onChange={(e) => form.setData('header_script', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>Script chèn cuối &lt;body&gt; (Livechat, Tawk.to...)</Label><Textarea rows={4} className="font-mono text-xs" value={form.data.footer_script} onChange={(e) => form.setData('footer_script', e.target.value)} /></div>
                                    <div className="space-y-1.5"><Label>URL nút chat nổi (Zalo / Messenger)</Label><Input value={form.data.chat_widget_url} onChange={(e) => form.setData('chat_widget_url', e.target.value)} /></div>
                                </div>
                            )}

                            {tab === 'homepage' && (
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    {[
                                        { key: 'home_show_sliders', label: 'Hiển thị Slider chính' },
                                        { key: 'home_show_banners', label: 'Hiển thị Banner dưới slider' },
                                        { key: 'home_show_sidebar_banners', label: 'Banner cố định 2 bên' },
                                        { key: 'home_show_flashsale', label: 'Khối Flash Sale' },
                                        { key: 'home_show_categories', label: 'Lưới Danh mục sản phẩm' },
                                        { key: 'home_show_featured', label: 'Sản phẩm nổi bật' },
                                        { key: 'home_show_bestselling', label: 'Sản phẩm bán chạy' },
                                        { key: 'home_show_blogs', label: 'Bài viết / Tin tức mới' },
                                    ].map((opt) => (
                                        <div key={opt.key} className="space-y-1.5 rounded-lg border border-border p-3 bg-muted/20">
                                            <Label className="text-xs font-semibold">{opt.label}</Label>
                                            <SelectNative value={form.data[opt.key]} onChange={(e) => form.setData(opt.key, e.target.value)}>
                                                <option value="1">Hiển thị</option>
                                                <option value="0">Ẩn</option>
                                            </SelectNative>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {tab === 'telegram-shop' && (
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label>Trạng thái Bot bán hàng Telegram</Label>
                                        <SelectNative value={form.data.tg_shop_status} onChange={(e) => form.setData('tg_shop_status', e.target.value)}>
                                            <option value="0">Tắt</option>
                                            <option value="1">Bật</option>
                                        </SelectNative>
                                    </div>
                                    <div className="space-y-1.5"><Label>Username Bot</Label><Input placeholder="@shopkey_shop_bot" value={form.data.tg_shop_username} onChange={(e) => form.setData('tg_shop_username', e.target.value)} /></div>
                                    <div className="space-y-1.5 md:col-span-2"><Label>Bot Token (từ @BotFather)</Label><Input value={form.data.tg_shop_token} onChange={(e) => form.setData('tg_shop_token', e.target.value)} /></div>
                                    <div className="space-y-1.5 md:col-span-2"><Label>Lời chào khi khách /start</Label><Textarea rows={3} value={form.data.tg_shop_welcome} onChange={(e) => form.setData('tg_shop_welcome', e.target.value)} /></div>
                                    <div className="space-y-1.5 md:col-span-2"><Label>Liên hệ hỗ trợ trong Bot</Label><Input placeholder="https://t.me/admin" value={form.data.tg_shop_support} onChange={(e) => form.setData('tg_shop_support', e.target.value)} /></div>
                                </div>
                            )}

                            {tab === 'banners' && (
                                <div className="space-y-4">
                                    <div className="space-y-1.5 max-w-xs">
                                        <Label>Banner cố định 2 bên màn hình</Label>
                                        <SelectNative value={form.data.banner_sidebar_status} onChange={(e) => form.setData('banner_sidebar_status', e.target.value)}>
                                            <option value="0">Tắt</option>
                                            <option value="1">Bật</option>
                                        </SelectNative>
                                    </div>
                                    <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm">
                                        Quản lý danh sách ảnh banner & slider trực tiếp tại{' '}
                                        <Link href="/admin/sliders" className="font-semibold text-[#845adf] hover:underline">
                                            Sliders & Banner →
                                        </Link>
                                    </div>
                                </div>
                            )}

                            {tab === 'sliders' && (
                                <div className="space-y-4">
                                    <div className="space-y-1.5 max-w-xs">
                                        <Label>Thời gian tự chuyển slide (ms)</Label>
                                        <Input type="number" min={1000} step={500} value={form.data.slider_autoplay_ms} onChange={(e) => form.setData('slider_autoplay_ms', e.target.value)} />
                                    </div>
                                    <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm">
                                        Thêm/xóa ảnh slider trang chủ tại{' '}
                                        <Link href="/admin/sliders" className="font-semibold text-[#845adf] hover:underline">
                                            Quản lý Sliders →
                                        </Link>
                                    </div>
                                </div>
                            )}

                            {tab === 'check-live' && (
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-base font-bold">Check live tài khoản</h3>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Cấu hình API kiểm tra trạng thái sống/chết của tài khoản trong kho hàng giao ngay. Hệ thống sẽ tự động chuyển tài khoản Die sang trạng thái không bán được.
                                        </p>
                                    </div>

                                    {/* Cấu hình chung */}
                                    <div className="rounded-xl border border-border p-4 space-y-4 bg-muted/20">
                                        <div className="font-semibold text-sm">Cấu hình chung</div>
                                        <div className="grid gap-4 md:grid-cols-3">
                                            <div className="space-y-1.5">
                                                <Label>Trạng thái cron</Label>
                                                <SelectNative value={form.data.check_live_status} onChange={(e) => form.setData('check_live_status', e.target.value)}>
                                                    <option value="0">Tắt</option>
                                                    <option value="1">Bật</option>
                                                </SelectNative>
                                                <p className="text-[11px] text-muted-foreground">Tắt sẽ dừng toàn bộ kiểm tra (mọi API).</p>
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label>Lần chạy cron gần nhất</Label>
                                                <div className="h-9 flex items-center rounded-lg border border-border bg-background px-3 text-xs">
                                                    {settings.check_live_last_run ? (
                                                        <Badge variant="success">{settings.check_live_last_run}</Badge>
                                                    ) : (
                                                        <span className="text-muted-foreground">Chưa có lần chạy</span>
                                                    )}
                                                </div>
                                                <p className="text-[11px] text-muted-foreground">Cập nhật sau mỗi lần cron được gọi thành công.</p>
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label>Timeout mặc định (giây)</Label>
                                                <Input type="number" value={form.data.check_live_timeout} onChange={(e) => form.setData('check_live_timeout', e.target.value)} />
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label>URL Cron Job (đặt lịch mỗi 1 phút)</Label>
                                            <div className="flex gap-2">
                                                <Input
                                                    readOnly
                                                    className="font-mono text-xs bg-background"
                                                    value={`${origin}/cron/check-live-stock?key=${form.data.cron_key}`}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => copyText(`${origin}/cron/check-live-stock?key=${form.data.cron_key}`)}
                                                >
                                                    <Copy className="size-4" />
                                                </Button>
                                            </div>
                                            <p className="text-[11px] text-muted-foreground">
                                                Cấu hình trên hosting hoặc cron-job.org để chạy mỗi phút.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Danh sách API Check Live */}
                                    <div className="rounded-xl border border-border overflow-hidden">
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-4 py-3">
                                            <div>
                                                <div className="font-semibold text-sm">Danh sách API Check Live</div>
                                                <p className="text-[11px] text-muted-foreground">
                                                    Nhấn nút xuất JSON trên từng API để sao chép sang web khác. Áp dụng cho gói: Quản lý gói sản phẩm → Sửa gói → Check live.
                                                </p>
                                            </div>
                                            <Button type="button" size="sm" onClick={() => setApiModalOpen(true)}>
                                                <Plus className="size-4" /> Thêm API mới
                                            </Button>
                                        </div>

                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>ID</TableHead>
                                                    <TableHead>Tên API</TableHead>
                                                    <TableHead>Method</TableHead>
                                                    <TableHead>URL</TableHead>
                                                    <TableHead>Trạng thái</TableHead>
                                                    <TableHead className="text-right">Thao tác</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {checkLiveApis.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground text-sm">
                                                            Chưa có API check live nào, hãy nhấn <strong>"Thêm API mới"</strong> để bắt đầu.
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    checkLiveApis.map((api) => (
                                                        <TableRow key={api.id}>
                                                            <TableCell className="font-mono text-xs">#{api.id}</TableCell>
                                                            <TableCell className="font-semibold text-sm">{api.name}</TableCell>
                                                            <TableCell><Badge variant="outline">{api.method}</Badge></TableCell>
                                                            <TableCell className="font-mono text-xs max-w-xs truncate" title={api.url}>{api.url}</TableCell>
                                                            <TableCell>
                                                                <Badge variant={api.status ? 'success' : 'secondary'}>
                                                                    {api.status ? 'Bật' : 'Tắt'}
                                                                </Badge>
                                                            </TableCell>
                                                            <TableCell className="text-right space-x-1 whitespace-nowrap">
                                                                <Button type="button" variant="outline" size="icon" className="size-8" title="Xuất JSON" onClick={() => exportApiJson(api)}>
                                                                    <Download className="size-3.5" />
                                                                </Button>
                                                                <Button type="button" variant="outline" size="sm" onClick={() => router.post(`/admin/check-live-apis/${api.id}/toggle`, {}, { preserveScroll: true })}>
                                                                    {api.status ? 'Tắt' : 'Bật'}
                                                                </Button>
                                                                <Button type="button" variant="ghost" size="icon" className="size-8 text-destructive" onClick={() => router.delete(`/admin/check-live-apis/${api.id}`, { preserveScroll: true })}>
                                                                    <Trash2 className="size-3.5" />
                                                                </Button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            )}

                            {tab === 'other' && (
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label>Chế độ Demo (khóa sửa dữ liệu quan trọng)</Label>
                                        <SelectNative value={form.data.status_demo} onChange={(e) => form.setData('status_demo', e.target.value)}>
                                            <option value="0">Tắt</option>
                                            <option value="1">Bật</option>
                                        </SelectNative>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Debug Auto Bank</Label>
                                        <SelectNative value={form.data.debug_auto_bank} onChange={(e) => form.setData('debug_auto_bank', e.target.value)}>
                                            <option value="0">Tắt</option>
                                            <option value="1">Bật</option>
                                        </SelectNative>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Múi giờ (Timezone)</Label>
                                        <Input value={form.data.timezone} onChange={(e) => form.setData('timezone', e.target.value)} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label>Định dạng ngày giờ</Label>
                                        <Input value={form.data.date_format} onChange={(e) => form.setData('date_format', e.target.value)} />
                                    </div>
                                </div>
                            )}

                            {tab === 'cron-jobs' && (
                                <div className="space-y-4">
                                    <div className="space-y-1.5 max-w-md">
                                        <Label>Cron Secret Key</Label>
                                        <Input value={form.data.cron_key} onChange={(e) => form.setData('cron_key', e.target.value)} />
                                    </div>
                                    <div className="space-y-2.5 text-xs font-mono">
                                        {[
                                            { lbl: 'Laravel Scheduler (khuyến nghị 1 phút/lần)', cmd: '* * * * * php artisan schedule:run >> /dev/null 2>&1' },
                                            { lbl: 'Kiểm tra API sức khỏe', cmd: `${origin}/api/v1/health` },
                                            { lbl: 'Đồng bộ API nguồn (mẫu)', cmd: `${origin}/admin/suppliers` },
                                        ].map((c, i) => (
                                            <div key={i} className="rounded-lg border border-border bg-muted/40 p-3 flex items-center justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="font-sans text-[11px] font-semibold text-muted-foreground mb-1">{c.lbl}</div>
                                                    <div className="truncate">{c.cmd}</div>
                                                </div>
                                                <Button type="button" variant="outline" size="sm" onClick={() => copyText(c.cmd)}>
                                                    <Copy className="size-3.5" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </form>
            </div>

            {/* Modal Thêm API Check Live */}
            <Dialog open={apiModalOpen} onOpenChange={setApiModalOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Thêm API Check Live mới</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitNewApi} className="space-y-3">
                        <div className="space-y-1">
                            <Label>Tên API</Label>
                            <Input placeholder="VD: Check Live Facebook UID" value={apiForm.data.name} onChange={(e) => apiForm.setData('name', e.target.value)} required />
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-1">
                                <Label>Method</Label>
                                <SelectNative value={apiForm.data.method} onChange={(e) => apiForm.setData('method', e.target.value)}>
                                    <option value="GET">GET</option>
                                    <option value="POST">POST</option>
                                </SelectNative>
                            </div>
                            <div className="space-y-1 col-span-2">
                                <Label>URL API</Label>
                                <Input placeholder="https://api.example.com/check?uid={account}" value={apiForm.data.url} onChange={(e) => apiForm.setData('url', e.target.value)} required />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Từ khóa nhận diện Live</Label>
                                <Input placeholder="live" value={apiForm.data.live_keyword} onChange={(e) => apiForm.setData('live_keyword', e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <Label>Timeout (giây)</Label>
                                <Input type="number" value={apiForm.data.timeout} onChange={(e) => apiForm.setData('timeout', e.target.value)} />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label>Headers (JSON - tùy chọn)</Label>
                            <Textarea rows={2} className="font-mono text-xs" placeholder='{"Authorization": "Bearer ..."}' value={apiForm.data.headers} onChange={(e) => apiForm.setData('headers', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <Label>Body (POST - tùy chọn)</Label>
                            <Textarea rows={2} className="font-mono text-xs" value={apiForm.data.body} onChange={(e) => apiForm.setData('body', e.target.value)} />
                        </div>
                        <Button type="submit" className="w-full" disabled={apiForm.processing}>
                            Lưu API Check Live
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
