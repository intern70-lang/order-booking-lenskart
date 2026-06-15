<?php

namespace App\Http\Controllers\Worker;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Worker;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $user   = Auth::user();
        $worker = Worker::where('user_id', $user->id)->firstOrFail();

        $activeOrders = Order::where('assigned_worker_id', $worker->id)
            ->whereIn('status', [Order::STATUS_ASSIGNED, Order::STATUS_IN_PROGRESS])
            ->with(['service', 'category', 'client'])
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(fn($o) => [
                'id'           => $o->id,
                'service_name' => $o->service?->name,
                'category_name'=> $o->category?->name,
                'client_name'  => $o->client?->name,
                'status'       => $o->status,
                'created_at'   => $o->created_at,
                'assigned_at'  => $o->assigned_at,
            ]);

        $stats = [
            'assigned'    => Order::where('assigned_worker_id', $worker->id)
                                ->where('status', Order::STATUS_ASSIGNED)->count(),
            'in_progress' => Order::where('assigned_worker_id', $worker->id)
                                ->where('status', Order::STATUS_IN_PROGRESS)->count(),
            'completed'   => Order::where('assigned_worker_id', $worker->id)
                                ->where('status', Order::STATUS_COMPLETED)->count(),
            'total'       => Order::where('assigned_worker_id', $worker->id)->count(),
        ];

        return Inertia::render('Worker/Dashboard', [
            'stats'        => $stats,
            'activeOrders' => $activeOrders,
        ]);
    }
}
