<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;

class ServiceFactory extends Factory
{
    protected $model = Service::class;

    public function definition(): array
    {
        return [
            'category_id' => Category::factory(),
            'name' => $this->faker->words(3, true),
            'slug' => $this->faker->unique()->slug(),
            'description' => $this->faker->paragraph(),
            'base_credit_cost' => $this->faker->numberBetween(1, 20),
            'status' => 'active',
            'delivery_days' => $this->faker->numberBetween(1, 14),
            'free_revisions' => $this->faker->numberBetween(0, 3),
            'extra_revision_cost' => $this->faker->numberBetween(0, 10),
        ];
    }
}