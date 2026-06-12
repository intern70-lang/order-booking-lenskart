<?php

namespace App\Services\Admin;

use App\Models\Worker;
use App\Repositories\WorkerRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class WorkerService
{
    public function __construct(
        protected WorkerRepository $workers
    ) {}

    public function list(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return $this->workers->paginate($filters, $perPage);
    }

    public function create(array $data): Worker
    {
        return $this->workers->create($data);
    }

    public function update(Worker $worker, array $data): Worker
    {
        return $this->workers->update($worker, $data);
    }

    public function delete(Worker $worker): void
    {
        $this->workers->delete($worker);
    }

    public function listAll(array $filters = [])
    {
        return $this->workers->list($filters);
    }
}