<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_step_options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_step_id')->constrained('service_steps')->cascadeOnDelete();
            $table->string('name');
            $table->decimal('price_adjustment', 12, 2)->default(0);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_step_options');
    }
};
