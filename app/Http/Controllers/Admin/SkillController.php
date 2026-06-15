<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Skill\StoreSkillRequest;
use App\Http\Requests\Admin\Skill\UpdateSkillRequest;
use App\Http\Requests\Admin\SkillGroup\StoreSkillGroupRequest;
use App\Http\Requests\Admin\SkillGroup\UpdateSkillGroupRequest;
use App\Models\Skill;
use App\Models\SkillGroup;
use App\Services\Admin\SkillService;
use App\Services\Admin\SkillGroupService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class SkillController extends Controller
{
    public function __construct(
        protected SkillService $skillService,
        protected SkillGroupService $groupService
    ) {}

    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'sortBy', 'sortDir', 'skill_group_id']);
        $perPage = (int) ($request->input('perPage') ?: 15);

        $page = $this->skillService->list($filters, $perPage);
        $groups = $this->groupService->listAll();

        return Inertia::render('Admin/Skills', [
            'skills' => [
                'data' => $page->items(),
                'total' => $page->total(),
                'perPage' => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
            'filters' => $filters,
            'skillGroups' => $groups,
        ]);
    }

    // Skill Group CRUD
    public function storeGroup(StoreSkillGroupRequest $request)
    {
        try {
            $this->groupService->create($request->validated());
            return back()->with('success', 'Skill group created successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to create skill group.');
        }
    }

    public function updateGroup(SkillGroup $skillGroup, UpdateSkillGroupRequest $request)
    {
        try {
            $this->groupService->update($skillGroup, $request->validated());
            return back()->with('success', 'Skill group updated successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to update skill group.');
        }
    }

    public function destroyGroup(SkillGroup $skillGroup)
    {
        try {
            $this->groupService->delete($skillGroup);
            return back()->with('success', 'Skill group deleted successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to delete skill group. It may have skills assigned.');
        }
    }

    // Skill CRUD
    public function store(StoreSkillRequest $request)
    {
        try {
            $this->skillService->create($request->validated());
            return back()->with('success', 'Skill created successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to create skill.');
        }
    }

    public function update(Skill $skill, UpdateSkillRequest $request)
    {
        try {
            $this->skillService->update($skill, $request->validated());
            return back()->with('success', 'Skill updated successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to update skill.');
        }
    }

    public function destroy(Skill $skill)
    {
        try {
            $this->skillService->delete($skill);
            return back()->with('success', 'Skill deleted successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to delete skill.');
        }
    }
}