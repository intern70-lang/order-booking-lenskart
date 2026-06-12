<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dynamic_fields', function (Blueprint $table) {
            $table->id();
            $table->foreignId('template_id')->constrained('service_dynamic_form_templates')->cascadeOnDelete();

            $table->string('key'); // unique per template
            $table->string('type'); // text, textarea, number, dropdown, image_upload, file_upload etc.

            $table->string('label');
            $table->string('placeholder')->nullable();
            $table->text('help_text')->nullable();

            $table->boolean('required')->default(false);
            $table->boolean('unique')->default(false);
            $table->boolean('readonly')->default(false);
            $table->boolean('disabled')->default(false);
            $table->boolean('visible')->default(true);
            $table->boolean('searchable')->default(false);
            $table->boolean('sortable')->default(false);
            $table->boolean('filterable')->default(false);

            $table->integer('min_length')->nullable();
            $table->integer('max_length')->nullable();
            $table->decimal('min_value', 20, 6)->nullable();
            $table->decimal('max_value', 20, 6)->nullable();
            $table->string('regex_pattern')->nullable();

            $table->string('allowed_extensions')->nullable(); // csv
            $table->unsignedBigInteger('allowed_file_size')->nullable(); // bytes

            $table->json('validation_rules')->nullable();
            $table->json('config')->nullable(); // e.g. options for dropdown

            $table->integer('sort_order')->default(0);

            $table->timestamps();

            $table->index(['template_id', 'sort_order']);
            $table->unique(['template_id', 'key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dynamic_fields');
    }
};
