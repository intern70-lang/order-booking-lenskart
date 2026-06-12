<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Basic seed for auth debugging (optional)
        // Creates a test admin user you can log in with.
        $user = User::factory()->create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
        ]);

        // Ensure a default password for the seed user.
        // Password hashing is handled by Laravel factory's default; if you changed it, update here.


        // Roles
        \App\Models\Role::firstOrCreate([
            'key' => 'admin',
            'name' => 'Admin',
        ]);

        // NOTE: user_roles pivot model (UserRole) is not implemented yet.
        // Keep seeder minimal until pivot model + related relations are ready.

    }
}
