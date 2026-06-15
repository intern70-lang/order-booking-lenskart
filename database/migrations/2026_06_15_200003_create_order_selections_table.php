<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_selections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('service_step_id')->constrained('service_steps')->cascadeOnDelete();
            $table->foreignId('service_step_option_id')->constrained('service_step_options')->cascadeOnDelete();
            // Snapshot columns so pricing history is preserved even if options change
            $table->string('step_name');
            $table->string('option_label');
            $table->unsignedInteger('credit_cost')->default(0);
            $table->timestamps();

            $table->index('order_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_selections');
    }
};
