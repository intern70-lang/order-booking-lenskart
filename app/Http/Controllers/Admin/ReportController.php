<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Transaction;
use App\Models\Client;
use App\Models\Worker;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function index(): Response
    {
        // Summary stats
        $totalCreditsSpent = (int) Transaction::where('type', Transaction::TYPE_CREDIT_SPEND)->sum('credits') * -1;
        $totalOrders       = Order::count();
        $completedOrders   = Order::where('status', Order::STATUS_COMPLETED)->count();
        $avgCreditsPerOrder = $totalOrders > 0
            ? (int) Order::whereNotNull('credits_used')->avg('credits_used')
            : 0;
        $activeClients = Client::where('status', 'active')->count();

        // Monthly credits spent (last 8 months)
        $revenueChart = Transaction::selectRaw(
            "DATE_FORMAT(created_at, '%b') as month,
             DATE_FORMAT(created_at, '%Y-%m') as ym,
             ABS(SUM(credits)) as total_credits"
        )
            ->where('type', Transaction::TYPE_CREDIT_SPEND)
            ->where('created_at', '>=', now()->subMonths(8))
            ->groupBy('month', 'ym')
            ->orderBy('ym')
            ->get()
            ->map(fn($r) => ['month' => $r->month, 'credits' => (int) $r->total_credits]);

        // Monthly orders
        $ordersChart = Order::selectRaw(
            "DATE_FORMAT(created_at, '%b') as month,
             DATE_FORMAT(created_at, '%Y-%m') as ym,
             COUNT(*) as count"
        )
            ->where('created_at', '>=', now()->subMonths(8))
            ->groupBy('month', 'ym')
            ->orderBy('ym')
            ->get()
            ->map(fn($r) => ['month' => $r->month, 'count' => (int) $r->count]);

        // Top services
        $topServices = Order::select('service_id', DB::raw('COUNT(*) as count'))
            ->with('service')
            ->groupBy('service_id')
            ->orderByDesc('count')
            ->limit(5)
            ->get()
            ->map(fn($o) => [
                'name'  => $o->service?->name ?? 'Unknown',
                'count' => $o->count,
            ]);

        // Top clients by credits spent
        $topClients = Transaction::select('user_id', DB::raw('ABS(SUM(credits)) as total_spent'))
            ->where('type', Transaction::TYPE_CREDIT_SPEND)
            ->with('user')
            ->groupBy('user_id')
            ->orderByDesc('total_spent')
            ->limit(5)
            ->get()
            ->map(fn($t) => [
                'name'        => $t->user?->name ?? 'Unknown',
                'total_spent' => (int) $t->total_spent,
            ]);

        return Inertia::render('Admin/Reports', [
            'stats' => [
                'total_credits_spent'  => $totalCreditsSpent,
                'total_orders'         => $totalOrders,
                'completed_orders'     => $completedOrders,
                'avg_credits_per_order'=> $avgCreditsPerOrder,
                'active_clients'       => $activeClients,
            ],
            'revenueChart' => $revenueChart,
            'ordersChart'  => $ordersChart,
            'topServices'  => $topServices,
            'topClients'   => $topClients,
        ]);
    }
}
