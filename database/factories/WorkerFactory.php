<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Worker;
use Illuminate\Database\Eloquent\Factories\Factory;

class WorkerFactory extends Factory
{
    protected $model = Worker::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'status' => 'active',
            'skills' => $this->faker->words(3, true),
            'selected_skills' => [],
            'phone' => $this->faker->phoneNumber(),
            'bio' => $this->faker->paragraph(),
        ];
    }
}