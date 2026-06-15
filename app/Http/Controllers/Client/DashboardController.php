<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Transaction;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $user   = Auth::user();
        $client = $user->client;

        $recentOrders = Order::where('client_user_id', $user->id)
            ->with(['service', 'category'])
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(fn($o) => [
                'id'           => $o->id,
                'service_name' => $o->service?->name,
                'category_name'=> $o->category?->name,
                'status'       => $o->status,
                'credits_used' => $o->credits_used ?? 0,
                'created_at'   => $o->created_at,
            ]);

        $stats = [
            'credits'          => $client?->credits ?? 0,
            'total_orders'     => Order::where('client_user_id', $user->id)->count(),
            'active_orders'    => Order::where('client_user_id', $user->id)
                                    ->whereNotIn('status', ['completed', 'cancelled'])
                                    ->count(),
            'completed_orders' => Order::where('client_user_id', $user->id)
                                    ->where('status', Order::STATUS_COMPLETED)
                                    ->count(),
        ];

        return Inertia::render('Client/Dashboard', [
            'stats'        => $stats,
            'recentOrders' => $recentOrders,
        ]);
    }
}
