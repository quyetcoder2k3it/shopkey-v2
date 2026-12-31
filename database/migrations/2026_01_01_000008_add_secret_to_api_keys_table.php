<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('api_keys', 'secret')) {
            Schema::table('api_keys', function (Blueprint $table) {
                $table->string('secret', 120)->nullable()->after('key');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('api_keys', 'secret')) {
            Schema::table('api_keys', function (Blueprint $table) {
                $table->dropColumn('secret');
            });
        }
    }
};
