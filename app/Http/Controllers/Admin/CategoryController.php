<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Category\StoreCategoryRequest;
use App\Http\Requests\Admin\Category\UpdateCategoryRequest;
use App\Models\Category;
use App\Services\Admin\CategoryService;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class CategoryController extends Controller
{
    public function __construct(protected CategoryService $service) {}

    public function index(): Response
    {
        $filters = request()->only(['search', 'sortBy', 'sortDir']);
        $perPage = (int) (request('perPage') ?: 15);

        $page = $this->service->list($filters, $perPage);

        return Inertia::render('Admin/Categories', [
            'categories' => [
                'data' => $page->items(),
                'total' => $page->total(),
                'perPage' => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
            'filters' => $filters,
        ]);
    }

    public function store(StoreCategoryRequest $request)
    {
        try {
            $category = $this->service->create($request->validated());

            return back()->with('success', 'Category created successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to create category.');
        }
    }

    public function update(Category $category, UpdateCategoryRequest $request)
    {
        try {
            $category = $this->service->update($category, $request->validated());

            return back()->with('success', 'Category updated successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to update category.');
        }
    }

    public function destroy(Category $category)
    {
        try {
            $this->service->delete($category);

            return back()->with('success', 'Category deleted successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to delete category.');
        }
    }
    public function schema(Category $category)
    {
        $template = $category->formTemplate()->with(['fields' => function ($query) {
            $query->orderBy('sort_order', 'asc');
        }])->first();

        return Inertia::render('Admin/CategorySchemaBuilder', [
            'category' => $category,
            'template' => $template,
            'fields' => $template ? $template->fields : [],
        ]);
    }

    public function saveSchema(Category $category)
    {
        $fields = request('fields', []);

        $template = $category->formTemplate()->firstOrCreate([
            'category_id' => $category->id,
        ], [
            'name' => $category->name . ' Default Template',
        ]);

        $incomingIds = collect($fields)->pluck('id')->filter(fn($id) => !str_starts_with($id, 'temp_'))->toArray();

        // Delete fields not in the incoming list
        $template->fields()->whereNotIn('id', $incomingIds)->delete();

        foreach ($fields as $fieldData) {
            $data = [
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
                $template->fields()->where('id', $fieldData['id'])->update($data);
            } else {
                $template->fields()->create($data);
            }
        }

        return back()->with('success', 'Form schema saved successfully.');
    }
}