<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class WalletController extends Controller
{
    public function index(): Response
    {
        $user   = Auth::user();
        $client = $user->client;

        $recentTransactions = Transaction::where('user_id', $user->id)
            ->with('order')
            ->orderByDesc('created_at')
            ->limit(10)
            ->get()
            ->map(fn($t) => [
                'id'          => $t->id,
                'type'        => $t->type,
                'credits'     => $t->credits,
                'description' => $t->description,
                'order_id'    => $t->order_id,
                'created_at'  => $t->created_at,
            ]);

        return Inertia::render('Client/Wallet', [
            'balance'            => $client?->credits ?? 0,
            'recentTransactions' => $recentTransactions,
        ]);
    }
}
