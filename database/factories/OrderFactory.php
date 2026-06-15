<?php

namespace Database\Factories;

use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;

class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        return [
            'status' => $this->faker->randomElement(['pending', 'active', 'in_progress', 'completed']),
            'total_amount' => $this->faker->randomFloat(2, 50, 500),
            'credits_used' => $this->faker->numberBetween(1, 100),
            'internal_notes' => $this->faker->optional()->paragraph(),
        ];
    }
}