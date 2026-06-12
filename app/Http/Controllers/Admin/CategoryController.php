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
}