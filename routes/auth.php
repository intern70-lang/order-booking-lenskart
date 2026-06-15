<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Http\Controllers\Auth\RegisterController;

// NOTE: This project is Inertia/React (no Blade auth scaffolding yet).
// These endpoints exist only to provide basic session auth for admin.
// Frontend can call these via Inertia or fetch/axios.

Route::get('/', function () {
    return Inertia::render('Auth/Login');
})->name('login.get');

Route::get('/register', [RegisterController::class, 'show'])->name('register.get');

Route::post('/register', [RegisterController::class, 'store'])->name('register');

Route::get('/coming-soon', function () {
    return Inertia::render('ComingSoon');
})->middleware('auth')->name('coming-soon');

Route::post('/login', function (Request $request) {
    $request->validate([
        'email' => ['required', 'email'],
        'password' => ['required', 'string'],
    ]);

    $credentials = $request->only('email', 'password');

    if (!Auth::attempt($credentials, $request->boolean('remember'))) {
        return back()->withErrors([
            'email' => 'These credentials do not match our records.',
        ])->withInput($request->only('email'));
    }

    $request->session()->regenerate();

    $user = Auth::user();

    if ($user && $user->hasRole('admin')) {
        return redirect()->intended('/admin/dashboard');
    }

    if ($user && $user->hasRole('client')) {
        return redirect()->intended('/client/dashboard');
    }

    if ($user && $user->hasRole('worker')) {
        return redirect()->intended('/worker/dashboard');
    }

    // Fallback
    return redirect()->route('coming-soon');
})->name('login');

Route::post('/logout', function (Request $request) {
    Auth::logout();
    $request->session()->invalidate();
    $request->session()->regenerateToken();

    return redirect('/');
})->name('logout');

