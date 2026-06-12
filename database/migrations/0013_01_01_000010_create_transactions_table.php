<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();

            // optional link to order
            $table->foreignId('order_id')->nullable()->constrained('orders')->nullOnDelete();

            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete(); // who paid/received

            $table->string('type'); // credit|debit
            $table->decimal('amount', 12, 2);
            $table->string('currency')->default('USD');

            $table->string('status')->default('posted'); // pending|posted|failed

            $table->text('metadata')->nullable();

            $table->timestamps();

            $table->index(['type']);
            $table->index(['created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
