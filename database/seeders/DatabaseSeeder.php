<?php

namespace Database\Seeders;

use App\Models\Bank;
use App\Models\Banner;
use App\Models\Blog;
use App\Models\BlogCategory;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\FlashSale;
use App\Models\FlashSaleItem;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\ProductPlan;
use App\Models\ProductReview;
use App\Models\ProductStock;
use App\Models\Setting;
use App\Models\Slider;
use App\Models\SupportMessage;
use App\Models\SupportTicket;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Settings
        $settings = [
            'site_name' => 'ShopKey.vn',
            'site_tagline' => 'Hệ thống bán Key bản quyền & Tài khoản số tự động 24/7',
            'notice_home' => 'Chào mừng đến với ShopKey.vn! Giao hàng tự động 24/7 — Nhập mã SHOPKEY10 để giảm 10% cho mọi đơn hàng. Hỗ trợ bảo hành suốt thời gian sử dụng.',
            'contact_email' => 'support@shopkey.vn',
            'contact_phone' => '0947.838.128',
            'contact_zalo' => 'https://zalo.me/0947838128',
            'contact_telegram' => 'https://t.me/shopkeyvn',
            'affiliate_rate' => '5',
            'affiliate_min_withdraw' => '100000',
            'transfer_prefix' => 'SHOPKEY',
            'maintenance_mode' => '0',
        ];
        foreach ($settings as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value, 'group' => 'general']);
        }

        // 2. Users
        $admin = User::updateOrCreate(
            ['email' => 'admin@shopkey.vn'],
            [
                'name' => 'Quản Trị Viên',
                'username' => 'admin',
                'phone' => '0947838128',
                'password' => Hash::make('password'),
                'balance' => 50000000,
                'total_deposit' => 50000000,
                'role' => 'admin',
                'ref_code' => 'ADMINVIP',
            ]
        );

        $customer = User::updateOrCreate(
            ['email' => 'user@shopkey.vn'],
            [
                'name' => 'Nguyễn Văn An',
                'username' => 'nguyenvanan',
                'phone' => '0912345678',
                'password' => Hash::make('password'),
                'balance' => 5000000,
                'total_deposit' => 5500000,
                'total_spent' => 500000,
                'affiliate_balance' => 150000,
                'role' => 'user',
                'ref_code' => 'AN2026',
                'referred_by' => $admin->id,
            ]
        );

        // 3. Categories (Parent + Child)
        $parentAi = Category::create(['name' => 'AI & Lập Trình', 'slug' => 'ai-lap-trinh', 'icon' => 'Sparkles', 'sort_order' => 1]);
        $parentMedia = Category::create(['name' => 'Giải Trí & Streaming', 'slug' => 'giai-tri-streaming', 'icon' => 'PlayCircle', 'sort_order' => 2]);
        $parentDesign = Category::create(['name' => 'Thiết Kế & Văn Phòng', 'slug' => 'thiet-ke-van-phong', 'icon' => 'Palette', 'sort_order' => 3]);
        $parentKey = Category::create(['name' => 'Key Bản Quyền & VPN', 'slug' => 'key-ban-quyen-vpn', 'icon' => 'KeyRound', 'sort_order' => 4]);

        $catChatGpt = Category::create(['parent_id' => $parentAi->id, 'name' => 'ChatGPT & Claude', 'slug' => 'chatgpt-claude', 'icon' => 'Bot', 'sort_order' => 1]);
        $catDevTools = Category::create(['parent_id' => $parentAi->id, 'name' => 'Cursor & Copilot', 'slug' => 'cursor-copilot', 'icon' => 'Code2', 'sort_order' => 2]);
        $catNetflix = Category::create(['parent_id' => $parentMedia->id, 'name' => 'Netflix 4K', 'slug' => 'netflix-4k', 'icon' => 'Film', 'sort_order' => 3]);
        $catYoutube = Category::create(['parent_id' => $parentMedia->id, 'name' => 'YouTube & Spotify', 'slug' => 'youtube-spotify', 'icon' => 'Music', 'sort_order' => 4]);
        $catCanva = Category::create(['parent_id' => $parentDesign->id, 'name' => 'Canva & CapCut', 'slug' => 'canva-capcut', 'icon' => 'Wand2', 'sort_order' => 5]);
        $catOffice = Category::create(['parent_id' => $parentDesign->id, 'name' => 'Microsoft Office', 'slug' => 'microsoft-office', 'icon' => 'FileSpreadsheet', 'sort_order' => 6]);
        $catWindows = Category::create(['parent_id' => $parentKey->id, 'name' => 'Key Windows', 'slug' => 'key-windows', 'icon' => 'Monitor', 'sort_order' => 7]);
        $catVpn = Category::create(['parent_id' => $parentKey->id, 'name' => 'VPN & Bảo Mật', 'slug' => 'vpn-bao-mat', 'icon' => 'ShieldCheck', 'sort_order' => 8]);

        // 4. Products & Plans & Stocks
        $productsData = [
            [
                'category_id' => $catChatGpt->id,
                'name' => 'ChatGPT Plus (GPT-4o / o3) Chính Chủ',
                'slug' => 'chatgpt-plus-chinh-chu',
                'short_description' => 'Tài khoản ChatGPT Plus mở khóa toàn bộ model mới nhất, tạo ảnh, phân tích dữ liệu & tốc độ phản hồi ưu tiên.',
                'description' => "<h3>Ưu điểm nổi bật của ChatGPT Plus</h3><ul><li>Truy cập không giới hạn GPT-4o, o3-mini và Deep Research.</li><li>Tốc độ phản hồi siêu nhanh ngay cả giờ cao điểm.</li><li>Hỗ trợ tải file PDF, Excel, phân tích code và tạo ảnh chất lượng cao.</li><li>Bảo hành 1 đổi 1 trong suốt thời gian sử dụng.</li></ul>",
                'image' => 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'rating' => 4.9,
                'rating_count' => 128,
                'sold' => 1420,
                'plans' => [
                    ['name' => 'Tài khoản cấp sẵn 1 Tháng', 'duration_type' => 'month', 'duration_value' => 1, 'cost_price' => 75000, 'price' => 149000, 'sale_price' => 119000, 'is_instant' => true, 'stock_prefix' => 'CGPT-PLUS-1M'],
                    ['name' => 'Nâng cấp chính chủ 1 Tháng', 'duration_type' => 'month', 'duration_value' => 1, 'cost_price' => 380000, 'price' => 490000, 'sale_price' => 449000, 'is_instant' => false, 'requires_customer_input' => true, 'customer_input_label' => 'Email tài khoản OpenAI cần nâng cấp'],
                    ['name' => 'Gói Team Workspace 3 Tháng', 'duration_type' => 'month', 'duration_value' => 3, 'cost_price' => 250000, 'price' => 399000, 'sale_price' => 329000, 'is_instant' => true, 'stock_prefix' => 'CGPT-TEAM-3M'],
                ],
            ],
            [
                'category_id' => $catDevTools->id,
                'name' => 'Cursor Pro AI Code Editor',
                'slug' => 'cursor-pro-ai-code-editor',
                'short_description' => 'Trình soạn thảo code AI mạnh mẽ nhất cho lập trình viên với 500 fast requests Claude & GPT.',
                'description' => "<h3>Cursor Pro cho Developer</h3><ul><li>500 lượt Fast Premium Requests mỗi tháng.</li><li>Hỗ trợ Tab Autocomplete thông minh & Agent Composer.</li><li>Giao tài khoản ngay sau khi thanh toán, hướng dẫn đăng nhập chi tiết.</li></ul>",
                'image' => 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'rating' => 5.0,
                'rating_count' => 86,
                'sold' => 745,
                'plans' => [
                    ['name' => 'Cursor Pro 1 Tháng (Giao ngay)', 'duration_type' => 'month', 'duration_value' => 1, 'cost_price' => 190000, 'price' => 350000, 'sale_price' => 269000, 'is_instant' => true, 'stock_prefix' => 'CURSOR-PRO-1M'],
                    ['name' => 'Cursor Pro 1 Năm (Chính chủ)', 'duration_type' => 'year', 'duration_value' => 1, 'cost_price' => 2200000, 'price' => 3200000, 'sale_price' => 2890000, 'is_instant' => false, 'requires_customer_input' => true, 'customer_input_label' => 'Email tài khoản Cursor'],
                ],
            ],
            [
                'category_id' => $catNetflix->id,
                'name' => 'Netflix Premium 4K Ultra HD',
                'slug' => 'netflix-premium-4k-ultra-hd',
                'short_description' => 'Xem phim bản quyền chuẩn 4K HDR Dolby Atmos, hồ sơ riêng có mã PIN, không quảng cáo.',
                'description' => "<h3>Netflix Premium 4K</h3><ul><li>Hồ sơ (Profile) riêng biệt có khóa mã PIN.</li><li>Hỗ trợ Smart TV, Điện thoại, Laptop, iPad.</li><li>Chất lượng 4K Ultra HD + Phụ đề tiếng Việt đầy đủ.</li></ul>",
                'image' => 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'rating' => 4.8,
                'rating_count' => 214,
                'sold' => 2890,
                'plans' => [
                    ['name' => 'Profile riêng 1 Tháng', 'duration_type' => 'month', 'duration_value' => 1, 'cost_price' => 45000, 'price' => 89000, 'sale_price' => 69000, 'is_instant' => true, 'stock_prefix' => 'NFLX-4K-1M'],
                    ['name' => 'Profile riêng 3 Tháng', 'duration_type' => 'month', 'duration_value' => 3, 'cost_price' => 125000, 'price' => 249000, 'sale_price' => 189000, 'is_instant' => true, 'stock_prefix' => 'NFLX-4K-3M'],
                    ['name' => 'Profile riêng 1 Năm', 'duration_type' => 'year', 'duration_value' => 1, 'cost_price' => 480000, 'price' => 890000, 'sale_price' => 699000, 'is_instant' => true, 'stock_prefix' => 'NFLX-4K-1Y'],
                ],
            ],
            [
                'category_id' => $catYoutube->id,
                'name' => 'YouTube Premium + YouTube Music',
                'slug' => 'youtube-premium-music',
                'short_description' => 'Xem YouTube không quảng cáo, phát nền tắt màn hình & nghe nhạc chất lượng cao trên YouTube Music.',
                'description' => "<h3>YouTube Premium Chính Chủ</h3><ul><li>Nâng cấp trực tiếp trên Gmail cá nhân của bạn, không cần mật khẩu.</li><li>Không quảng cáo trên mọi thiết bị: TV, iOS, Android, PC.</li><li>Tặng kèm YouTube Music Premium miễn phí.</li></ul>",
                'image' => 'https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'rating' => 4.9,
                'rating_count' => 195,
                'sold' => 3150,
                'plans' => [
                    ['name' => 'Nâng cấp 6 Tháng (Chính chủ)', 'duration_type' => 'month', 'duration_value' => 6, 'cost_price' => 110000, 'price' => 220000, 'sale_price' => 169000, 'is_instant' => false, 'requires_customer_input' => true, 'customer_input_label' => 'Nhập địa chỉ Gmail nhận lời mời Family'],
                    ['name' => 'Nâng cấp 1 Năm (Chính chủ)', 'duration_type' => 'year', 'duration_value' => 1, 'cost_price' => 200000, 'price' => 399000, 'sale_price' => 299000, 'is_instant' => false, 'requires_customer_input' => true, 'customer_input_label' => 'Nhập địa chỉ Gmail nhận lời mời Family'],
                ],
            ],
            [
                'category_id' => $catCanva->id,
                'name' => 'Canva Pro Thiết Kế Không Giới Hạn',
                'slug' => 'canva-pro-thiet-ke',
                'short_description' => 'Mở khóa kho 100 triệu+ mẫu thiết kế, xóa nền 1 chạm, Magic Studio AI & xuất file độ phân giải cao.',
                'description' => "<h3>Canva Pro Chính Hãng</h3><ul><li>Sử dụng toàn bộ tính năng Pro & AI Magic Studio.</li><li>Tải font chữ riêng, xóa phông nền ảnh/video cực nhanh.</li><li>Bảo hành full thời gian sử dụng.</li></ul>",
                'image' => 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'rating' => 4.9,
                'rating_count' => 312,
                'sold' => 4520,
                'plans' => [
                    ['name' => 'Canva Pro 1 Năm (Link Invite Giao Ngay)', 'duration_type' => 'year', 'duration_value' => 1, 'cost_price' => 35000, 'price' => 149000, 'sale_price' => 79000, 'is_instant' => true, 'stock_prefix' => 'CANVA-INV-1Y'],
                    ['name' => 'Canva Pro Vĩnh Viễn Edu', 'duration_type' => 'lifetime', 'duration_value' => null, 'cost_price' => 60000, 'price' => 249000, 'sale_price' => 149000, 'is_instant' => true, 'stock_prefix' => 'CANVA-EDU-LIFE'],
                ],
            ],
            [
                'category_id' => $catWindows->id,
                'name' => 'Key Windows 11 Pro Retail Bản Quyền',
                'slug' => 'key-windows-11-pro-retail',
                'short_description' => 'Key kích hoạt Windows 11 Pro chính hãng Microsoft, kích hoạt online, nhận cập nhật trọn đời.',
                'description' => "<h3>Key Windows 11 Pro Retail</h3><ul><li>Kích hoạt trực tiếp trong Windows Settings, không dùng crack/KMS.</li><li>Hỗ trợ cả Windows 10 Pro và Windows 11 Pro.</li><li>Giao key tự động ngay lập tức sau khi thanh toán.</li></ul>",
                'image' => 'https://images.unsplash.com/photo-1624571409412-1f253e1ecc89?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'rating' => 5.0,
                'rating_count' => 164,
                'sold' => 1980,
                'plans' => [
                    ['name' => 'Key Retail 1 PC (Vĩnh viễn)', 'duration_type' => 'lifetime', 'duration_value' => null, 'cost_price' => 55000, 'price' => 199000, 'sale_price' => 129000, 'is_instant' => true, 'stock_prefix' => 'WIN11-PRO'],
                    ['name' => 'Combo 5 Key cho Doanh Nghiệp', 'duration_type' => 'lifetime', 'duration_value' => null, 'cost_price' => 220000, 'price' => 750000, 'sale_price' => 499000, 'is_instant' => true, 'stock_prefix' => 'WIN11-5PC'],
                ],
            ],
            [
                'category_id' => $catOffice->id,
                'name' => 'Microsoft 365 Family + 1TB OneDrive',
                'slug' => 'microsoft-365-family-1tb',
                'short_description' => 'Trọn bộ Word, Excel, PowerPoint, Outlook bản quyền mới nhất kèm 1TB lưu trữ đám mây OneDrive.',
                'description' => "<h3>Microsoft 365 Chính Hãng</h3><ul><li>Cài đặt trên tối đa 5 thiết bị (Windows, macOS, iOS, Android).</li><li>Tặng ngay 1TB dung lượng OneDrive riêng tư bảo mật.</li></ul>",
                'image' => 'https://images.unsplash.com/photo-1587614382346-4ec70e388b28?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'rating' => 4.9,
                'rating_count' => 98,
                'sold' => 1120,
                'plans' => [
                    ['name' => 'Gói 1 Năm (Nâng cấp tài khoản chính chủ)', 'duration_type' => 'year', 'duration_value' => 1, 'cost_price' => 150000, 'price' => 350000, 'sale_price' => 249000, 'is_instant' => false, 'requires_customer_input' => true, 'customer_input_label' => 'Email tài khoản Microsoft'],
                    ['name' => 'Key Office 2021 Pro Plus (Vĩnh viễn)', 'duration_type' => 'lifetime', 'duration_value' => null, 'cost_price' => 90000, 'price' => 290000, 'sale_price' => 189000, 'is_instant' => true, 'stock_prefix' => 'OFF21-PRO'],
                ],
            ],
            [
                'category_id' => $catCanva->id,
                'name' => 'CapCut Pro Edit Video Chuyên Nghiệp',
                'slug' => 'capcut-pro-edit-video',
                'short_description' => 'Mở khóa toàn bộ hiệu ứng Pro, phụ đề tự động AI, xuất video 4K 60fps không watermark.',
                'description' => "<h3>CapCut Pro Full Tính Năng</h3><ul><li>Dùng được trên cả PC, Mac, iOS và Android.</li><li>Kho hiệu ứng, filter, giọng đọc AI & auto caption không giới hạn.</li></ul>",
                'image' => 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80',
                'is_featured' => true,
                'rating' => 4.8,
                'rating_count' => 142,
                'sold' => 1650,
                'plans' => [
                    ['name' => 'CapCut Pro 1 Tháng (Giao ngay)', 'duration_type' => 'month', 'duration_value' => 1, 'cost_price' => 35000, 'price' => 79000, 'sale_price' => 55000, 'is_instant' => true, 'stock_prefix' => 'CAPCUT-1M'],
                    ['name' => 'CapCut Pro 1 Năm (Giao ngay)', 'duration_type' => 'year', 'duration_value' => 1, 'cost_price' => 290000, 'price' => 690000, 'sale_price' => 490000, 'is_instant' => true, 'stock_prefix' => 'CAPCUT-1Y'],
                ],
            ],
            [
                'category_id' => $catYoutube->id,
                'name' => 'Spotify Premium Individual',
                'slug' => 'spotify-premium-individual',
                'short_description' => 'Nghe nhạc chất lượng 320kbps không quảng cáo, tải nhạc offline nghe mọi lúc mọi nơi.',
                'description' => "<h3>Spotify Premium</h3><ul><li>Giữ nguyên toàn bộ Playlist và lịch sử nghe nhạc của bạn.</li><li>Không quảng cáo, chuyển bài không giới hạn.</li></ul>",
                'image' => 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?auto=format&fit=crop&w=800&q=80',
                'is_featured' => false,
                'rating' => 4.9,
                'rating_count' => 77,
                'sold' => 910,
                'plans' => [
                    ['name' => 'Gói 6 Tháng (Giao ngay)', 'duration_type' => 'month', 'duration_value' => 6, 'cost_price' => 95000, 'price' => 199000, 'sale_price' => 149000, 'is_instant' => true, 'stock_prefix' => 'SPOTIFY-6M'],
                    ['name' => 'Gói 1 Năm (Giao ngay)', 'duration_type' => 'year', 'duration_value' => 1, 'cost_price' => 170000, 'price' => 349000, 'sale_price' => 259000, 'is_instant' => true, 'stock_prefix' => 'SPOTIFY-1Y'],
                ],
            ],
            [
                'category_id' => $catVpn->id,
                'name' => 'NordVPN & ExpressVPN Bản Quyền',
                'slug' => 'nordvpn-ban-quyen',
                'short_description' => 'Fake IP hơn 110 quốc gia, tốc độ cao không giới hạn băng thông, bảo mật kết nối Wi-Fi công cộng.',
                'description' => "<h3>NordVPN Bản Quyền</h3><ul><li>Kết nối đồng thời tới 10 thiết bị.</li><li>Tốc độ NordLynx siêu nhanh, xem phim và chơi game mượt mà.</li></ul>",
                'image' => 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
                'is_featured' => false,
                'rating' => 4.7,
                'rating_count' => 53,
                'sold' => 620,
                'plans' => [
                    ['name' => 'NordVPN 1 Năm (Giao ngay)', 'duration_type' => 'year', 'duration_value' => 1, 'cost_price' => 80000, 'price' => 220000, 'sale_price' => 149000, 'is_instant' => true, 'stock_prefix' => 'NORDVPN-1Y'],
                ],
            ],
        ];

        $createdPlans = [];
        $firstProduct = null;
        $firstPlan = null;

        foreach ($productsData as $idx => $pData) {
            $plans = $pData['plans'];
            unset($pData['plans']);
            $pData['sort_order'] = $idx + 1;
            $product = Product::create($pData);
            if (! $firstProduct) {
                $firstProduct = $product;
            }

            foreach ($plans as $pIdx => $planData) {
                $prefix = $planData['stock_prefix'] ?? null;
                unset($planData['stock_prefix']);
                $planData['product_id'] = $product->id;
                $planData['sort_order'] = $pIdx + 1;
                $plan = ProductPlan::create($planData);
                $createdPlans[] = ['product' => $product, 'plan' => $plan];

                if (! $firstPlan && $plan->is_instant) {
                    $firstPlan = $plan;
                }

                // Seed instant stock keys
                if ($plan->is_instant && $prefix) {
                    for ($i = 1; $i <= 8; $i++) {
                        $val = str_contains($prefix, 'WIN11') || str_contains($prefix, 'OFF21')
                            ? strtoupper(Str::random(5).'-'.Str::random(5).'-'.Str::random(5).'-'.Str::random(5).'-'.Str::random(5))
                            : "{$prefix}-".strtolower(Str::random(6))."@shopkey.vn | Pass: Sk@".random_int(100000, 999999);

                        ProductStock::create([
                            'plan_id' => $plan->id,
                            'stock_value' => $val,
                            'status' => 'available',
                        ]);
                    }
                }
            }
        }

        // 5. Flash Sale
        $flashSale = FlashSale::create([
            'name' => 'Siêu Sale Giờ Vàng - Giảm Sốc Đến 50%',
            'description' => 'Số lượng có hạn — Giao hàng tự động ngay sau khi thanh toán',
            'starts_at' => now()->subHours(2),
            'ends_at' => now()->addHours(18),
            'status' => true,
        ]);

        foreach (array_slice($createdPlans, 0, 4) as $entry) {
            $basePrice = $entry['plan']->effective_price;
            FlashSaleItem::create([
                'flash_sale_id' => $flashSale->id,
                'product_id' => $entry['product']->id,
                'plan_id' => $entry['plan']->id,
                'sale_price' => round($basePrice * 0.78, -3),
                'stock_limit' => 50,
                'sold_count' => random_int(18, 42),
            ]);
        }

        // 6. Coupons
        Coupon::create([
            'code' => 'SHOPKEY10',
            'type' => 'percent',
            'value' => 10,
            'min_order_amount' => 50000,
            'max_discount' => 50000,
            'max_uses' => 500,
            'used_count' => 42,
            'starts_at' => now()->subDays(5),
            'expires_at' => now()->addMonths(6),
            'status' => true,
        ]);
        Coupon::create([
            'code' => 'WELCOME20K',
            'type' => 'fixed',
            'value' => 20000,
            'min_order_amount' => 100000,
            'max_uses' => 200,
            'used_count' => 15,
            'starts_at' => now()->subDays(5),
            'expires_at' => now()->addMonths(6),
            'status' => true,
        ]);

        // 7. Banks
        Bank::create([
            'short_name' => 'MB Bank',
            'bank_code' => 'MB',
            'account_name' => 'NGUYEN THANH CONG',
            'account_number' => '0947838128',
            'branch' => 'Hồ Chí Minh',
            'status' => true,
        ]);
        Bank::create([
            'short_name' => 'Vietcombank',
            'bank_code' => 'VCB',
            'account_name' => 'NGUYEN THANH CONG',
            'account_number' => '1019888999',
            'branch' => 'Hà Nội',
            'status' => true,
        ]);
        Bank::create([
            'short_name' => 'ACB',
            'bank_code' => 'ACB',
            'account_name' => 'NGUYEN THANH CONG',
            'account_number' => '888666999',
            'branch' => 'Hồ Chí Minh',
            'status' => true,
        ]);

        // 8. Sliders & Banners
        Slider::create([
            'title' => 'Tài Khoản AI & Key Bản Quyền Giá Tốt Nhất',
            'subtitle' => 'ChatGPT Plus, Cursor Pro, Claude Pro, Windows 11, Office 365 — Giao hàng tự động 24/7 chỉ trong 3 giây.',
            'badge' => 'GIAO TỰ ĐỘNG 24/7',
            'image' => 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80',
            'link' => '/products',
            'sort_order' => 1,
            'status' => true,
        ]);
        Slider::create([
            'title' => 'Combo Giải Trí 4K — Netflix, YouTube, Spotify',
            'subtitle' => 'Tiết kiệm lên tới 65% so với mua lẻ. Bảo hành trọn thời gian sử dụng, hỗ trợ 1-1 nhanh chóng.',
            'badge' => 'TIẾT KIỆM 65%',
            'image' => 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1400&q=80',
            'link' => '/products?category=giai-tri-streaming',
            'sort_order' => 2,
            'status' => true,
        ]);

        Banner::create(['title' => 'Giao hàng tức thì', 'link' => '/products', 'position' => 'below_sliders', 'sort_order' => 1, 'status' => true]);
        Banner::create(['title' => 'Bảo hành 1 đổi 1', 'link' => '/policy', 'position' => 'below_sliders', 'sort_order' => 2, 'status' => true]);
        Banner::create(['title' => 'Thanh toán VietQR 24/7', 'link' => '/recharge', 'position' => 'below_sliders', 'sort_order' => 3, 'status' => true]);
        Banner::create(['title' => 'Hỗ trợ kỹ thuật tận tâm', 'link' => '/tickets', 'position' => 'below_sliders', 'sort_order' => 4, 'status' => true]);

        // 9. Blogs
        $blogCatGuide = BlogCategory::create(['name' => 'Hướng dẫn sử dụng', 'slug' => 'huong-dan-su-dung']);
        $blogCatNews = BlogCategory::create(['name' => 'Tin tức & Khuyến mãi', 'slug' => 'tin-tuc-khuyen-mai']);

        Blog::create([
            'category_id' => $blogCatGuide->id,
            'author_id' => $admin->id,
            'title' => 'Hướng dẫn kích hoạt Key Windows 11 Pro Retail chính hãng trong 1 phút',
            'slug' => 'huong-dan-kich-hoat-key-windows-11-pro',
            'excerpt' => 'Chi tiết từng bước nhập key bản quyền Windows 11 Pro an toàn, không mất dữ liệu và nhận cập nhật trực tiếp từ Microsoft.',
            'content' => '<p>Để kích hoạt Windows 11 Pro bằng key Retail mua tại ShopKey.vn, bạn chỉ cần mở <strong>Settings &gt; System &gt; Activation &gt; Change product key</strong>, dán mã key 25 ký tự và nhấn Activate.</p><p>Hệ thống sẽ xác thực trực tuyến với máy chủ Microsoft trong vài giây và gắn bản quyền số vào thiết bị của bạn.</p>',
            'thumbnail' => 'https://images.unsplash.com/photo-1633419461186-7d40a38105ec?auto=format&fit=crop&w=800&q=80',
            'views' => 420,
            'is_featured' => true,
            'status' => 'published',
            'published_at' => now()->subDays(3),
        ]);
        Blog::create([
            'category_id' => $blogCatNews->id,
            'author_id' => $admin->id,
            'title' => 'So sánh ChatGPT Plus và Cursor Pro: Lập trình viên nên chọn gói nào?',
            'slug' => 'so-sanh-chatgpt-plus-va-cursor-pro',
            'excerpt' => 'Phân tích chi tiết ưu nhược điểm của ChatGPT Plus và Cursor Pro để tối ưu hiệu suất lập trình hàng ngày.',
            'content' => '<p>Nếu bạn cần một trợ lý AI đa năng cho nghiên cứu, viết tài liệu và giải quyết bài toán tổng quát, <strong>ChatGPT Plus</strong> là lựa chọn hàng đầu.</p><p>Ngược lại, nếu công việc chính là viết code toàn thời gian trong IDE, <strong>Cursor Pro</strong> với khả năng hiểu toàn bộ codebase sẽ giúp bạn tăng tốc gấp 3 lần.</p>',
            'thumbnail' => 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
            'views' => 615,
            'is_featured' => true,
            'status' => 'published',
            'published_at' => now()->subDay(),
        ]);

        // 10. Sample Order, Transaction, Review & Support Ticket
        if ($firstProduct && $firstPlan) {
            $sampleOrder = ProductOrder::create([
                'trans_id' => 'SK'.now()->format('ymd').'0001',
                'user_id' => $customer->id,
                'product_id' => $firstProduct->id,
                'plan_id' => $firstPlan->id,
                'product_name' => $firstProduct->name,
                'plan_name' => $firstPlan->name,
                'quantity' => 1,
                'unit_price' => $firstPlan->effective_price,
                'total_price' => $firstPlan->effective_price,
                'discount_amount' => 0,
                'final_amount' => $firstPlan->effective_price,
                'cost_price' => $firstPlan->cost_price,
                'delivered_content' => 'CGPT-PLUS-1M-demo01@shopkey.vn | Pass: Sk@889911',
                'status' => 'completed',
                'payment_status' => 'paid',
                'order_source' => 'web',
                'expires_at' => now()->addMonth(),
            ]);

            Transaction::create([
                'user_id' => $customer->id,
                'type' => 'deposit',
                'amount_before' => 0,
                'amount_change' => 5500000,
                'amount_after' => 5500000,
                'description' => 'Nạp tiền tự động qua MB Bank',
                'reference_code' => 'NAP20260001',
            ]);

            Transaction::create([
                'user_id' => $customer->id,
                'type' => 'purchase',
                'amount_before' => 5500000,
                'amount_change' => -$firstPlan->effective_price,
                'amount_after' => 5500000 - $firstPlan->effective_price,
                'description' => "Thanh toán đơn hàng #{$sampleOrder->trans_id} - {$firstProduct->name}",
                'reference_code' => $sampleOrder->trans_id,
            ]);

            ProductReview::create([
                'user_id' => $customer->id,
                'product_id' => $firstProduct->id,
                'order_id' => $sampleOrder->id,
                'rating' => 5,
                'comment' => 'Giao hàng siêu nhanh trong 2 giây, tài khoản dùng mượt mà và hỗ trợ rất nhiệt tình!',
                'is_approved' => true,
            ]);

            $ticket = SupportTicket::create([
                'ticket_code' => 'TK-1001',
                'user_id' => $customer->id,
                'order_trans_id' => $sampleOrder->trans_id,
                'category' => 'order',
                'subject' => 'Hỏi về cách đổi mật khẩu tài khoản ChatGPT',
                'status' => 'answered',
                'priority' => 'normal',
            ]);

            SupportMessage::create([
                'ticket_id' => $ticket->id,
                'sender_id' => $customer->id,
                'sender_type' => 'user',
                'message' => 'Chào shop, mình vừa mua gói ChatGPT Plus 1 tháng, mình có được đổi mật khẩu không ạ?',
            ]);
            SupportMessage::create([
                'ticket_id' => $ticket->id,
                'sender_id' => $admin->id,
                'sender_type' => 'admin',
                'message' => 'Chào bạn! Đối với gói tài khoản cấp sẵn, bạn vui lòng giữ nguyên mật khẩu để hệ thống tự động bảo hành nhé. Cần hỗ trợ thêm bạn cứ nhắn tại đây!',
            ]);
        }
    }
}
