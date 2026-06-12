<?php

use App\Http\Controllers\Admin\DashboardController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

require __DIR__ . '/auth.php';

// Route::get('/', function () {
//     return view('welcome');
// });


// Route::get('/', function () {
//     return Inertia::render('Home');
// });

// Basic auth stub (login/logout) is provided by routes/auth.php for early development.
// When you build the real React/Inertia auth flow, replace these stubs.

Route::prefix('admin')->name('admin.')->middleware(['auth'])->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Categories
    Route::get('/categories', [\App\Http\Controllers\Admin\CategoryController::class, 'index'])->name('categories.index');
    Route::get('/categories/list', [\App\Http\Controllers\Admin\CategoryController::class, 'list'])->name('categories.list');
    Route::post('/categories', [\App\Http\Controllers\Admin\CategoryController::class, 'store'])->name('categories.store');
    Route::put('/categories/{category}', [\App\Http\Controllers\Admin\CategoryController::class, 'update'])->name('categories.update');
    Route::delete('/categories/{category}', [\App\Http\Controllers\Admin\CategoryController::class, 'destroy'])->name('categories.destroy');

    // Services
    Route::get('/services', [\App\Http\Controllers\Admin\ServiceController::class, 'index'])->name('services.index');
    Route::get('/services/list', [\App\Http\Controllers\Admin\ServiceController::class, 'list'])->name('services.list');
    Route::post('/services', [\App\Http\Controllers\Admin\ServiceController::class, 'store'])->name('services.store');
    Route::put('/services/{service}', [\App\Http\Controllers\Admin\ServiceController::class, 'update'])->name('services.update');
    Route::delete('/services/{service}', [\App\Http\Controllers\Admin\ServiceController::class, 'destroy'])->name('services.destroy');

    // Workers
    Route::get('/workers', [\App\Http\Controllers\Admin\WorkerController::class, 'index'])->name('workers.index');
    Route::post('/workers', [\App\Http\Controllers\Admin\WorkerController::class, 'store'])->name('workers.store');
    Route::put('/workers/{worker}', [\App\Http\Controllers\Admin\WorkerController::class, 'update'])->name('workers.update');
    Route::delete('/workers/{worker}', [\App\Http\Controllers\Admin\WorkerController::class, 'destroy'])->name('workers.destroy');

    // Users
    Route::get('/users', [\App\Http\Controllers\Admin\UserController::class, 'index'])->name('users.index');
    Route::post('/users', [\App\Http\Controllers\Admin\UserController::class, 'store'])->name('users.store');
    Route::put('/users/{user}', [\App\Http\Controllers\Admin\UserController::class, 'update'])->name('users.update');
    Route::delete('/users/{user}', [\App\Http\Controllers\Admin\UserController::class, 'destroy'])->name('users.destroy');

    // Route::resource('categories', CategoryController::class);
    // Route::resource('services', ServiceController::class);
    // Route::resource('workers', WorkerController::class);
    // Route::resource('users', UserController::class);
    // Route::resource('orders', OrderController::class);
    // Route::resource('transactions', TransactionController::class)->only(['index', 'show']);
    // Route::resource('notifications', NotificationController::class)->only(['index', 'show', 'destroy']);
    // Route::get('audit-logs', [AuditLogController::class, 'index'])->name('audit-logs.index');
    // Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
    // Route::resource('settings', SettingController::class)->only(['index', 'update']);

    // // Order workflow actions
    // Route::patch('orders/{order}/assign', [OrderController::class, 'assign'])->name('orders.assign');
    // Route::patch('orders/{order}/cancel', [OrderController::class, 'cancel'])->name('orders.cancel');
});
