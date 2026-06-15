<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('workers', function (Blueprint $table) {
            $table->integer('experience_years')->nullable()->after('bio');
            $table->string('portfolio_url')->nullable()->after('experience_years');
            $table->foreignId('skill_group_id')->nullable()->constrained('skill_groups')->nullOnDelete()->after('portfolio_url');

            // JSON array to store selected skills IDs (from skills table)
            $table->json('selected_skills')->nullable()->after('skill_group_id');
        });
    }

    public function down(): void
    {
        Schema::table('workers', function (Blueprint $table) {
            $table->dropColumn(['selected_skills', 'skill_group_id', 'portfolio_url', 'experience_years']);
        });
    }
};