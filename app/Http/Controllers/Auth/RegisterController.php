<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Client;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;

class RegisterController extends Controller
{
    public function show()
    {
        return Inertia::render('Auth/Register');
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        // Assign client role
        $clientRole = Role::where('key', 'client')->firstOrFail();
        $user->roles()->attach($clientRole->id);

        // Auto-create client profile for the user
        Client::create([
            'user_id' => $user->id,
            'credits' => 0,
            'wallet_balance' => 0,
            'status' => 'active',
        ]);

        return redirect('/')->with('success', 'Registration successful! Please login.');
    }
}