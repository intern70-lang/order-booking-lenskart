<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();

            $table->foreignId('client_user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('service_id')->constrained('services')->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('categories')->nullOnDelete();

            $table->foreignId('assigned_worker_id')->nullable()->constrained('workers')->nullOnDelete();

            $table->string('status')->default('pending');

            // workflow timestamps
            $table->timestamp('assigned_at')->nullable();
            $table->timestamp('in_progress_at')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('revision_requested_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();

            $table->decimal('total_amount', 12, 2)->default(0);

            $table->text('internal_notes')->nullable();
            $table->timestamps();

            $table->index(['status']);
            $table->index(['client_user_id']);
            $table->index(['assigned_worker_id']);
            $table->index(['created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
