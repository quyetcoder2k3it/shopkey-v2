<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('check_live_apis', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->enum('method', ['GET', 'POST'])->default('GET');
            $table->string('url', 500);
            $table->text('headers')->nullable();
            $table->text('body')->nullable();
            $table->string('live_keyword')->default('live');
            $table->unsignedInteger('timeout')->default(10);
            $table->boolean('status')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('check_live_apis');
    }
};
