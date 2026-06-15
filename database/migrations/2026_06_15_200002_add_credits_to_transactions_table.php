<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            // credits delta (positive = credit, negative = debit)
            $table->integer('credits')->default(0)->after('user_id');
            $table->string('description')->nullable()->after('credits');
            // credit_package_id for purchase records
            $table->foreignId('credit_package_id')
                ->nullable()
                ->after('description')
                ->constrained('credit_packages')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropConstrainedForeignId('credit_package_id');
            $table->dropColumn(['credits', 'description', 'credit_package_id']);
        });
    }
};
