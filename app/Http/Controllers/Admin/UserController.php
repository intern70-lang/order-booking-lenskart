<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\User\StoreUserRequest;
use App\Http\Requests\Admin\User\UpdateUserRequest;
use App\Models\User;
use App\Services\Admin\UserService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class UserController extends Controller
{
    public function __construct(protected UserService $service) {}

    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'sortBy', 'sortDir']);
        $perPage = (int) ($request->input('perPage') ?: 15);

        $page = $this->service->list($filters, $perPage);

        return Inertia::render('Admin/Users', [
            'users' => [
                'data' => $page->items(),
                'total' => $page->total(),
                'perPage' => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
            'filters' => $filters,
        ]);
    }

    public function store(StoreUserRequest $request)
    {
        try {
            $this->service->create($request->validated());

            return back()->with('success', 'User created successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to create user.');
        }
    }

    public function update(User $user, UpdateUserRequest $request)
    {
        try {
            $this->service->update($user, $request->validated());

            return back()->with('success', 'User updated successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to update user.');
        }
    }

    public function destroy(User $user)
    {
        try {
            $this->service->delete($user);

            return back()->with('success', 'User deleted successfully.');
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Unable to delete user.');
        }
    }
}