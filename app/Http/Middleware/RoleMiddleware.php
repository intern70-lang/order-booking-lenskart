<?php

namespace App\Http\Middleware;

use App\Models\Role;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, string $roleKey): Response
    {
        $user = $request->user();
        if (!$user) {
            return redirect()->route('login');
        }

        $roleId = Role::where('key', $roleKey)->value('id');
        if (!$roleId) {
            abort(403, 'Role not configured');
        }

        // user_roles pivot: user_id + role_id
        $hasRole = $user->roles()->where('roles.id', $roleId)->exists();

        if (!$hasRole) {
            abort(403);
        }

        return $next($request);
    }
}
