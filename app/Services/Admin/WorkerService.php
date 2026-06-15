<?php

namespace App\Services\Admin;

use App\Models\Role;
use App\Models\User;
use App\Models\Worker;
use App\Repositories\WorkerRepository;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Hash;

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
        $password = $data['password'] ?? 'password';
        $name = $data['name'];
        $email = $data['email'];

        unset($data['name'], $data['email'], $data['password']);

        $user = User::create([
            'name' => $name,
            'email' => $email,
            'phone' => $data['phone'] ?? null,
            'password' => Hash::make($password),
        ]);

        $role = Role::where('key', 'worker')->firstOrFail();
        $user->roles()->attach($role->id);

        return $this->workers->create([
            ...$data,
            'user_id' => $user->id,
            'status' => $data['status'] ?? 'active',
        ]);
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