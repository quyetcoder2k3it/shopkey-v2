<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('icon')->nullable();
            $table->text('description')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('status')->default(true);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('short_description', 500)->nullable();
            $table->longText('description')->nullable();
            $table->string('image')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->integer('sort_order')->default(0);
            $table->boolean('status')->default(true);
            $table->decimal('rating', 3, 2)->default(5.00);
            $table->unsignedInteger('rating_count')->default(0);
            $table->unsignedInteger('sold')->default(0);
            $table->timestamps();
        });

        Schema::create('product_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->enum('duration_type', ['day', 'month', 'year', 'lifetime'])->default('month');
            $table->unsignedInteger('duration_value')->nullable();
            $table->decimal('cost_price', 20, 2)->default(0);
            $table->decimal('price', 20, 2)->default(0);
            $table->decimal('sale_price', 20, 2)->default(0);
            $table->boolean('is_instant')->default(true);
            $table->boolean('requires_customer_input')->default(false);
            $table->string('customer_input_label')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('status')->default(true);
            $table->timestamps();
        });

        Schema::create('product_orders', function (Blueprint $table) {
            $table->id();
            $table->string('trans_id', 50)->unique();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->foreignId('plan_id')->nullable()->constrained('product_plans')->nullOnDelete();
            $table->string('product_name');
            $table->string('plan_name');
            $table->unsignedInteger('quantity')->default(1);
            $table->decimal('unit_price', 20, 2)->default(0);
            $table->decimal('total_price', 20, 2)->default(0);
            $table->string('coupon_code', 50)->nullable();
            $table->decimal('discount_amount', 20, 2)->default(0);
            $table->decimal('final_amount', 20, 2)->default(0);
            $table->decimal('cost_price', 20, 2)->default(0);
            $table->text('customer_input')->nullable();
            $table->longText('delivered_content')->nullable();
            $table->enum('status', ['pending', 'processing', 'completed', 'cancelled', 'refunded'])->default('pending');
            $table->enum('payment_status', ['pending', 'paid', 'refunded'])->default('paid');
            $table->string('order_source', 20)->default('web');
            $table->text('admin_note')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });

        Schema::create('product_stocks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('plan_id')->constrained('product_plans')->cascadeOnDelete();
            $table->foreignId('order_id')->nullable()->constrained('product_orders')->nullOnDelete();
            $table->text('stock_value');
            $table->enum('status', ['available', 'sold'])->default('available');
            $table->timestamps();
        });

        Schema::create('product_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('order_id')->nullable()->constrained('product_orders')->nullOnDelete();
            $table->unsignedTinyInteger('rating')->default(5);
            $table->text('comment');
            $table->boolean('is_approved')->default(true);
            $table->timestamps();
        });

        Schema::create('product_favorites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['user_id', 'product_id']);
        });

        Schema::create('cart_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->cascadeOnDelete();
            $table->string('session_id')->nullable()->index();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('plan_id')->constrained('product_plans')->cascadeOnDelete();
            $table->unsignedInteger('quantity')->default(1);
            $table->text('customer_input')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cart_items');
        Schema::dropIfExists('product_favorites');
        Schema::dropIfExists('product_reviews');
        Schema::dropIfExists('product_stocks');
        Schema::dropIfExists('product_orders');
        Schema::dropIfExists('product_plans');
        Schema::dropIfExists('products');
        Schema::dropIfExists('categories');
    }
};
