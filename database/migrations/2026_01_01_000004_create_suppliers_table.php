<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('suppliers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('type', 40)->default('SHOPKEY');
            $table->string('domain');
            $table->string('api_key')->nullable();
            $table->string('username')->nullable();
            $table->string('password')->nullable();
            $table->string('coupon')->nullable();
            $table->decimal('balance', 20, 2)->default(0);
            $table->decimal('markup_percent', 8, 2)->default(10); // % cộng thêm giá bán
            $table->decimal('rate', 12, 4)->default(1); // tỷ giá
            $table->boolean('round_money')->default(true);
            $table->boolean('sync_category')->default(true);
            $table->boolean('sync_image')->default(true);
            $table->boolean('update_name')->default(false);
            $table->boolean('update_price')->default(true);
            $table->boolean('auto_show')->default(true);
            $table->boolean('status')->default(true);
            $table->timestamp('last_synced_at')->nullable();
            $table->string('last_sync_message')->nullable();
            $table->timestamps();
        });

        Schema::table('products', function (Blueprint $table) {
            $table->foreignId('supplier_id')->nullable()->after('category_id')->constrained('suppliers')->nullOnDelete();
            $table->string('api_product_id')->nullable()->after('supplier_id');
        });

        Schema::table('product_plans', function (Blueprint $table) {
            $table->foreignId('supplier_id')->nullable()->after('product_id')->constrained('suppliers')->nullOnDelete();
            $table->string('api_plan_id')->nullable()->after('supplier_id');
            $table->integer('api_stock')->default(0)->after('api_plan_id');
            $table->timestamp('api_sync_time')->nullable()->after('api_stock');
        });
    }

    public function down(): void
    {
        Schema::table('product_plans', function (Blueprint $table) {
            $table->dropConstrainedForeignId('supplier_id');
            $table->dropColumn(['api_plan_id', 'api_stock', 'api_sync_time']);
        });
        Schema::table('products', function (Blueprint $table) {
            $table->dropConstrainedForeignId('supplier_id');
            $table->dropColumn('api_product_id');
        });
        Schema::dropIfExists('suppliers');
    }
};
