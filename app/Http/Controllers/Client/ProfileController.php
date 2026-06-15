<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class ProfileController extends Controller
{
    public function index(): Response
    {
        $user = Auth::user();

        return Inertia::render('Client/Profile', [
            'profile' => [
                'name'  => $user->name,
                'email' => $user->email,
                'phone' => $user->phone ?? null,
            ],
        ]);
    }

    public function update(Request $request)
    {
        $user = Auth::user();

        $data = $request->validate([
            'name'  => 'required|string|max:255',
            'phone' => 'nullable|string|max:30',
        ]);

        try {
            $user->fill($data)->save();
            return back()->with('success', 'Profile updated.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to update profile.');
        }
    }

    public function updatePassword(Request $request)
    {
        $user = Auth::user();

        $request->validate([
            'current_password' => ['required', function ($attr, $val, $fail) use ($user) {
                if (! Hash::check($val, $user->password)) {
                    $fail('Current password is incorrect.');
                }
            }],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);

        try {
            $user->update(['password' => Hash::make($request->input('password'))]);
            return back()->with('success', 'Password changed successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to change password.');
        }
    }
}
