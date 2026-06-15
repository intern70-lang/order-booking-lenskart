<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function index(Request $request): Response
    {
        $user    = Auth::user();
        $type    = $request->input('type');
        $perPage = 20;

        $query = Transaction::where('user_id', $user->id)
            ->with('order')
            ->when($type, fn($q) => $q->where('type', $type))
            ->orderByDesc('created_at');

        $page = $query->paginate($perPage);

        return Inertia::render('Client/Transactions', [
            'transactions' => [
                'data'        => collect($page->items())->map(fn($t) => [
                    'id'          => $t->id,
                    'type'        => $t->type,
                    'credits'     => $t->credits,
                    'description' => $t->description,
                    'order_id'    => $t->order_id,
                    'status'      => $t->status,
                    'created_at'  => $t->created_at,
                ]),
                'total'       => $page->total(),
                'perPage'     => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
            'filters' => ['type' => $type],
            'types'   => [
                Transaction::TYPE_CREDIT_PURCHASE,
                Transaction::TYPE_CREDIT_SPEND,
                Transaction::TYPE_REVISION_CHARGE,
                Transaction::TYPE_REFUND,
            ],
        ]);
    }
}
