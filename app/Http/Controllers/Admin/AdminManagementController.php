<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AffiliateWithdrawal;
use App\Models\Bank;
use App\Models\BankInvoice;
use App\Models\Blog;
use App\Models\BlogCategory;
use App\Models\CheckLiveApi;
use App\Models\Coupon;
use App\Models\Setting;
use App\Models\Slider;
use App\Models\SupportTicket;
use App\Models\User;
use App\Services\OrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminManagementController extends Controller
{
    public function __construct(private OrderService $orderService) {}

    public function users(Request $request): Response
    {
        $query = User::withCount('orders')->latest();
        if ($request->filled('keyword')) {
            $kw = trim($request->query('keyword'));
            $query->where(fn ($q) => $q->where('name', 'like', "%{$kw}%")->orWhere('email', 'like', "%{$kw}%")->orWhere('username', 'like', "%{$kw}%"));
        }

        return Inertia::render('Admin/Users', [
            'users' => $query->paginate(15)->withQueryString(),
            'keyword' => $request->query('keyword', ''),
        ]);
    }

    public function adjustBalance(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'action' => ['required', 'in:credit,debit'],
            'amount' => ['required', 'numeric', 'min:1000'],
            'reason' => ['required', 'string', 'max:255'],
        ]);

        $delta = $data['action'] === 'credit' ? (float) $data['amount'] : -(float) $data['amount'];
        $this->orderService->adjustUserBalance(
            $user,
            $delta,
            $data['reason'],
            $data['action'] === 'credit' ? 'deposit' : 'admin_adjust'
        );

        return back()->with('success', "Đã điều chỉnh số dư cho {$user->username}.");
    }

    public function updateUser(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'role' => ['required', 'in:user,admin'],
            'is_banned' => ['boolean'],
        ]);

        $user->update($data);

        return back()->with('success', "Đã cập nhật trạng thái tài khoản {$user->username}.");
    }

    public function coupons(): Response
    {
        return Inertia::render('Admin/Coupons', [
            'coupons' => Coupon::latest()->get(),
        ]);
    }

    public function storeCoupon(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:50', 'unique:coupons,code'],
            'type' => ['required', 'in:percent,fixed'],
            'value' => ['required', 'numeric', 'min:1'],
            'min_order_amount' => ['nullable', 'numeric', 'min:0'],
            'max_discount' => ['nullable', 'numeric', 'min:0'],
            'max_uses' => ['nullable', 'integer', 'min:1'],
            'expires_at' => ['nullable', 'date'],
            'status' => ['boolean'],
        ]);

        $data['code'] = strtoupper(trim($data['code']));
        $data['min_order_amount'] = $data['min_order_amount'] ?? 0;
        Coupon::create($data);

        return back()->with('success', 'Đã tạo mã giảm giá!');
    }

    public function deleteCoupon(Coupon $coupon): RedirectResponse
    {
        $coupon->delete();

        return back()->with('success', 'Đã xóa mã giảm giá.');
    }

    public function deposits(Request $request): Response
    {
        $query = BankInvoice::with(['user:id,name,username,email', 'bank:id,short_name,bank_code'])->latest();

        if ($request->filled('user_id')) {
            $query->where('user_id', (int) $request->query('user_id'));
        }
        if ($request->filled('username')) {
            $un = trim((string) $request->query('username'));
            $query->whereHas('user', fn ($q) => $q->where('username', 'like', "%{$un}%"));
        }
        if ($request->filled('trans_id')) {
            $query->where('trans_id', 'like', '%'.trim((string) $request->query('trans_id')).'%');
        }
        if ($request->filled('bank')) {
            $bk = trim((string) $request->query('bank'));
            $query->whereHas('bank', fn ($q) => $q->where('short_name', 'like', "%{$bk}%")->orWhere('bank_code', 'like', "%{$bk}%"));
        }
        if ($request->filled('date')) {
            $query->whereDate('created_at', (string) $request->query('date'));
        }
        $range = (string) $request->query('range', 'all');
        if ($range === 'today') {
            $query->whereDate('created_at', today());
        } elseif ($range === 'week') {
            $query->where('created_at', '>=', now()->startOfWeek());
        } elseif ($range === 'month') {
            $query->whereMonth('created_at', now()->month)->whereYear('created_at', now()->year);
        }

        $perPage = in_array((int) $request->query('per_page', 10), [10, 20, 50, 100], true)
            ? (int) $request->query('per_page', 10)
            : 10;

        // Real monthly daily chart data
        $now = now();
        $daysInMonth = $now->daysInMonth;
        $dailyTotals = BankInvoice::where('status', 'completed')
            ->whereYear('created_at', $now->year)
            ->whereMonth('created_at', $now->month)
            ->selectRaw('DAY(created_at) as d, SUM(amount) as total')
            ->groupBy('d')
            ->pluck('total', 'd');

        $chartLabels = [];
        $chartValues = [];
        for ($d = 1; $d <= $daysInMonth; $d++) {
            $chartLabels[] = $d.'/'.$now->format('m/Y');
            $chartValues[] = (float) ($dailyTotals[$d] ?? 0);
        }

        $completedBase = BankInvoice::where('status', 'completed');
        $cronKey = \App\Models\Setting::getValue('acb_cron_key', '');
        if ($cronKey === '') {
            $cronKey = bin2hex(random_bytes(8));
            \App\Models\Setting::setValue('acb_cron_key', $cronKey);
        }

        return Inertia::render('Admin/Deposits', [
            'invoices' => $query->paginate($perPage)->withQueryString(),
            'banks' => Bank::all(),
            'monthLabel' => $now->format('m'),
            'stats' => [
                'all_time' => (float) (clone $completedBase)->sum('amount'),
                'this_month' => (float) (clone $completedBase)->whereYear('created_at', $now->year)->whereMonth('created_at', $now->month)->sum('amount'),
                'this_week' => (float) (clone $completedBase)->where('created_at', '>=', $now->copy()->startOfWeek())->sum('amount'),
                'today' => (float) (clone $completedBase)->whereDate('created_at', today())->sum('amount'),
            ],
            'chart' => [
                'labels' => $chartLabels,
                'values' => $chartValues,
            ],
            'filters' => [
                'user_id' => (string) $request->query('user_id', ''),
                'username' => (string) $request->query('username', ''),
                'trans_id' => (string) $request->query('trans_id', ''),
                'bank' => (string) $request->query('bank', ''),
                'date' => (string) $request->query('date', ''),
                'per_page' => (string) $perPage,
                'range' => $range,
            ],
            'acbConfig' => [
                'enabled' => \App\Models\Setting::getValue('acb_enabled', '0') === '1',
                'username' => \App\Models\Setting::getValue('acb_username', ''),
                'has_password' => \App\Models\Setting::getValue('acb_password', '') !== '',
                'account_number' => \App\Models\Setting::getValue('acb_account_number', ''),
                'client_id' => \App\Models\Setting::getValue('acb_client_id', ''),
                'cron_key' => $cronKey,
                'cron_url' => url('/cron/bank/acb?key='.$cronKey),
                'last_sync_at' => \App\Models\Setting::getValue('acb_last_sync_at', ''),
                'last_sync_msg' => \App\Models\Setting::getValue('acb_last_sync_msg', ''),
            ],
        ]);
    }

    public function saveAcbConfig(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'enabled' => ['boolean'],
            'username' => ['nullable', 'string', 'max:120'],
            'password' => ['nullable', 'string', 'max:120'],
            'account_number' => ['nullable', 'string', 'max:60'],
            'client_id' => ['nullable', 'string', 'max:160'],
            'cron_key' => ['nullable', 'string', 'max:64'],
        ]);

        \App\Models\Setting::setValue('acb_enabled', ($data['enabled'] ?? false) ? '1' : '0');
        \App\Models\Setting::setValue('acb_username', trim((string) ($data['username'] ?? '')));
        \App\Models\Setting::setValue('acb_account_number', trim((string) ($data['account_number'] ?? '')));
        \App\Models\Setting::setValue('acb_client_id', trim((string) ($data['client_id'] ?? '')));
        if (! empty($data['password'])) {
            \App\Models\Setting::setValue('acb_password', $data['password']);
        }
        if (! empty($data['cron_key'])) {
            \App\Models\Setting::setValue('acb_cron_key', trim($data['cron_key']));
        }

        return back()->with('success', 'Đã lưu cấu hình Auto Nạp ACB.');
    }

    public function testAcb(): RedirectResponse
    {
        try {
            $txs = app(\App\Services\AcbService::class)->getTransactions(5);

            return back()->with('success', 'Kết nối ACB thành công! Đã đọc được '.count($txs).' giao dịch gần nhất.');
        } catch (\Throwable $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function syncAcb(): RedirectResponse
    {
        try {
            $result = app(\App\Services\AcbService::class)->syncDeposits($this->orderService);

            return back()->with('success', $result['message']);
        } catch (\Throwable $e) {
            return back()->with('error', 'Đồng bộ ACB thất bại: '.$e->getMessage());
        }
    }

    public function approveDeposit(BankInvoice $invoice): RedirectResponse
    {
        if ($invoice->status !== 'waiting') {
            return back()->with('error', 'Hóa đơn đã được xử lý trước đó.');
        }

        $invoice->update([
            'status' => 'completed',
            'received' => $invoice->amount,
            'completed_at' => now(),
            'note' => 'Admin duyệt thủ công',
        ]);

        $this->orderService->adjustUserBalance(
            $invoice->user,
            (float) $invoice->amount,
            "Nạp tiền ngân hàng #{$invoice->trans_id}",
            'deposit',
            $invoice->trans_id
        );

        return back()->with('success', "Đã duyệt hóa đơn #{$invoice->trans_id} và cộng tiền cho khách!");
    }

    public function rejectDeposit(BankInvoice $invoice): RedirectResponse
    {
        $invoice->update(['status' => 'cancelled', 'note' => 'Admin từ chối']);

        return back()->with('success', 'Đã hủy hóa đơn nạp tiền.');
    }

    public function storeBank(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'short_name' => ['required', 'string', 'max:100'],
            'bank_code' => ['required', 'string', 'max:20'],
            'account_name' => ['required', 'string', 'max:150'],
            'account_number' => ['required', 'string', 'max:50'],
            'branch' => ['nullable', 'string', 'max:100'],
        ]);

        Bank::create($data + ['status' => true]);

        return back()->with('success', 'Đã thêm tài khoản ngân hàng.');
    }

    public function deleteBank(Bank $bank): RedirectResponse
    {
        $bank->delete();

        return back()->with('success', 'Đã xóa ngân hàng.');
    }

    public function tickets(): Response
    {
        return Inertia::render('Admin/Tickets', [
            'tickets' => SupportTicket::with('user:id,name,username,email')->withCount('messages')->latest()->paginate(15),
        ]);
    }

    public function updateTicketStatus(Request $request, SupportTicket $ticket): RedirectResponse
    {
        $data = $request->validate(['status' => ['required', 'in:open,answered,closed']]);
        $ticket->update($data);

        return back()->with('success', 'Đã cập nhật trạng thái ticket.');
    }

    public function affiliateWithdrawals(): Response
    {
        return Inertia::render('Admin/Affiliate', [
            'withdrawals' => AffiliateWithdrawal::with('user:id,name,username,email')->latest()->paginate(15),
        ]);
    }

    public function processWithdrawal(Request $request, AffiliateWithdrawal $withdrawal): RedirectResponse
    {
        if ($withdrawal->status !== 'pending') {
            return back()->with('error', 'Yêu cầu rút tiền đã được xử lý.');
        }

        $data = $request->validate([
            'status' => ['required', 'in:completed,rejected'],
            'admin_note' => ['nullable', 'string', 'max:255'],
        ]);

        $withdrawal->update([
            'status' => $data['status'],
            'admin_note' => $data['admin_note'] ?? null,
            'processed_at' => now(),
        ]);

        if ($data['status'] === 'rejected') {
            $withdrawal->user->increment('affiliate_balance', $withdrawal->amount);
        }

        return back()->with('success', 'Đã xử lý yêu cầu rút hoa hồng.');
    }

    public function cms(): Response
    {
        return Inertia::render('Admin/Cms', [
            'blogs' => Blog::with('category:id,name')->latest()->get(),
            'blogCategories' => BlogCategory::all(),
            'sliders' => Slider::orderBy('sort_order')->get(),
        ]);
    }

    public function storeBlog(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category_id' => ['nullable', 'exists:blog_categories,id'],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'content' => ['required', 'string'],
            'thumbnail' => ['nullable', 'string', 'max:500'],
        ]);

        Blog::create($data + [
            'slug' => Str::slug($data['title']).'-'.strtolower(Str::random(4)),
            'author_id' => $request->user()->id,
            'status' => 'published',
            'published_at' => now(),
        ]);

        return back()->with('success', 'Đã xuất bản bài viết mới!');
    }

    public function deleteBlog(Blog $blog): RedirectResponse
    {
        $blog->delete();

        return back()->with('success', 'Đã xóa bài viết.');
    }

    public function settings(): Response
    {
        return Inertia::render('Admin/Settings', [
            'settings' => Setting::getAllCached(),
            'checkLiveApis' => CheckLiveApi::latest()->get(),
        ]);
    }

    public function storeCheckLiveApi(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'method' => ['required', 'in:GET,POST'],
            'url' => ['required', 'string', 'max:500'],
            'headers' => ['nullable', 'string'],
            'body' => ['nullable', 'string'],
            'live_keyword' => ['nullable', 'string', 'max:100'],
            'timeout' => ['nullable', 'integer', 'min:1', 'max:60'],
        ]);

        CheckLiveApi::create([
            'name' => $data['name'],
            'method' => $data['method'],
            'url' => $data['url'],
            'headers' => $data['headers'] ?? null,
            'body' => $data['body'] ?? null,
            'live_keyword' => $data['live_keyword'] ?: 'live',
            'timeout' => $data['timeout'] ?? 10,
            'status' => true,
        ]);

        return back()->with('success', 'Đã thêm API Check Live mới!');
    }

    public function toggleCheckLiveApi(CheckLiveApi $api): RedirectResponse
    {
        $api->update(['status' => ! $api->status]);

        return back()->with('success', 'Đã cập nhật trạng thái API Check Live.');
    }

    public function deleteCheckLiveApi(CheckLiveApi $api): RedirectResponse
    {
        $api->delete();

        return back()->with('success', 'Đã xóa API Check Live.');
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $allowed = [
            // General
            'site_name', 'site_tagline', 'site_description', 'site_keywords',
            'contact_email', 'contact_phone', 'contact_address', 'contact_zalo', 'contact_telegram',
            'maintenance_mode',
            // Theme / Images
            'logo_light', 'logo_dark', 'favicon', 'og_image',
            // Color
            'primary_color', 'accent_color', 'default_theme',
            // ShopKey
            'login_required_to_view', 'show_sold_count', 'affiliate_rate', 'affiliate_min_withdraw',
            'affiliate_cookie_days', 'transfer_prefix', 'min_deposit', 'max_deposit',
            // Connection (All 6 ShopKey PHP services)
            'smtp_status', 'smtp_host', 'smtp_port', 'smtp_encryption', 'smtp_user', 'smtp_pass',
            'telegram_status', 'telegram_bot_token', 'telegram_chat_id', 'telegram_bot_username', 'telegram_url', 'telegram_webhook_secret',
            'google_login_status', 'google_client_id', 'google_client_secret',
            'chatgpt_api_key', 'chatgpt_model',
            'google_analytics_status', 'google_analytics_id',
            'google_ads_status', 'google_ads_id',
            // Notifications
            'notice_home', 'notice_popup', 'notice_recharge',
            // Telegram Templates (Full 13 templates matching ShopKey)
            'tg_tpl_order_admin',
            'tg_tpl_order_user',
            'tg_tpl_order_manual_admin',
            'tg_tpl_api_low_balance',
            'tg_tpl_api_error',
            'tg_tpl_deposit_admin',
            'tg_tpl_action_admin',
            'tg_tpl_withdraw_admin',
            'tg_tpl_ticket_new_admin',
            'tg_tpl_ticket_reply_admin',
            'tg_tpl_login_user',
            'tg_tpl_ticket_reply_user',
            'tg_tpl_review_admin',
            // Mail Templates
            'mail_welcome_subject', 'mail_order_subject',
            // Security
            'recaptcha_status', 'max_login_attempts', 'ban_duration_minutes', 'require_2fa_admin',
            // Widget
            'header_script', 'footer_script', 'chat_widget_url',
            // Homepage
            'home_show_sliders', 'home_show_banners', 'home_show_sidebar_banners', 'home_show_flashsale',
            'home_show_categories', 'home_show_featured', 'home_show_bestselling', 'home_show_blogs',
            // Telegram Shop
            'tg_shop_status', 'tg_shop_token', 'tg_shop_username', 'tg_shop_welcome', 'tg_shop_support',
            // Banner & Slider options
            'banner_sidebar_status', 'slider_autoplay_ms',
            // Check live
            'check_live_status', 'check_live_api_url', 'check_live_timeout',
            // Other
            'status_demo', 'debug_auto_bank', 'status_update', 'timezone', 'date_format',
            // Cron
            'cron_key',
        ];

        foreach ($allowed as $key) {
            if ($request->has($key)) {
                Setting::setValue($key, (string) $request->input($key, ''));
            }
        }

        return back()->with('success', 'Đã lưu cài đặt hệ thống!');
    }
}
