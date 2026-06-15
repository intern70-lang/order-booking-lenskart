<?php

namespace App\Services\Admin;

use App\Models\SkillGroup;
use App\Repositories\SkillGroupRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class SkillGroupService
{
    public function __construct(
        protected SkillGroupRepository $repository
    ) {}

    public function list(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return $this->repository->paginate($filters, $perPage);
    }

    public function create(array $data): SkillGroup
    {
        return $this->repository->create($data);
    }

    public function update(SkillGroup $group, array $data): SkillGroup
    {
        return $this->repository->update($group, $data);
    }

    public function delete(SkillGroup $group): void
    {
        $this->repository->delete($group);
    }

    public function listAll(array $filters = [])
    {
        return $this->repository->list($filters);
    }
}