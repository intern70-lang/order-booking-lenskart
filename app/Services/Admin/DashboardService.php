<?php

namespace App\Services\Admin;

use App\Models\Order;
use App\Models\Transaction;
use App\Models\Worker;
use App\Models\User;

class DashboardService
{
    public function getStats(): array
    {
        return [
            'total_revenue' => Transaction::where('type', 'credit')->sum('amount'),
            'total_orders'  => Order::count(),
            'active_users'  => User::query()->count(),
            'active_workers' => Worker::where('status', 'active')->count(),
        ];
    }

    public function getRevenueChartData(): array
    {
        // SQLite compatibility: DATE_FORMAT() doesn't exist.
        // Use SQLite strftime(). In MySQL this still works for month aggregation.
        return Transaction::selectRaw("strftime('%b', created_at) as date, strftime('%Y-%m', created_at) as ym, SUM(amount) as revenue")
            ->where('type', 'credit')
            ->where('created_at', '>=', now()->subMonths(8))
            ->groupByRaw("strftime('%Y-%m', created_at)")
            ->orderByRaw("ym ASC")
            ->get()
            ->map(fn($r) => ['date' => $r->date, 'revenue' => (float) $r->revenue])
            ->toArray();
    }

    public function getOrdersChartData(): array
    {
        return Order::selectRaw("strftime('%b', created_at) as month, strftime('%Y-%m', created_at) as ym, COUNT(*) as count")
            ->where('created_at', '>=', now()->subMonths(8))
            ->groupByRaw("strftime('%Y-%m', created_at)")
            ->orderByRaw("ym ASC")
            ->get()
            ->map(fn($r) => ['month' => $r->month, 'count' => (int) $r->count])
            ->toArray();
    }
}
