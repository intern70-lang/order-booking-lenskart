<?php

namespace App\Repositories;

use App\Models\Client;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class ClientRepository
{
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        $query = Client::query()->with('user');

        if (!empty($filters['search'])) {
            $search = trim((string) $filters['search']);
            $query->where(function ($q) use ($search) {
                $q->whereHas('user', function ($user) use ($search) {
                    $user->where('name', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%");
                });
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $sortBy  = $filters['sortBy'] ?? 'created_at';
        $sortDir = $filters['sortDir'] ?? 'desc';

        $allowedSort = ['id', 'status', 'created_at', 'updated_at'];
        if (!in_array($sortBy, $allowedSort, true)) {
            $sortBy = 'created_at';
        }
        if (!in_array(strtolower((string) $sortDir), ['asc', 'desc'], true)) {
            $sortDir = 'desc';
        }

        $query->orderBy($sortBy, $sortDir);

        return $query->paginate($perPage)->withQueryString();
    }

    public function findOrFail(int $id): Client
    {
        return Client::query()->with('user')->findOrFail($id);
    }

    public function findByUserId(int $userId): ?Client
    {
        return Client::query()->where('user_id', $userId)->first();
    }

    public function create(array $data): Client
    {
        return Client::query()->create($data);
    }

    public function update(Client $client, array $data): Client
    {
        $client->fill($data);
        $client->save();

        return $client;
    }

    public function delete(Client $client): void
    {
        $client->delete();
    }

    public function list(array $filters = []): Collection
    {
        return Client::query()
            ->with('user')
            ->when(!empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function addCredits(Client $client, int $credits): Client
    {
        $client->increment('credits', $credits);

        return $client->fresh();
    }

    public function deductCredits(Client $client, int $credits): bool
    {
        if ($client->credits < $credits) {
            return false;
        }

        $client->decrement('credits', $credits);

        return true;
    }
}