<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_field_values', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('dynamic_field_id')->constrained('dynamic_fields')->cascadeOnDelete();

            $table->text('value_text')->nullable();
            $table->json('value_json')->nullable();
            $table->decimal('value_number', 20, 6)->nullable();

            $table->timestamps();

            $table->unique(['order_id', 'dynamic_field_id']);
            $table->index(['dynamic_field_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_field_values');
    }
};
