<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use App\Services\SupplierSyncService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class AdminSupplierController extends Controller
{
    public function __construct(private SupplierSyncService $syncService) {}

    public function index(): Response
    {
        $suppliers = Supplier::withCount(['products', 'plans'])
            ->latest()
            ->get()
            ->map(function (Supplier $s) {
                $data = $s->toArray();
                $data['masked_api_key'] = $s->api_key
                    ? substr($s->api_key, 0, 6).'••••'.substr($s->api_key, -4)
                    : '—';

                return $data;
            });

        return Inertia::render('Admin/Suppliers', [
            'suppliers' => $suppliers,
            'stats' => [
                'total' => Supplier::count(),
                'active' => Supplier::where('status', true)->count(),
                'total_balance' => (float) Supplier::sum('balance'),
                'synced_products' => (int) Supplier::withCount('products')->get()->sum('products_count'),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'type' => ['required', 'in:SHOPKEY_V2,SHOPKEY,SHOPCLONE7,SHOPCLONE6,CUSTOM'],
            'domain' => ['required', 'string', 'max:255'],
            'api_key' => ['nullable', 'string', 'max:255'],
            'username' => ['nullable', 'string', 'max:100'],
            'password' => ['nullable', 'string', 'max:100'],
            'coupon' => ['nullable', 'string', 'max:50'],
            'markup_percent' => ['required', 'numeric', 'min:0', 'max:500'],
            'rate' => ['required', 'numeric', 'min:0.0001'],
            'round_money' => ['boolean'],
            'sync_category' => ['boolean'],
            'sync_image' => ['boolean'],
            'update_name' => ['boolean'],
            'update_price' => ['boolean'],
            'auto_show' => ['boolean'],
            'status' => ['boolean'],
        ]);

        Supplier::create($data);

        return back()->with('success', 'Đã thêm kết nối API nguồn thành công!');
    }

    public function update(Request $request, Supplier $supplier): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'type' => ['required', 'in:SHOPKEY_V2,SHOPKEY,SHOPCLONE7,SHOPCLONE6,CUSTOM'],
            'domain' => ['required', 'string', 'max:255'],
            'api_key' => ['nullable', 'string', 'max:255'],
            'username' => ['nullable', 'string', 'max:100'],
            'password' => ['nullable', 'string', 'max:100'],
            'coupon' => ['nullable', 'string', 'max:50'],
            'markup_percent' => ['required', 'numeric', 'min:0', 'max:500'],
            'rate' => ['required', 'numeric', 'min:0.0001'],
            'round_money' => ['boolean'],
            'sync_category' => ['boolean'],
            'sync_image' => ['boolean'],
            'update_name' => ['boolean'],
            'update_price' => ['boolean'],
            'auto_show' => ['boolean'],
            'status' => ['boolean'],
        ]);

        if (empty($data['api_key'])) {
            unset($data['api_key']);
        }
        if (empty($data['password'])) {
            unset($data['password']);
        }

        $supplier->update($data);

        return back()->with('success', 'Đã cập nhật cấu hình kết nối API.');
    }

    public function toggle(Supplier $supplier): RedirectResponse
    {
        $supplier->update(['status' => ! $supplier->status]);

        return back()->with('success', 'Đã cập nhật trạng thái kết nối API.');
    }

    public function checkBalance(Supplier $supplier): RedirectResponse
    {
        try {
            $balance = $this->syncService->checkBalance($supplier);

            return back()->with('success', 'Số dư API '.$supplier->name.': '.number_format($balance, 0, ',', '.').'đ');
        } catch (Throwable $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function sync(Supplier $supplier): RedirectResponse
    {
        try {
            $result = $this->syncService->syncProducts($supplier);

            return back()->with('success', $result['message']);
        } catch (Throwable $e) {
            return back()->with('error', 'Đồng bộ thất bại: '.$e->getMessage());
        }
    }

    public function destroy(Supplier $supplier): RedirectResponse
    {
        $supplier->delete();

        return back()->with('success', 'Đã xóa kết nối API nguồn.');
    }
}
