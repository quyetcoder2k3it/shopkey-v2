<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AffiliateWithdrawal;
use App\Models\BankInvoice;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\ProductReview;
use App\Models\SupportTicket;
use App\Models\Transaction;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(): Response
    {
        $todayRevenue = (float) ProductOrder::where('payment_status', 'paid')
            ->whereDate('created_at', today())
            ->sum('final_amount');

        $weekRevenue = (float) ProductOrder::where('payment_status', 'paid')
            ->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])
            ->sum('final_amount');

        $monthRevenue = (float) ProductOrder::where('payment_status', 'paid')
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->sum('final_amount');

        $totalRevenue = (float) ProductOrder::where('payment_status', 'paid')->sum('final_amount');
        $totalProfit = (float) ProductOrder::where('payment_status', 'paid')
            ->selectRaw('COALESCE(SUM(final_amount - cost_price), 0) as profit')
            ->value('profit');

        $recentOrders = ProductOrder::with('user:id,name,username,email')->latest()->limit(8)->get();
        $recentTransactions = Transaction::with('user:id,name,username')->latest()->limit(8)->get();

        // 7-day revenue series
        $chartData = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $chartData[] = [
                'date' => $date->format('d/m'),
                'revenue' => (float) ProductOrder::where('payment_status', 'paid')->whereDate('created_at', $date)->sum('final_amount'),
                'orders' => ProductOrder::whereDate('created_at', $date)->count(),
            ];
        }

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'today_revenue' => $todayRevenue,
                'week_revenue' => $weekRevenue,
                'month_revenue' => $monthRevenue,
                'total_revenue' => $totalRevenue,
                'total_profit' => $totalProfit,
                'total_users' => User::count(),
                'total_products' => Product::count(),
                'pending_orders' => ProductOrder::whereIn('status', ['pending', 'processing'])->count(),
                'open_tickets' => SupportTicket::where('status', 'open')->count(),
                'pending_reviews' => ProductReview::where('is_approved', false)->count(),
                'pending_withdrawals' => AffiliateWithdrawal::where('status', 'pending')->count(),
                'waiting_deposits' => BankInvoice::where('status', 'waiting')->count(),
            ],
            'chartData' => $chartData,
            'recentOrders' => $recentOrders,
            'recentTransactions' => $recentTransactions,
        ]);
    }
}
