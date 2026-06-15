<?php

namespace App\Repositories;

use App\Models\SkillGroup;
use Illuminate\Pagination\LengthAwarePaginator;

class SkillGroupRepository
{
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        $query = SkillGroup::query()->withCount('skills');

        if (!empty($filters['search'])) {
            $search = trim((string) $filters['search']);
            $query->where('name', 'like', "%{$search}%");
        }

        $sortBy = $filters['sortBy'] ?? 'name';
        $sortDir = $filters['sortDir'] ?? 'asc';

        $allowedSort = ['id', 'name', 'created_at'];
        if (!in_array($sortBy, $allowedSort, true)) {
            $sortBy = 'name';
        }
        if (!in_array(strtolower((string) $sortDir), ['asc', 'desc'], true)) {
            $sortDir = 'asc';
        }

        $query->orderBy($sortBy, $sortDir);

        return $query->paginate($perPage)->withQueryString();
    }

    public function findOrFail(int $id): SkillGroup
    {
        return SkillGroup::query()->with('skills')->findOrFail($id);
    }

    public function create(array $data): SkillGroup
    {
        return SkillGroup::query()->create($data);
    }

    public function update(SkillGroup $group, array $data): SkillGroup
    {
        $group->fill($data);
        $group->save();
        return $group;
    }

    public function delete(SkillGroup $group): void
    {
        $group->delete();
    }

    public function list(array $filters = []): \Illuminate\Database\Eloquent\Collection
    {
        return SkillGroup::query()
            ->withCount('skills')
            ->orderBy('name', 'asc')
            ->get();
    }
}