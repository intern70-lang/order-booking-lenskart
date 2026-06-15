<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_steps', function (Blueprint $table) {
            $table->string('description')->nullable();
        });

        Schema::table('service_step_options', function (Blueprint $table) {
            $table->renameColumn('name', 'label');
            $table->string('description')->nullable();
            $table->renameColumn('price_adjustment', 'credit_cost');
            $table->boolean('is_default')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('service_step_options', function (Blueprint $table) {
            $table->dropColumn(['description', 'is_default']);
            $table->renameColumn('label', 'name');
            $table->renameColumn('credit_cost', 'price_adjustment');
        });

        Schema::table('service_steps', function (Blueprint $table) {
            $table->dropColumn('description');
        });
    }
};
