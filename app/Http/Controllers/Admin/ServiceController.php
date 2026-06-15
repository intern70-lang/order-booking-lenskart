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

        $items = collect($page->items())->map(function ($s) {
            return array_merge((array) $s->toArray(), [
                'service_image_url' => $s->service_image
                    ? asset('storage/' . $s->service_image)
                    : null,
            ]);
        });

        return Inertia::render('Admin/Services', [
            'services' => [
                'data' => $items,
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
                'base_credit_cost' => $s->base_credit_cost,
            ]),
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/ServiceForm', [
            'service' => null,
            'categories' => \App\Models\Category::orderBy('name')->get(['id', 'name']),
            'skillGroups' => \App\Models\SkillGroup::with('skills')->orderBy('name')->get(),
        ]);
    }

    public function edit(Service $service)
    {
        $service->load(['category', 'skills']);

        $steps = \App\Models\ServiceStep::where('service_id', $service->id)
            ->with(['options' => function($q) {
                $q->orderBy('sort_order');
            }])
            ->orderBy('sort_order')
            ->get();

        $template = \App\Models\DynamicFormTemplate::where('service_id', $service->id)
            ->with(['fields' => function ($q) {
                $q->orderBy('sort_order');
            }])->first();

        return Inertia::render('Admin/ServiceForm', [
            'service' => $service,
            'steps' => $steps,
            'template' => $template,
            'categories' => \App\Models\Category::orderBy('name')->get(['id', 'name']),
            'skillGroups' => \App\Models\SkillGroup::with('skills')->orderBy('name')->get(),
        ]);
    }

    public function store(StoreServiceRequest $request)
    {
        try {
            $data = $request->validated();

            if ($request->hasFile('service_image')) {
                $data['service_image'] = $request->file('service_image')->store('services', 'public');
            }

            $service = $this->service->create($data);

            $this->processServiceRelations($service, $data);

            return redirect()->route('admin.services.index')->with('success', 'Service created successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to create service: ' . $e->getMessage());
        }
    }

    public function update(Service $service, UpdateServiceRequest $request)
    {
        try {
            $data = $request->validated();

            if ($request->hasFile('service_image')) {
                // Delete old image if exists
                if ($service->service_image) {
                    \Illuminate\Support\Facades\Storage::disk('public')->delete($service->service_image);
                }
                $data['service_image'] = $request->file('service_image')->store('services', 'public');
            }

            $service = $this->service->update($service, $data);

            $this->processServiceRelations($service, $data);

            return redirect()->route('admin.services.index')->with('success', 'Service updated successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to update service: ' . $e->getMessage());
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

    private function processServiceRelations(Service $service, array $data)
    {
        // 1. Process Skills
        if (isset($data['skills'])) {
            $service->skills()->sync($data['skills']);
        } else {
            $service->skills()->detach();
        }

        // 2. Process Steps & Options
        $stepsData = $data['steps'] ?? [];
        if (isset($data['steps']) || $service->steps()->exists()) {
            $incomingStepIds = collect($stepsData)->pluck('id')->filter(fn($id) => !str_starts_with($id, 'temp_'))->toArray();
            \App\Models\ServiceStep::where('service_id', $service->id)->whereNotIn('id', $incomingStepIds)->delete();

            foreach ($stepsData as $stepData) {
                $step = null;
                if (isset($stepData['id']) && !str_starts_with($stepData['id'], 'temp_')) {
                    $step = \App\Models\ServiceStep::where('service_id', $service->id)->find($stepData['id']);
                }

                if ($step) {
                    $step->update([
                        'name' => $stepData['name'],
                        'description' => $stepData['description'] ?? null,
                        'type' => $stepData['type'] ?? 'radio',
                        'is_required' => $stepData['is_required'] ?? true,
                        'sort_order' => $stepData['sort_order'] ?? 0,
                    ]);
                } else {
                    $step = \App\Models\ServiceStep::create([
                        'service_id' => $service->id,
                        'name' => $stepData['name'],
                        'description' => $stepData['description'] ?? null,
                        'type' => $stepData['type'] ?? 'radio',
                        'is_required' => $stepData['is_required'] ?? true,
                        'sort_order' => $stepData['sort_order'] ?? 0,
                    ]);
                }

                $optionsData = $stepData['options'] ?? [];
                $incomingOptionIds = collect($optionsData)->pluck('id')->filter(fn($id) => !str_starts_with($id, 'temp_'))->toArray();
                $step->options()->whereNotIn('id', $incomingOptionIds)->delete();

                foreach ($optionsData as $optionData) {
                    if (isset($optionData['id']) && !str_starts_with($optionData['id'], 'temp_')) {
                        $step->options()->where('id', $optionData['id'])->update([
                            'label' => $optionData['label'],
                            'description' => $optionData['description'] ?? null,
                            'credit_cost' => $optionData['credit_cost'] ?? 0,
                            'is_default' => $optionData['is_default'] ?? false,
                            'sort_order' => $optionData['sort_order'] ?? 0,
                        ]);
                    } else {
                        $step->options()->create([
                            'label' => $optionData['label'],
                            'description' => $optionData['description'] ?? null,
                            'credit_cost' => $optionData['credit_cost'] ?? 0,
                            'is_default' => $optionData['is_default'] ?? false,
                            'sort_order' => $optionData['sort_order'] ?? 0,
                        ]);
                    }
                }
            }
        }

        // 3. Process Schema Fields
        if (isset($data['fields'])) {
            $fields = $data['fields'];

            $template = \App\Models\DynamicFormTemplate::firstOrCreate([
                'service_id' => $service->id,
            ], [
                'name' => $service->name . ' Form Schema',
            ]);

            $incomingIds = collect($fields)->pluck('id')->filter(fn($id) => !str_starts_with($id, 'temp_'))->toArray();
            $template->fields()->whereNotIn('id', $incomingIds)->delete();

            foreach ($fields as $fieldData) {
                $fieldPayload = [
                    'key' => $fieldData['key'],
                    'type' => $fieldData['type'],
                    'label' => $fieldData['label'] ?? 'Unnamed',
                    'placeholder' => $fieldData['placeholder'] ?? null,
                    'help_text' => $fieldData['help_text'] ?? null,
                    'required' => $fieldData['required'] ?? false,
                    'visible' => $fieldData['visible'] ?? true,
                    'readonly' => $fieldData['readonly'] ?? false,
                    'regex_pattern' => $fieldData['regex_pattern'] ?? null,
                    'config' => $fieldData['config'] ?? [],
                    'sort_order' => $fieldData['sort_order'] ?? 0,
                ];

                if (isset($fieldData['id']) && !str_starts_with($fieldData['id'], 'temp_')) {
                    $template->fields()->where('id', $fieldData['id'])->update($fieldPayload);
                } else {
                    $template->fields()->create($fieldPayload);
                }
            }
        }
    }
}