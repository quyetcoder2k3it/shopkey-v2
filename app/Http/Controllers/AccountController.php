<?php

namespace App\Http\Controllers;

use App\Models\AffiliateCommission;
use App\Models\AffiliateWithdrawal;
use App\Models\ApiKey;
use App\Models\Bank;
use App\Models\BankInvoice;
use App\Models\Product;
use App\Models\ProductFavorite;
use App\Models\ProductOrder;
use App\Models\ProductReview;
use App\Models\Setting;
use App\Models\SupportMessage;
use App\Models\SupportTicket;
use App\Models\Transaction;
use App\Services\OrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function __construct(private OrderService $orderService) {}

    public function profile(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Account/Profile', [
            'stats' => [
                'orders_count' => $user->orders()->count(),
                'completed_orders' => $user->orders()->where('status', 'completed')->count(),
                'referrals_count' => $user->referrals()->count(),
                'tickets_count' => $user->tickets()->count(),
            ],
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:30'],
        ]);

        $request->user()->update($data);

        return back()->with('success', 'Đã cập nhật thông tin tài khoản.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        if (! Hash::check($data['current_password'], $request->user()->password)) {
            return back()->withErrors(['current_password' => 'Mật khẩu hiện tại không đúng.']);
        }

        $request->user()->update(['password' => Hash::make($data['password'])]);

        return back()->with('success', 'Đổi mật khẩu thành công!');
    }

    public function orders(Request $request): Response
    {
        $query = $request->user()->orders()->with('product:id,slug,image')->latest();

        if ($request->filled('status') && $request->query('status') !== 'all') {
            $query->where('status', $request->query('status'));
        }
        if ($request->filled('keyword')) {
            $kw = trim($request->query('keyword'));
            $query->where(fn ($q) => $q->where('trans_id', 'like', "%{$kw}%")->orWhere('product_name', 'like', "%{$kw}%"));
        }

        return Inertia::render('Account/Orders', [
            'orders' => $query->paginate(10)->withQueryString(),
            'filters' => [
                'status' => $request->query('status', 'all'),
                'keyword' => $request->query('keyword', ''),
            ],
        ]);
    }

    public function showOrder(Request $request, string $transId): Response
    {
        $order = ProductOrder::where('trans_id', $transId)
            ->where('user_id', $request->user()->id)
            ->with(['product:id,slug,image', 'plan'])
            ->firstOrFail();

        return Inertia::render('Account/OrderShow', ['order' => $order]);
    }

    public function downloadOrderKeys(Request $request, string $transId): HttpResponse
    {
        $order = ProductOrder::where('trans_id', $transId)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $content = "=== SHOPKEY ORDER #{$order->trans_id} ===\n"
            ."Sản phẩm: {$order->product_name} ({$order->plan_name})\n"
            ."Số lượng: {$order->quantity}\n"
            ."Ngày mua: {$order->created_at}\n"
            ."==========================================\n\n"
            .($order->delivered_content ?: 'Đơn hàng đang chờ xử lý.');

        return response($content, 200, [
            'Content-Type' => 'text/plain; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"order-{$order->trans_id}.txt\"",
        ]);
    }

    public function favorites(Request $request): Response
    {
        $favorites = ProductFavorite::where('user_id', $request->user()->id)
            ->with(['product.category', 'product.activePlans'])
            ->latest()
            ->get();

        return Inertia::render('Account/Favorites', ['favorites' => $favorites]);
    }

    public function toggleFavorite(Request $request, Product $product): RedirectResponse
    {
        $existing = ProductFavorite::where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->first();

        if ($existing) {
            $existing->delete();

            return back()->with('success', 'Đã xóa khỏi danh sách yêu thích.');
        }

        ProductFavorite::create([
            'user_id' => $request->user()->id,
            'product_id' => $product->id,
        ]);

        return back()->with('success', 'Đã thêm vào danh sách yêu thích!');
    }

    public function storeReview(Request $request, Product $product): RedirectResponse
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        ProductReview::create([
            'user_id' => $request->user()->id,
            'product_id' => $product->id,
            'rating' => $data['rating'],
            'comment' => $data['comment'],
            'is_approved' => true,
        ]);

        $avg = ProductReview::where('product_id', $product->id)->where('is_approved', true)->avg('rating');
        $count = ProductReview::where('product_id', $product->id)->where('is_approved', true)->count();
        $product->update(['rating' => round((float) $avg, 2), 'rating_count' => $count]);

        return back()->with('success', 'Cảm ơn bạn đã đánh giá sản phẩm!');
    }

    public function recharge(Request $request): Response
    {
        $banks = Bank::where('status', true)->get();
        $invoices = $request->user()->bankInvoices()->with('bank')->latest()->limit(15)->get();
        $prefix = Setting::getValue('transfer_prefix', 'SHOPKEY');

        return Inertia::render('Account/Recharge', [
            'banks' => $banks,
            'invoices' => $invoices,
            'transferPrefix' => $prefix,
        ]);
    }

    public function createBankInvoice(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'bank_id' => ['required', 'exists:banks,id'],
            'amount' => ['required', 'numeric', 'min:10000', 'max:100000000'],
        ]);

        $prefix = Setting::getValue('transfer_prefix', 'SHOPKEY');
        $code = strtoupper($prefix.$request->user()->id.Str::random(5));

        BankInvoice::create([
            'trans_id' => 'INV'.now()->format('ymd').strtoupper(Str::random(6)),
            'user_id' => $request->user()->id,
            'bank_id' => $data['bank_id'],
            'amount' => $data['amount'],
            'transfer_content' => $code,
            'status' => 'waiting',
        ]);

        return back()->with('success', "Đã tạo hóa đơn nạp tiền! Nội dung chuyển khoản: {$code}");
    }

    public function demoConfirmInvoice(Request $request, BankInvoice $invoice): RedirectResponse
    {
        abort_unless($invoice->user_id === $request->user()->id, 403);
        if ($invoice->status !== 'waiting') {
            return back()->with('error', 'Hóa đơn này đã được xử lý.');
        }

        $invoice->update([
            'status' => 'completed',
            'received' => $invoice->amount,
            'completed_at' => now(),
            'note' => 'Xác nhận tự động (Demo VietQR)',
        ]);

        $this->orderService->adjustUserBalance(
            $request->user(),
            (float) $invoice->amount,
            "Nạp tiền qua ngân hàng #{$invoice->trans_id}",
            'deposit',
            $invoice->trans_id
        );

        return back()->with('success', 'Nạp tiền thành công! Số dư đã được cộng vào ví.');
    }

    public function transactions(Request $request): Response
    {
        $query = $request->user()->transactions()->latest();

        if ($request->filled('type') && $request->query('type') !== 'all') {
            $query->where('type', $request->query('type'));
        }

        return Inertia::render('Account/Transactions', [
            'transactions' => $query->paginate(15)->withQueryString(),
            'activeType' => $request->query('type', 'all'),
        ]);
    }

    public function tickets(Request $request): Response
    {
        $tickets = $request->user()->tickets()->withCount('messages')->latest()->paginate(10);
        $recentOrders = $request->user()->orders()->latest()->limit(20)->get(['id', 'trans_id', 'product_name']);

        return Inertia::render('Account/Tickets', [
            'tickets' => $tickets,
            'recentOrders' => $recentOrders,
        ]);
    }

    public function storeTicket(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'subject' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:50'],
            'priority' => ['required', 'in:normal,high,urgent'],
            'order_trans_id' => ['nullable', 'string', 'max:50'],
            'message' => ['required', 'string', 'min:10', 'max:2000'],
        ]);

        $ticket = SupportTicket::create([
            'ticket_code' => 'TK-'.random_int(10000, 99999),
            'user_id' => $request->user()->id,
            'order_trans_id' => $data['order_trans_id'] ?: null,
            'category' => $data['category'],
            'subject' => $data['subject'],
            'priority' => $data['priority'],
            'status' => 'open',
        ]);

        SupportMessage::create([
            'ticket_id' => $ticket->id,
            'sender_id' => $request->user()->id,
            'sender_type' => 'user',
            'message' => $data['message'],
        ]);

        return redirect()->route('tickets.show', $ticket->id)->with('success', 'Đã tạo yêu cầu hỗ trợ!');
    }

    public function showTicket(Request $request, SupportTicket $ticket): Response
    {
        abort_unless($ticket->user_id === $request->user()->id || $request->user()->isAdmin(), 403);
        $ticket->load(['messages.sender:id,name,role', 'user:id,name,email']);

        return Inertia::render('Account/TicketShow', ['ticket' => $ticket]);
    }

    public function replyTicket(Request $request, SupportTicket $ticket): RedirectResponse
    {
        abort_unless($ticket->user_id === $request->user()->id || $request->user()->isAdmin(), 403);
        $data = $request->validate(['message' => ['required', 'string', 'min:2', 'max:2000']]);

        $isAdmin = $request->user()->isAdmin() && $ticket->user_id !== $request->user()->id;

        SupportMessage::create([
            'ticket_id' => $ticket->id,
            'sender_id' => $request->user()->id,
            'sender_type' => $isAdmin ? 'admin' : 'user',
            'message' => $data['message'],
        ]);

        $ticket->update(['status' => $isAdmin ? 'answered' : 'open']);

        return back()->with('success', 'Đã gửi phản hồi.');
    }

    public function affiliate(Request $request): Response
    {
        $user = $request->user();
        $commissions = AffiliateCommission::where('user_id', $user->id)
            ->with(['referral:id,name,username', 'order:id,trans_id,product_name'])
            ->latest()
            ->limit(20)
            ->get();
        $withdrawals = AffiliateWithdrawal::where('user_id', $user->id)->latest()->limit(20)->get();

        return Inertia::render('Account/Affiliate', [
            'stats' => [
                'referrals_count' => $user->referrals()->count(),
                'total_earned' => (float) AffiliateCommission::where('user_id', $user->id)->where('status', 'approved')->sum('commission_amount'),
                'available_balance' => (float) $user->affiliate_balance,
                'total_withdrawn' => (float) AffiliateWithdrawal::where('user_id', $user->id)->where('status', 'completed')->sum('amount'),
                'commission_rate' => (float) Setting::getValue('affiliate_rate', 5),
                'min_withdraw' => (float) Setting::getValue('affiliate_min_withdraw', 100000),
            ],
            'commissions' => $commissions,
            'withdrawals' => $withdrawals,
        ]);
    }

    public function requestAffiliateWithdraw(Request $request): RedirectResponse
    {
        $minWithdraw = (float) Setting::getValue('affiliate_min_withdraw', 100000);
        $data = $request->validate([
            'amount' => ['required', 'numeric', "min:{$minWithdraw}"],
            'bank_name' => ['required', 'string', 'max:100'],
            'account_number' => ['required', 'string', 'max:50'],
            'account_name' => ['required', 'string', 'max:100'],
        ]);

        $user = $request->user();
        if ((float) $user->affiliate_balance < (float) $data['amount']) {
            return back()->with('error', 'Số dư hoa hồng khả dụng không đủ.');
        }

        $user->decrement('affiliate_balance', $data['amount']);

        AffiliateWithdrawal::create([
            'trans_id' => 'WD'.now()->format('ymd').strtoupper(Str::random(5)),
            'user_id' => $user->id,
            'bank_name' => $data['bank_name'],
            'account_number' => $data['account_number'],
            'account_name' => $data['account_name'],
            'amount' => $data['amount'],
            'status' => 'pending',
        ]);

        return back()->with('success', 'Đã gửi yêu cầu rút hoa hồng thành công!');
    }

    public function apiKeys(Request $request): Response
    {
        return Inertia::render('Account/ApiKeys', [
            'apiKeys' => $request->user()->apiKeys()->latest()->get(),
            'baseUrl' => url('/api/v1'),
        ]);
    }

    public function storeApiKey(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
        ]);

        ApiKey::create([
            'user_id' => $request->user()->id,
            'name' => $data['name'],
            'key' => 'sk_live_'.Str::random(40),
            'secret' => 'sk_secret_'.Str::random(40),
            'permissions' => ['balance.view', 'products.view', 'orders.create', 'orders.view'],
            'status' => true,
        ]);

        return back()->with('success', 'Đã tạo API Key mới!');
    }

    public function deleteApiKey(Request $request, ApiKey $apiKey): RedirectResponse
    {
        abort_unless($apiKey->user_id === $request->user()->id, 403);
        $apiKey->delete();

        return back()->with('success', 'Đã xóa API Key.');
    }
}
