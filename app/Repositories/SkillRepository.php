<?php

namespace App\Repositories;

use App\Models\Skill;
use Illuminate\Pagination\LengthAwarePaginator;

class SkillRepository
{
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        $query = Skill::query()->with('group');

        if (!empty($filters['search'])) {
            $search = trim((string) $filters['search']);
            $query->where('name', 'like', "%{$search}%");
        }

        if (!empty($filters['skill_group_id'])) {
            $query->where('skill_group_id', $filters['skill_group_id']);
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

    public function findOrFail(int $id): Skill
    {
        return Skill::query()->with('group')->findOrFail($id);
    }

    public function create(array $data): Skill
    {
        return Skill::query()->create($data);
    }

    public function update(Skill $skill, array $data): Skill
    {
        $skill->fill($data);
        $skill->save();
        return $skill;
    }

    public function delete(Skill $skill): void
    {
        $skill->delete();
    }

    public function list(array $filters = []): \Illuminate\Database\Eloquent\Collection
    {
        return Skill::query()
            ->with('group')
            ->when(!empty($filters['skill_group_id']), fn($q) => $q->where('skill_group_id', $filters['skill_group_id']))
            ->orderBy('name', 'asc')
            ->get();
    }
}