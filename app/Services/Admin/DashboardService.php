<?php

namespace App\Services\Admin;

use App\Models\Order;
use App\Models\Transaction;
use App\Models\Worker;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    public function getStats(): array
    {
        return [
            'total_revenue' => Transaction::where('type', 'credit')->sum('amount'),
            'total_orders'  => Order::count(),
            'active_users'  => User::query()->count(),
            'active_workers' => Worker::where('status', 'active')->count(),
            'pending_orders' => Order::where('status', 'pending')->count(),
            'escalations'   => 0, // Mocked for now
        ];
    }

    public function getRevenueChartData(): array
    {
        return Transaction::selectRaw("DATE_FORMAT(created_at, '%b') as date, DATE_FORMAT(created_at, '%Y-%m') as ym, SUM(amount) as revenue")
            ->where('type', 'credit')
            ->where('created_at', '>=', now()->subMonths(8))
            ->groupBy('date', 'ym')
            ->orderBy('ym', 'ASC')
            ->get()
            ->map(fn($r) => ['date' => $r->date, 'revenue' => (float) $r->revenue])
            ->toArray();
    }

    public function getOrdersChartData(): array
    {
        return Order::selectRaw("DATE_FORMAT(created_at, '%b') as month, DATE_FORMAT(created_at, '%Y-%m') as ym, COUNT(*) as count")
            ->where('created_at', '>=', now()->subMonths(8))
            ->groupBy('month', 'ym')
            ->orderBy('ym', 'ASC')
            ->get()
            ->map(fn($r) => ['month' => $r->month, 'count' => (int) $r->count])
            ->toArray();
    }

    public function getOrderStatusData(): array
    {
        return Order::selectRaw('status as type, COUNT(*) as value')
            ->groupBy('status')
            ->get()
            ->toArray();
    }

    public function getRecentOrders(): array
    {
        return Order::with(['client', 'service'])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => (string) $order->id,
                    'client' => $order->client ? $order->client->name : 'Unknown',
                    'service' => $order->service ? $order->service->name : 'Unknown',
                    'status' => $order->status,
                    'amount' => $order->total_amount,
                ];
            })
            ->toArray();
    }

    public function getTopWorkers(): array
    {
        return Worker::with('user')
            ->withCount(['orders' => function ($query) {
                $query->where('status', 'completed');
            }])
            ->orderByDesc('orders_count')
            ->take(4)
            ->get()
            ->map(function ($worker) {
                return [
                    'name' => $worker->user ? $worker->user->name : 'Unknown',
                    'orders' => $worker->orders_count,
                    'rating' => 4.8, // Mocked until reviews are built
                    'earnings' => '$0', // Mocked until worker wallets are built
                ];
            })
            ->toArray();
    }

    public function getTopServices(): array
    {
        $totalOrders = Order::count() ?: 1;
        
        return Order::select('service_id', DB::raw('COUNT(*) as count'))
            ->with('service')
            ->groupBy('service_id')
            ->orderByDesc('count')
            ->take(4)
            ->get()
            ->map(function ($order) use ($totalOrders) {
                return [
                    'name' => $order->service ? $order->service->name : 'Unknown',
                    'count' => $order->count,
                    'pct' => round(($order->count / $totalOrders) * 100)
                ];
            })
            ->toArray();
    }
}
