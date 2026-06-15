<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Worker\StoreWorkerRequest;
use App\Http\Requests\Admin\Worker\UpdateWorkerRequest;
use App\Models\Skill;
use App\Models\SkillGroup;
use App\Models\User;
use App\Models\Worker;
use App\Services\Admin\WorkerService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class WorkerController extends Controller
{
    public function __construct(protected WorkerService $service) {}

    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'sortBy', 'sortDir', 'status']);
        $perPage = (int) ($request->input('perPage') ?: 15);

        $page = $this->service->list($filters, $perPage);

        $skillGroups = SkillGroup::orderBy('name')->get(['id', 'name']);
        $skills = Skill::orderBy('name')->get(['id', 'name', 'skill_group_id']);

        return Inertia::render('Admin/Workers', [
            'workers' => [
                'data' => $page->items(),
                'total' => $page->total(),
                'perPage' => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
            'skillGroups' => $skillGroups,
            'filters' => $filters,
            'skills' => $skills,
        ]);
    }

    public function store(StoreWorkerRequest $request)
    {
        try {
            $this->service->create($request->validated());

            return back()->with('success', 'Worker created successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to create worker.');
        }
    }

    public function update(Worker $worker, UpdateWorkerRequest $request)
    {
        try {
            $this->service->update($worker, $request->validated());

            return back()->with('success', 'Worker updated successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to update worker.');
        }
    }

    public function destroy(Worker $worker)
    {
        try {
            $this->service->delete($worker);

            return back()->with('success', 'Worker deleted successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to delete worker.');
        }
    }
}
