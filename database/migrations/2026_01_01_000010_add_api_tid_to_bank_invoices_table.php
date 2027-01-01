<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('bank_invoices', 'api_tid')) {
            Schema::table('bank_invoices', function (Blueprint $table) {
                $table->string('api_tid', 120)->nullable()->unique()->after('status');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('bank_invoices', 'api_tid')) {
            Schema::table('bank_invoices', function (Blueprint $table) {
                $table->dropColumn('api_tid');
            });
        }
    }
};
