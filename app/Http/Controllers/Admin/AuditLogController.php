<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'event']);
        $perPage = (int) ($request->input('perPage') ?: 20);

        $query = AuditLog::with('actor')
            ->when(!empty($filters['event']), fn($q) => $q->where('event', $filters['event']))
            ->when(!empty($filters['search']), fn($q) => $q->where(function ($q2) use ($filters) {
                $q2->where('event', 'like', "%{$filters['search']}%")
                   ->orWhere('entity_type', 'like', "%{$filters['search']}%");
            }))
            ->orderByDesc('created_at');

        $page = $query->paginate($perPage);

        return Inertia::render('Admin/AuditLogs', [
            'logs' => [
                'data'        => collect($page->items())->map(fn($l) => [
                    'id'          => $l->id,
                    'event'       => $l->event,
                    'entity_type' => $l->entity_type,
                    'entity_id'   => $l->entity_id,
                    'actor'       => $l->actor ? ['name' => $l->actor->name] : null,
                    'payload'     => $l->payload,
                    'created_at'  => $l->created_at,
                ]),
                'total'       => $page->total(),
                'perPage'     => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
            'filters' => $filters,
        ]);
    }
}
