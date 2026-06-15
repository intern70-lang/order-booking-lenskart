<?php

namespace App\Repositories;

use App\Models\Worker;
use Illuminate\Pagination\LengthAwarePaginator;

class WorkerRepository
{
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        $query = Worker::query()->with(['user', 'skillGroup']);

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

        $sortBy = $filters['sortBy'] ?? 'created_at';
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

    public function findOrFail(int $id): Worker
    {
        return Worker::query()->with(['user', 'skillGroup'])->findOrFail($id);
    }

    public function create(array $data): Worker
    {
        return Worker::query()->create($data);
    }

    public function update(Worker $worker, array $data): Worker
    {
        $worker->fill($data);
        $worker->save();
        return $worker;
    }

    public function delete(Worker $worker): void
    {
        $worker->delete();
    }

    public function list(array $filters = []): \Illuminate\Database\Eloquent\Collection
    {
        return Worker::query()->with('user', 'skillGroup')
            ->when(!empty($filters['status']), fn($q) => $q->where('status', $filters['status']))
            ->orderBy('created_at', 'desc')
            ->get();
    }
}