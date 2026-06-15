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

Route::prefix('admin')->name('admin.')->middleware(['auth', 'role:admin'])->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Categories
    Route::get('/categories', [\App\Http\Controllers\Admin\CategoryController::class, 'index'])->name('categories.index');
    Route::get('/categories/list', [\App\Http\Controllers\Admin\CategoryController::class, 'list'])->name('categories.list');
    Route::post('/categories', [\App\Http\Controllers\Admin\CategoryController::class, 'store'])->name('categories.store');
    Route::get('/categories/{category}/schema', [\App\Http\Controllers\Admin\CategoryController::class, 'schema'])->name('categories.schema');
    Route::post('/categories/{category}/schema', [\App\Http\Controllers\Admin\CategoryController::class, 'saveSchema'])->name('categories.schema.save');
    Route::put('/categories/{category}', [\App\Http\Controllers\Admin\CategoryController::class, 'update'])->name('categories.update');
    Route::delete('/categories/{category}', [\App\Http\Controllers\Admin\CategoryController::class, 'destroy'])->name('categories.destroy');

    // Services
    Route::get('/services', [\App\Http\Controllers\Admin\ServiceController::class, 'index'])->name('services.index');
    Route::get('/services/create', [\App\Http\Controllers\Admin\ServiceController::class, 'create'])->name('services.create');
    Route::get('/services/list', [\App\Http\Controllers\Admin\ServiceController::class, 'list'])->name('services.list');
    Route::post('/services', [\App\Http\Controllers\Admin\ServiceController::class, 'store'])->name('services.store');
    Route::get('/services/{service}/edit', [\App\Http\Controllers\Admin\ServiceController::class, 'edit'])->name('services.edit');
    Route::put('/services/{service}', [\App\Http\Controllers\Admin\ServiceController::class, 'update'])->name('services.update');
    Route::delete('/services/{service}', [\App\Http\Controllers\Admin\ServiceController::class, 'destroy'])->name('services.destroy');

    // Workers
    Route::get('/workers', [\App\Http\Controllers\Admin\WorkerController::class, 'index'])->name('workers.index');
    Route::post('/workers', [\App\Http\Controllers\Admin\WorkerController::class, 'store'])->name('workers.store');
    Route::put('/workers/{worker}', [\App\Http\Controllers\Admin\WorkerController::class, 'update'])->name('workers.update');
    Route::delete('/workers/{worker}', [\App\Http\Controllers\Admin\WorkerController::class, 'destroy'])->name('workers.destroy');

    // Skills
    Route::get('/skills', [\App\Http\Controllers\Admin\SkillController::class, 'index'])->name('skills.index');
    Route::post('/skill-groups', [\App\Http\Controllers\Admin\SkillController::class, 'storeGroup'])->name('skillGroups.store');
    Route::put('/skill-groups/{skillGroup}', [\App\Http\Controllers\Admin\SkillController::class, 'updateGroup'])->name('skillGroups.update');
    Route::delete('/skill-groups/{skillGroup}', [\App\Http\Controllers\Admin\SkillController::class, 'destroyGroup'])->name('skillGroups.destroy');
    Route::post('/skills', [\App\Http\Controllers\Admin\SkillController::class, 'store'])->name('skills.store');
    Route::put('/skills/{skill}', [\App\Http\Controllers\Admin\SkillController::class, 'update'])->name('skills.update');
    Route::delete('/skills/{skill}', [\App\Http\Controllers\Admin\SkillController::class, 'destroy'])->name('skills.destroy');

    // Clients
    Route::get('/clients', [\App\Http\Controllers\Admin\ClientController::class, 'index'])->name('clients.index');
    Route::get('/clients/{client}', [\App\Http\Controllers\Admin\ClientController::class, 'show'])->name('clients.show');
    Route::post('/clients', [\App\Http\Controllers\Admin\ClientController::class, 'store'])->name('clients.store');
    Route::put('/clients/{client}', [\App\Http\Controllers\Admin\ClientController::class, 'update'])->name('clients.update');
    Route::delete('/clients/{client}', [\App\Http\Controllers\Admin\ClientController::class, 'destroy'])->name('clients.destroy');
    Route::post('/clients/{client}/credits', [\App\Http\Controllers\Admin\ClientController::class, 'addCredits'])->name('clients.addCredits');

    // Orders
    Route::get('/orders', [\App\Http\Controllers\Admin\OrderController::class, 'index'])->name('orders.index');
    Route::get('/orders/{order}', [\App\Http\Controllers\Admin\OrderController::class, 'show'])->name('orders.show');
    Route::post('/orders/{order}/assign', [\App\Http\Controllers\Admin\OrderController::class, 'assign'])->name('orders.assign');
    Route::patch('/orders/{order}/cancel', [\App\Http\Controllers\Admin\OrderController::class, 'cancel'])->name('orders.cancel');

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
