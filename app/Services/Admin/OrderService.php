<?php

namespace App\Services\Admin;

use App\Models\Order;
use App\Models\Service;
use App\Models\Worker;
use App\Repositories\OrderRepository;

class OrderService
{
    public function __construct(
        protected OrderRepository $repository,
        protected OrderPricingService $pricing
    ) {}

    public function list(array $filters, int $perPage)
    {
        return $this->repository->paginate($filters, $perPage);
    }

    public function findOrFail(int $id)
    {
        return $this->repository->findOrFail($id);
    }

    public function calculateCreditsUsed(Service $service, array $selectedOptionIds = []): int
    {
        return $this->pricing->calculateForService($service, $selectedOptionIds);
    }

    public function recalculateCreditsUsed(Order $order, array $selectedOptionIds = []): int
    {
        return $this->pricing->recalculate($order, $selectedOptionIds);
    }

    public function assignWorker(Order $order, int $workerId): Order
    {
        Worker::query()->findOrFail($workerId);
        return $this->repository->assignWorker($order, $workerId);
    }

    public function cancelOrder(Order $order): Order
    {
        return $this->repository->cancel($order);
    }

    public function completeOrder(Order $order): Order
    {
        $order->update([
            'status'       => Order::STATUS_COMPLETED,
            'completed_at' => now(),
        ]);
        return $order->fresh();
    }

    public function markInProgress(Order $order): Order
    {
        $order->update([
            'status'         => Order::STATUS_IN_PROGRESS,
            'in_progress_at' => now(),
        ]);
        return $order->fresh();
    }
}