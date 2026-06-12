<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Service\StoreServiceRequest;
use App\Http\Requests\Admin\Service\UpdateServiceRequest;
use App\Models\Service;
use App\Services\Admin\ServiceService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class ServiceController extends Controller
{
    public function __construct(protected ServiceService $service) {}

    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'sortBy', 'sortDir', 'category_id', 'status']);
        $perPage = (int) ($request->input('perPage') ?: 15);

        $page = $this->service->list($filters, $perPage);

        return Inertia::render('Admin/Services', [
            'services' => [
                'data' => $page->items(),
                'total' => $page->total(),
                'perPage' => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
            'filters' => $filters,
            'categories' => \App\Models\Category::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function list(Request $request)
    {
        $filters = $request->only(['category_id', 'status']);
        $services = $this->service->listAll($filters);

        return response()->json([
            'data' => $services->map(fn($s) => [
                'id' => $s->id,
                'name' => $s->name,
                'price' => $s->price,
            ]),
        ]);
    }

    public function store(StoreServiceRequest $request)
    {
        try {
            $service = $this->service->create($request->validated());

            return back()->with('success', 'Service created successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to create service.');
        }
    }

    public function update(Service $service, UpdateServiceRequest $request)
    {
        try {
            $service = $this->service->update($service, $request->validated());

            return back()->with('success', 'Service updated successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to update service.');
        }
    }

    public function destroy(Service $service)
    {
        try {
            $this->service->delete($service);

            return back()->with('success', 'Service deleted successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to delete service.');
        }
    }
}