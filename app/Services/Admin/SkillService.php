<?php

namespace App\Services\Admin;

use App\Models\Skill;
use App\Repositories\SkillRepository;
use Illuminate\Pagination\LengthAwarePaginator;

class SkillService
{
    public function __construct(
        protected SkillRepository $repository
    ) {}

    public function list(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return $this->repository->paginate($filters, $perPage);
    }

    public function create(array $data): Skill
    {
        return $this->repository->create($data);
    }

    public function update(Skill $skill, array $data): Skill
    {
        return $this->repository->update($skill, $data);
    }

    public function delete(Skill $skill): void
    {
        $this->repository->delete($skill);
    }

    public function listAll(array $filters = [])
    {
        return $this->repository->list($filters);
    }
}