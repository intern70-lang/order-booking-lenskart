<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->string('event');
            $table->text('entity_type')->nullable();
            $table->string('entity_id')->nullable();

            $table->foreignId('actor_user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->json('payload')->nullable();
            $table->timestamps();

            $table->index(['event']);
            $table->index(['created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
