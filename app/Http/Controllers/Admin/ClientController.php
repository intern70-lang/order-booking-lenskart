<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Client\StoreClientRequest;
use App\Http\Requests\Admin\Client\UpdateClientRequest;
use App\Http\Requests\Admin\Client\AddCreditsRequest;
use App\Models\Client;
use App\Models\Order;
use App\Models\Transaction;
use App\Services\Admin\ClientService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class ClientController extends Controller
{
    public function __construct(protected ClientService $service) {}

    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'sortBy', 'sortDir', 'status']);
        $perPage = (int) ($request->input('perPage') ?: 15);

        $page = $this->service->list($filters, $perPage);

        $clientsData = collect($page->items())->map(function ($client) {
            return [
                'id'         => $client->id,
                'user_id'    => $client->user_id,
                'user'       => $client->user ? [
                    'name'  => $client->user->name,
                    'email' => $client->user->email,
                ] : null,
                'credits'    => $client->credits,
                'status'     => $client->status,
                'created_at' => $client->created_at,
            ];
        });

        return Inertia::render('Admin/Clients', [
            'clients' => [
                'data'        => $clientsData,
                'total'       => $page->total(),
                'perPage'     => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
            'filters' => $filters,
        ]);
    }

    public function show(Client $client): Response
    {
        $client = $this->service->findOrFail($client->id);

        $orders = Order::where('client_user_id', $client->user_id)
            ->with(['service', 'category'])
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get()
            ->map(fn($o) => [
                'id'           => $o->id,
                'service'      => $o->service ? ['name' => $o->service->name] : null,
                'category'     => $o->category ? ['name' => $o->category->name] : null,
                'credits_used' => $o->credits_used,
                'status'       => $o->status,
                'created_at'   => $o->created_at,
            ]);

        $transactions = Transaction::where('user_id', $client->user_id)
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get()
            ->map(fn($t) => [
                'id'          => $t->id,
                'type'        => $t->type,
                'credits'     => $t->credits,
                'amount'      => $t->amount,
                'description' => $t->description,
                'created_at'  => $t->created_at,
            ]);

        return Inertia::render('Admin/Clients/Show', [
            'client' => [
                'id'      => $client->id,
                'user_id' => $client->user_id,
                'user'    => $client->user ? [
                    'name'  => $client->user->name,
                    'email' => $client->user->email,
                ] : null,
                'credits' => $client->credits,
                'status'  => $client->status,
            ],
            'orders'       => $orders,
            'transactions' => $transactions,
        ]);
    }

    public function store(StoreClientRequest $request)
    {
        try {
            $this->service->create($request->validated());
            return back()->with('success', 'Client created successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to create client.');
        }
    }

    public function update(Client $client, UpdateClientRequest $request)
    {
        try {
            $this->service->update($client, $request->validated());
            return back()->with('success', 'Client updated successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to update client.');
        }
    }

    public function destroy(Client $client)
    {
        try {
            $this->service->delete($client);
            return back()->with('success', 'Client deleted successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to delete client.');
        }
    }

    public function addCredits(Client $client, AddCreditsRequest $request)
    {
        try {
            $this->service->addCredits(
                $client,
                (int) $request->input('credits'),
                $request->input('description', '')
            );
            return back()->with('success', 'Credits added successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to add credits.');
        }
    }
}