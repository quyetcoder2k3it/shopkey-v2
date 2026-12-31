<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\AdminRole;
use App\Models\BlockedIp;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminSecurityController extends Controller
{
    // 1. Block IP
    public function blockIps(): Response
    {
        return Inertia::render('Admin/BlockIp', [
            'ips' => BlockedIp::latest()->paginate(20),
        ]);
    }

    public function storeBlockedIp(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'ip' => ['required', 'ip', 'unique:blocked_ips,ip'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        BlockedIp::create([
            'ip' => $data['ip'],
            'reason' => $data['reason'] ?: 'Admin chặn thủ công',
            'banned' => true,
            'attempts' => 0,
        ]);

        ActivityLog::record("Chặn IP {$data['ip']}");

        return back()->with('success', "Đã chặn IP {$data['ip']}!");
    }

    public function toggleBlockedIp(BlockedIp $blockedIp): RedirectResponse
    {
        $blockedIp->update(['banned' => ! $blockedIp->banned]);
        ActivityLog::record(($blockedIp->banned ? 'Chặn lại' : 'Gỡ chặn')." IP {$blockedIp->ip}");

        return back()->with('success', 'Đã cập nhật trạng thái IP.');
    }

    public function deleteBlockedIp(BlockedIp $blockedIp): RedirectResponse
    {
        $ip = $blockedIp->ip;
        $blockedIp->delete();
        ActivityLog::record("Xóa bản ghi Block IP {$ip}");

        return back()->with('success', "Đã xóa IP {$ip}.");
    }

    // 2. Activity Logs
    public function logs(Request $request): Response
    {
        $query = ActivityLog::with('user:id,name,username')->latest();
        if ($request->filled('keyword')) {
            $kw = trim($request->query('keyword'));
            $query->where(fn ($q) => $q->where('action', 'like', "%{$kw}%")->orWhere('ip', 'like', "%{$kw}%"));
        }

        return Inertia::render('Admin/Logs', [
            'logs' => $query->paginate(25)->withQueryString(),
            'keyword' => $request->query('keyword', ''),
        ]);
    }

    public function clearLogs(): RedirectResponse
    {
        ActivityLog::truncate();

        return back()->with('success', 'Đã xóa toàn bộ nhật ký hoạt động.');
    }

    // 3. Admin Roles
    public function roles(): Response
    {
        return Inertia::render('Admin/Roles', [
            'roles' => AdminRole::withCount('users')->latest()->get(),
            'availablePermissions' => AdminRole::availablePermissions(),
        ]);
    }

    public function storeRole(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'permissions' => ['nullable', 'array'],
        ]);

        $role = AdminRole::create([
            'name' => $data['name'],
            'permissions' => $data['permissions'] ?? [],
        ]);

        ActivityLog::record("Tạo nhóm quyền Admin Role: {$role->name}");

        return back()->with('success', 'Đã tạo nhóm quyền mới!');
    }

    public function updateRole(Request $request, AdminRole $role): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'permissions' => ['nullable', 'array'],
        ]);

        $role->update([
            'name' => $data['name'],
            'permissions' => $data['permissions'] ?? [],
        ]);

        ActivityLog::record("Cập nhật nhóm quyền Admin Role: {$role->name}");

        return back()->with('success', 'Đã cập nhật nhóm quyền.');
    }

    public function deleteRole(AdminRole $role): RedirectResponse
    {
        $role->delete();

        return back()->with('success', 'Đã xóa nhóm quyền.');
    }
}
