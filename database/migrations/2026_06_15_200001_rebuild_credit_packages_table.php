<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Drop the broken table and recreate with proper columns
        Schema::dropIfExists('credit_packages');

        Schema::create('credit_packages', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->unsignedInteger('price_cents');         // real-money price e.g. 1000 = $10.00
            $table->unsignedInteger('base_credits');        // credits granted
            $table->unsignedInteger('bonus_credits')->default(0); // promo bonus
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('credit_packages');
    }
};
