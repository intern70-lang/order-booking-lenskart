<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Client;
use App\Models\Order;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use App\Models\Worker;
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
        // Create roles
        $adminRole = Role::firstOrCreate([
            'key' => 'admin',
            'name' => 'Admin',
        ]);

        $workerRole = Role::firstOrCreate([
            'key' => 'worker',
            'name' => 'Worker',
        ]);

        $clientRole = Role::firstOrCreate([
            'key' => 'client',
            'name' => 'Client',
        ]);

        // Create admin user (or get existing)
        $admin = User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin',
                'password' => bcrypt('password'),
            ]
        );
        $admin->roles()->syncWithoutDetaching([$adminRole->id]);

        // Create worker user and worker (or get existing)
        $workerUser = User::firstOrCreate(
            ['email' => 'worker@example.com'],
            [
                'name' => 'John Worker',
                'password' => bcrypt('password'),
            ]
        );
        $workerUser->roles()->syncWithoutDetaching([$workerRole->id]);
        $worker = Worker::firstOrCreate(
            ['user_id' => $workerUser->id],
            [
                'status' => 'active',
                'skills' => 'Design, Development',
                'phone' => '555-1234',
            ]
        );

        // Create client user and client (or get existing)
        $clientUser = User::firstOrCreate(
            ['email' => 'client@example.com'],
            [
                'name' => 'Jane Client',
                'password' => bcrypt('password'),
            ]
        );
        $clientUser->roles()->syncWithoutDetaching([$clientRole->id]);
        $client = Client::firstOrCreate(
            ['user_id' => $clientUser->id],
            [
                'credits' => 10,
                'status' => 'active',
            ]
        );

        // Create categories
        $category1 = Category::firstOrCreate(['slug' => 'design'], ['name' => 'Design']);
        $category2 = Category::firstOrCreate(['slug' => 'development'], ['name' => 'Development']);

        // Create services
        $service1 = Service::firstOrCreate(
            ['name' => 'Logo Design'],
            [
                'description' => 'Professional logo design service',
                'base_credit_cost' => 5,
                'category_id' => $category1->id,
                'slug' => 'logo-design',
                'delivery_days' => 3,
                'free_revisions' => 1,
                'extra_revision_cost' => 2,
            ]
        );

        $service2 = Service::firstOrCreate(
            ['name' => 'Web Development'],
            [
                'description' => 'Full stack web development',
                'base_credit_cost' => 10,
                'category_id' => $category2->id,
                'slug' => 'web-development',
                'delivery_days' => 7,
                'free_revisions' => 2,
                'extra_revision_cost' => 5,
            ]
        );

        // Create orders only if none exist
        if (Order::count() === 0) {
            Order::factory()->count(5)->create([
                'client_user_id' => $clientUser->id,
                'service_id' => $service1->id,
                'category_id' => $category1->id,
                'assigned_worker_id' => $worker->id,
            ]);

            Order::factory()->count(3)->create([
                'client_user_id' => $clientUser->id,
                'service_id' => $service2->id,
                'category_id' => $category2->id,
                'status' => 'completed',
            ]);
        }
    }
}