<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AdminRole extends Model
{
    protected $fillable = ['name', 'permissions'];

    protected function casts(): array
    {
        return ['permissions' => 'array'];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'admin_role_id');
    }

    public static function availablePermissions(): array
    {
        return [
            'view_dashboard' => 'Xem Dashboard',
            'view_logs' => 'Xem nhật ký hoạt động',
            'view_transactions' => 'Xem biến động số dư',
            'edit_block_ip' => 'Quản lý Block IP',
            'view_user' => 'Xem thành viên',
            'edit_user' => 'Sửa / Cộng trừ ví thành viên',
            'view_role' => 'Xem Admin Role',
            'edit_role' => 'Thêm / Sửa phân quyền',
            'view_category' => 'Quản lý danh mục',
            'edit_product' => 'Quản lý sản phẩm & Kho',
            'manager_suppliers' => 'Đấu nối API nguồn',
            'view_orders' => 'Xem đơn hàng',
            'edit_orders' => 'Xử lý / Hoàn tiền đơn hàng',
            'view_reviews' => 'Quản lý đánh giá',
            'edit_coupon' => 'Quản lý mã giảm giá',
            'edit_flash_sale' => 'Quản lý Flash Sale',
            'edit_ticket' => 'Trả lời Ticket hỗ trợ',
            'edit_recharge' => 'Duyệt nạp tiền & Ngân hàng',
            'edit_affiliate' => 'Duyệt rút hoa hồng Affiliate',
            'edit_blog' => 'Quản lý Blog & Sliders',
            'edit_api_keys' => 'Quản lý API Keys',
            'edit_setting' => 'Cài đặt hệ thống',
        ];
    }
}
