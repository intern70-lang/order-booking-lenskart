<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'role_type')) {
            return;
        }

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role_type');
        });
    }

    public function down(): void
    {
        if (Schema::hasColumn('users', 'role_type')) {
            return;
        }

        Schema::table('users', function (Blueprint $table) {
            $table->enum('role_type', ['admin', 'worker', 'client'])->nullable()->after('email');
            $table->index(['role_type']);
        });
    }
};
