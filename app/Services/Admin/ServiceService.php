<?php

namespace App\Services\Admin;

use App\Models\Service;
use App\Repositories\ServiceRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class ServiceService
{
    public function __construct(
        protected ServiceRepository $services
    ) {}

    public function list(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return $this->services->paginate($filters, $perPage);
    }

    public function create(array $data): Service
    {
        return $this->services->create($data);
    }

    public function update(Service $service, array $data): Service
    {
        return $this->services->update($service, $data);
    }

    public function delete(Service $service): void
    {
        $this->services->delete($service);
    }

    public function listAll(array $filters = [])
    {
        return $this->services->list($filters);
    }
}