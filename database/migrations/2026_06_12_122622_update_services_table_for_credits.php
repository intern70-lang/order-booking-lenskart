<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->string('service_image')->nullable();
            $table->integer('delivery_days')->default(1);
            $table->integer('free_revisions')->default(0);
            $table->decimal('extra_revision_cost', 12, 2)->default(0);
            $table->renameColumn('price', 'base_credit_cost');
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn(['service_image', 'delivery_days', 'free_revisions', 'extra_revision_cost']);
            $table->renameColumn('base_credit_cost', 'price');
        });
    }
};
