<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProductOrder;
use App\Services\OrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class AdminOrderController extends Controller
{
    public function __construct(private OrderService $orderService) {}

    public function index(Request $request): Response
    {
        $query = ProductOrder::with('user:id,name,username,email')->latest();

        if ($request->filled('status') && $request->query('status') !== 'all') {
            $query->where('status', $request->query('status'));
        }
        if ($request->filled('keyword')) {
            $kw = trim($request->query('keyword'));
            $query->where(fn ($q) => $q->where('trans_id', 'like', "%{$kw}%")->orWhere('product_name', 'like', "%{$kw}%"));
        }

        return Inertia::render('Admin/Orders', [
            'orders' => $query->paginate(15)->withQueryString(),
            'filters' => [
                'status' => $request->query('status', 'all'),
                'keyword' => $request->query('keyword', ''),
            ],
        ]);
    }

    public function update(Request $request, ProductOrder $order): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:pending,processing,completed,cancelled'],
            'delivered_content' => ['nullable', 'string'],
            'admin_note' => ['nullable', 'string', 'max:500'],
        ]);

        $order->update($data);

        return back()->with('success', "Đã cập nhật đơn hàng #{$order->trans_id}.");
    }

    public function refund(Request $request, ProductOrder $order): RedirectResponse
    {
        try {
            $this->orderService->refundOrder($order, $request->input('note', 'Admin hoàn tiền'));

            return back()->with('success', "Đã hoàn tiền đơn hàng #{$order->trans_id} về ví khách hàng.");
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
