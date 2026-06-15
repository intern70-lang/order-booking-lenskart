<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\DynamicField;
use App\Models\Order;
use App\Models\OrderDeliverable;
use App\Models\OrderFieldValue;
use App\Models\Service;
use App\Models\Transaction;
use App\Models\User;
use App\Models\Worker;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $client = User::where('email', 'client@example.com')->first();
        
        if (!$client) {
            $this->command->error('Client client@example.com not found. Please seed users first.');
            return;
        }

        $service = Service::first();
        $category = Category::first();
        $worker = Worker::first();
        $dynamicFields = DynamicField::all();

        if (!$service) {
            $this->command->error('No services found. Please seed services first.');
            return;
        }

        $ordersData = [
            ['status' => 'pending', 'total_amount' => 150.00, 'field_values' => ['Brand Logo Design', 'Need a modern minimalist logo for my tech startup']],
            ['status' => 'assigned', 'total_amount' => 300.00, 'assigned_at' => Carbon::now()->subDays(2), 'field_values' => ['Website Redesign', 'Complete redesign of existing e-commerce website']],
            ['status' => 'in_progress', 'total_amount' => 500.00, 'assigned_at' => Carbon::now()->subDays(5), 'in_progress_at' => Carbon::now()->subDays(3), 'field_values' => ['Mobile App Design', 'UI/UX design for iOS and Android app']],
            ['status' => 'submitted', 'total_amount' => 750.00, 'assigned_at' => Carbon::now()->subDays(10), 'in_progress_at' => Carbon::now()->subDays(9), 'submitted_at' => Carbon::now()->subDays(1), 'field_values' => ['Complete Brand Identity', 'Logo color palette and brand guidelines'], 'deliverables' => [['type' => 'file', 'name' => 'logo-package.zip', 'size' => 2500000], ['type' => 'file', 'name' => 'brand-guidelines.pdf', 'size' => 1500000]]],
            ['status' => 'revision_requested', 'total_amount' => 450.00, 'assigned_at' => Carbon::now()->subDays(7), 'in_progress_at' => Carbon::now()->subDays(6), 'submitted_at' => Carbon::now()->subDays(3), 'revision_requested_at' => Carbon::now()->subDays(2), 'field_values' => ['Social Media Kit', 'Graphics for Instagram Facebook and LinkedIn'], 'deliverables' => [['type' => 'image', 'name' => 'instagram-post.png', 'size' => 450000]]],
            ['status' => 'completed', 'total_amount' => 1200.00, 'assigned_at' => Carbon::now()->subDays(20), 'in_progress_at' => Carbon::now()->subDays(19), 'submitted_at' => Carbon::now()->subDays(10), 'completed_at' => Carbon::now()->subDays(5), 'field_values' => ['Custom Web Application', 'Full-stack web app with admin dashboard'], 'deliverables' => [['type' => 'file', 'name' => 'source-code.zip', 'size' => 15000000], ['type' => 'file', 'name' => 'documentation.pdf', 'size' => 500000]], 'transaction' => ['type' => 'credit', 'amount' => 1200.00]],
            ['status' => 'cancelled', 'total_amount' => 200.00, 'assigned_at' => Carbon::now()->subDays(30), 'cancelled_at' => Carbon::now()->subDays(25), 'field_values' => ['Initial Consultation', 'One-hour consulting call (cancelled)']],
        ];

        foreach ($ordersData as $orderData) {
            $fieldValuesData = $orderData['field_values'] ?? [];
            $deliverablesData = $orderData['deliverables'] ?? [];
            $transactionData = $orderData['transaction'] ?? null;
            
            unset($orderData['field_values'], $orderData['deliverables'], $orderData['transaction']);

            $order = Order::create([
                'client_user_id' => $client->id,
                'service_id' => $service->id,
                'category_id' => $category?->id,
                'assigned_worker_id' => $worker?->id,
                'status' => $orderData['status'],
                'total_amount' => $orderData['total_amount'],
                'credits_used' => $service->base_credit_cost ?? 0,
                'assigned_at' => $orderData['assigned_at'] ?? null,
                'in_progress_at' => $orderData['in_progress_at'] ?? null,
                'submitted_at' => $orderData['submitted_at'] ?? null,
                'revision_requested_at' => $orderData['revision_requested_at'] ?? null,
                'completed_at' => $orderData['completed_at'] ?? null,
                'cancelled_at' => $orderData['cancelled_at'] ?? null,
            ]);

            if ($dynamicFields->count() > 0 && !empty($fieldValuesData)) {
                $i = 0;
                foreach ($fieldValuesData as $value) {
                    if ($i < $dynamicFields->count()) {
                        OrderFieldValue::create(['order_id' => $order->id, 'dynamic_field_id' => $dynamicFields[$i]->id, 'value_text' => $value]);
                        $i++;
                    }
                }
            }

            if (!empty($deliverablesData)) {
                foreach ($deliverablesData as $deliverable) {
                    OrderDeliverable::create(['order_id' => $order->id, 'uploaded_by_user_id' => $worker?->user_id, 'type' => $deliverable['type'], 'disk' => 'public', 'path' => 'deliverables/' . $deliverable['name'], 'original_name' => $deliverable['name'], 'size_bytes' => $deliverable['size']]);
                }
            }

            if ($transactionData && in_array($order->status, ['completed', 'submitted'])) {
                Transaction::create(['order_id' => $order->id, 'user_id' => $client->id, 'type' => $transactionData['type'], 'amount' => $transactionData['amount'], 'status' => 'posted']);
            }

            $this->command->info("Created order #{$order->id} with status: {$order->status}");
        }

        Transaction::create(['user_id' => $client->id, 'type' => 'credit', 'amount' => 500.00, 'status' => 'posted', 'metadata' => json_encode(['description' => 'Initial deposit'])]);
        Transaction::create(['user_id' => $client->id, 'type' => 'credit', 'amount' => 250.00, 'status' => 'posted', 'metadata' => json_encode(['description' => 'Additional credits'])]);

        $this->command->info('Order seeding completed!');
    }
}
