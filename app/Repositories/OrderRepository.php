<?php

namespace App\Repositories;

use App\Models\Order;
use Illuminate\Pagination\LengthAwarePaginator;

class OrderRepository
{
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        $query = Order::query()
            ->with(['client', 'service', 'category', 'assignedWorker.user']);

        if (!empty($filters['search'])) {
            $search = trim((string) $filters['search']);
            $query->where(function ($q) use ($search) {
                $q->where('id', 'like', "%{$search}%")
                    ->orWhereHas('client', function ($client) use ($search) {
                        $client->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    })
                    ->orWhereHas('service', function ($service) use ($search) {
                        $service->where('name', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $sortBy = $filters['sortBy'] ?? 'created_at';
        $sortDir = $filters['sortDir'] ?? 'desc';

        $allowedSort = ['id', 'status', 'total_amount', 'created_at', 'updated_at'];
        if (!in_array($sortBy, $allowedSort, true)) {
            $sortBy = 'created_at';
        }
        if (!in_array(strtolower((string) $sortDir), ['asc', 'desc'], true)) {
            $sortDir = 'desc';
        }

        $query->orderBy($sortBy, $sortDir);

        return $query->paginate($perPage)->withQueryString();
    }

    public function findOrFail(int $id): Order
    {
        return Order::query()
            ->with(['client', 'service', 'category', 'assignedWorker.user', 'fieldValues', 'deliverables'])
            ->findOrFail($id);
    }

    public function list(array $filters = []): \Illuminate\Database\Eloquent\Collection
    {
        return Order::query()
            ->with(['client', 'service', 'category', 'assignedWorker.user'])
            ->when(!empty($filters['status']), fn($q) => $q->where('status', $filters['status']))
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function assignWorker(Order $order, int $workerId): Order
    {
        $order->assigned_worker_id = $workerId;
        $order->assigned_at = now();
        $order->save();

        return $order;
    }

    public function cancel(Order $order): Order
    {
        $order->status = 'cancelled';
        $order->cancelled_at = now();
        $order->save();

        return $order;
    }
}