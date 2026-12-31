<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->unique()->nullable()->after('name');
            $table->string('phone', 30)->nullable()->after('email');
            $table->string('avatar')->nullable()->after('phone');
            $table->decimal('balance', 20, 2)->default(0)->after('password');
            $table->decimal('total_deposit', 20, 2)->default(0)->after('balance');
            $table->decimal('total_spent', 20, 2)->default(0)->after('total_deposit');
            $table->decimal('affiliate_balance', 20, 2)->default(0)->after('total_spent');
            $table->string('ref_code', 32)->unique()->nullable()->after('affiliate_balance');
            $table->foreignId('referred_by')->nullable()->constrained('users')->nullOnDelete()->after('ref_code');
            $table->string('role', 20)->default('user')->after('referred_by');
            $table->boolean('is_banned')->default(false)->after('role');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('referred_by');
            $table->dropColumn([
                'username', 'phone', 'avatar', 'balance', 'total_deposit',
                'total_spent', 'affiliate_balance', 'ref_code', 'role', 'is_banned',
            ]);
        });
    }
};
