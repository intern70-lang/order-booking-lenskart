<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'type', 'sortBy', 'sortDir']);
        $perPage = (int) ($request->input('perPage') ?: 20);

        $query = Transaction::with(['user', 'order'])
            ->when(!empty($filters['type']), fn($q) => $q->where('type', $filters['type']))
            ->when(!empty($filters['search']), function ($q) use ($filters) {
                $q->whereHas('user', fn($u) => $u->where('name', 'like', "%{$filters['search']}%")
                    ->orWhere('email', 'like', "%{$filters['search']}%"));
            });

        $sortBy  = in_array($filters['sortBy'] ?? '', ['id', 'credits', 'created_at']) ? $filters['sortBy'] : 'created_at';
        $sortDir = ($filters['sortDir'] ?? 'desc') === 'asc' ? 'asc' : 'desc';
        $query->orderBy($sortBy, $sortDir);

        $page = $query->paginate($perPage);

        return Inertia::render('Admin/Transactions', [
            'transactions' => [
                'data'        => $page->items(),
                'total'       => $page->total(),
                'perPage'     => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
            'filters' => $filters,
            'types'   => [
                Transaction::TYPE_CREDIT_PURCHASE,
                Transaction::TYPE_CREDIT_SPEND,
                Transaction::TYPE_REVISION_CHARGE,
                Transaction::TYPE_REFUND,
            ],
        ]);
    }
}
