<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('workers', function (Blueprint $table) {
            $table->dropColumn('skills');
        });

        Schema::table('clients', function (Blueprint $table) {
            $table->dropColumn('wallet_balance');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('workers', function (Blueprint $table) {
            $table->string('skills')->nullable();
        });

        Schema::table('clients', function (Blueprint $table) {
            $table->decimal('wallet_balance', 10, 2)->default(0);
        });
    }
};
