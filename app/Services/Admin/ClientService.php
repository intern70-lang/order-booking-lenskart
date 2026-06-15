<?php

namespace App\Services\Admin;

use App\Models\Client;
use App\Repositories\ClientRepository;
use App\Services\WalletService;
use App\Models\Transaction;
use Illuminate\Pagination\LengthAwarePaginator;

class ClientService
{
    public function __construct(
        protected ClientRepository $clients,
        protected WalletService $wallet
    ) {}

    public function list(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return $this->clients->paginate($filters, $perPage);
    }

    public function findOrFail(int $id): Client
    {
        return $this->clients->findOrFail($id);
    }

    public function findByUserId(int $userId): ?Client
    {
        return $this->clients->findByUserId($userId);
    }

    public function create(array $data): Client
    {
        return $this->clients->create($data);
    }

    public function update(Client $client, array $data): Client
    {
        return $this->clients->update($client, $data);
    }

    public function delete(Client $client): void
    {
        $this->clients->delete($client);
    }

    public function listAll(array $filters = [])
    {
        return $this->clients->list($filters);
    }

    /** Add credits via WalletService (writes transaction row). */
    public function addCredits(Client $client, int $credits, string $description = ''): Transaction
    {
        return $this->wallet->addCredits(
            $client,
            $credits,
            Transaction::TYPE_CREDIT_PURCHASE,
            null,
            null,
            $description ?: "Admin manually added {$credits} credits"
        );
    }
}