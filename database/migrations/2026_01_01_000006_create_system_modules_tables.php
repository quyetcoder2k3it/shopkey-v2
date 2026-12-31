<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('currencies', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('code', 10)->unique();
            $table->string('symbol_left', 10)->nullable();
            $table->string('symbol_right', 10)->nullable();
            $table->decimal('rate', 16, 4)->default(1);
            $table->boolean('is_default')->default(false);
            $table->boolean('status')->default(true);
            $table->timestamps();
        });

        Schema::create('languages', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('code', 10)->unique();
            $table->string('flag', 20)->nullable();
            $table->boolean('is_default')->default(false);
            $table->boolean('status')->default(true);
            $table->timestamps();
        });

        Schema::create('email_campaigns', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('subject');
            $table->string('target_group', 50)->default('all'); // all, buyers, admins
            $table->longText('content');
            $table->unsignedInteger('total_recipients')->default(0);
            $table->unsignedInteger('sent_count')->default(0);
            $table->enum('status', ['draft', 'queued', 'completed'])->default('draft');
            $table->timestamps();
        });

        Schema::create('automations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('type', 60); // sync_suppliers, clean_invoices, expire_orders, notify_telegram
            $table->unsignedInteger('schedule_minutes')->default(15);
            $table->text('description')->nullable();
            $table->boolean('status')->default(true);
            $table->timestamp('last_run_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('automations');
        Schema::dropIfExists('email_campaigns');
        Schema::dropIfExists('languages');
        Schema::dropIfExists('currencies');
    }
};
