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
    Route::patch('/orders/{order}/complete', [\App\Http\Controllers\Admin\OrderController::class, 'complete'])->name('orders.complete');
    Route::patch('/orders/{order}/in-progress', [\App\Http\Controllers\Admin\OrderController::class, 'inProgress'])->name('orders.inProgress');
    // Order comments
    Route::post('/orders/{order}/comments', [\App\Http\Controllers\Admin\OrderController::class, 'storeComment'])->name('orders.comments.store');
    Route::delete('/order-comments/{comment}', [\App\Http\Controllers\Admin\OrderController::class, 'destroyComment'])->name('orders.comments.destroy');
    // Order revisions
    Route::post('/orders/{order}/revisions', [\App\Http\Controllers\Admin\OrderController::class, 'storeRevision'])->name('orders.revisions.store');
    Route::patch('/revisions/{revision}/approve', [\App\Http\Controllers\Admin\OrderController::class, 'approveRevision'])->name('orders.revisions.approve');
    Route::patch('/revisions/{revision}/reject', [\App\Http\Controllers\Admin\OrderController::class, 'rejectRevision'])->name('orders.revisions.reject');

    // Credit Packages
    Route::get('/credit-packages', [\App\Http\Controllers\Admin\CreditPackageController::class, 'index'])->name('creditPackages.index');
    Route::post('/credit-packages', [\App\Http\Controllers\Admin\CreditPackageController::class, 'store'])->name('creditPackages.store');
    Route::put('/credit-packages/{creditPackage}', [\App\Http\Controllers\Admin\CreditPackageController::class, 'update'])->name('creditPackages.update');
    Route::delete('/credit-packages/{creditPackage}', [\App\Http\Controllers\Admin\CreditPackageController::class, 'destroy'])->name('creditPackages.destroy');
    Route::patch('/credit-packages/{creditPackage}/toggle', [\App\Http\Controllers\Admin\CreditPackageController::class, 'toggle'])->name('creditPackages.toggle');

    // Transactions (read-only ledger view)
    Route::get('/transactions', [\App\Http\Controllers\Admin\TransactionController::class, 'index'])->name('transactions.index');

    // Reports
    Route::get('/reports', [\App\Http\Controllers\Admin\ReportController::class, 'index'])->name('reports.index');

    // Notifications
    Route::get('/notifications', [\App\Http\Controllers\Admin\NotificationController::class, 'index'])->name('notifications.index');
    Route::patch('/notifications/read-all', [\App\Http\Controllers\Admin\NotificationController::class, 'markAllRead'])->name('notifications.markAllRead');
    Route::patch('/notifications/{notification}/read', [\App\Http\Controllers\Admin\NotificationController::class, 'markRead'])->name('notifications.markRead');

    // Audit Logs
    Route::get('/audit-logs', [\App\Http\Controllers\Admin\AuditLogController::class, 'index'])->name('auditLogs.index');

    // Settings
    Route::get('/settings', [\App\Http\Controllers\Admin\SettingController::class, 'index'])->name('settings.index');
    Route::put('/settings', [\App\Http\Controllers\Admin\SettingController::class, 'update'])->name('settings.update');
});

// ─── Client Portal ────────────────────────────────────────────────────────────
Route::prefix('client')->name('client.')->middleware(['auth', 'role:client'])->group(function () {

    Route::get('/dashboard', [\App\Http\Controllers\Client\DashboardController::class, 'index'])->name('dashboard');

    // Browse & service detail
    Route::get('/services', [\App\Http\Controllers\Client\ServiceController::class, 'index'])->name('services.index');
    Route::get('/services/{service}', [\App\Http\Controllers\Client\ServiceController::class, 'show'])->name('services.show');

    // Orders
    Route::get('/orders', [\App\Http\Controllers\Client\OrderController::class, 'index'])->name('orders.index');
    Route::post('/orders', [\App\Http\Controllers\Client\OrderController::class, 'store'])->name('orders.store');
    Route::get('/orders/{order}', [\App\Http\Controllers\Client\OrderController::class, 'show'])->name('orders.show');
    Route::post('/orders/{order}/comments', [\App\Http\Controllers\Client\OrderController::class, 'storeComment'])->name('orders.comments.store');
    Route::post('/orders/{order}/revisions', [\App\Http\Controllers\Client\OrderController::class, 'storeRevision'])->name('orders.revisions.store');
    Route::post('/orders/{order}/review', [\App\Http\Controllers\Client\OrderController::class, 'storeReview'])->name('orders.review.store');

    // Wallet
    Route::get('/wallet', [\App\Http\Controllers\Client\WalletController::class, 'index'])->name('wallet');

    // Transactions
    Route::get('/transactions', [\App\Http\Controllers\Client\TransactionController::class, 'index'])->name('transactions.index');

    // Notifications
    Route::get('/notifications', [\App\Http\Controllers\Client\NotificationController::class, 'index'])->name('notifications.index');
    Route::patch('/notifications/read-all', [\App\Http\Controllers\Client\NotificationController::class, 'markAllRead'])->name('notifications.markAllRead');
    Route::patch('/notifications/{notification}/read', [\App\Http\Controllers\Client\NotificationController::class, 'markRead'])->name('notifications.markRead');

    // Profile
    Route::get('/profile', [\App\Http\Controllers\Client\ProfileController::class, 'index'])->name('profile');
    Route::put('/profile', [\App\Http\Controllers\Client\ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profile/password', [\App\Http\Controllers\Client\ProfileController::class, 'updatePassword'])->name('profile.password');
});

// ─── Worker Portal ────────────────────────────────────────────────────────────
Route::prefix('worker')->name('worker.')->middleware(['auth', 'role:worker'])->group(function () {

    Route::get('/dashboard', [\App\Http\Controllers\Worker\DashboardController::class, 'index'])->name('dashboard');

    // Orders
    Route::get('/orders', [\App\Http\Controllers\Worker\OrderController::class, 'index'])->name('orders.index');
    Route::get('/orders/completed', [\App\Http\Controllers\Worker\OrderController::class, 'completed'])->name('orders.completed');
    Route::get('/orders/{order}', [\App\Http\Controllers\Worker\OrderController::class, 'show'])->name('orders.show');
    Route::patch('/orders/{order}/start', [\App\Http\Controllers\Worker\OrderController::class, 'startWork'])->name('orders.start');
    Route::post('/orders/{order}/deliverables', [\App\Http\Controllers\Worker\OrderController::class, 'submitDeliverable'])->name('orders.deliverables.store');
    Route::post('/orders/{order}/comments', [\App\Http\Controllers\Worker\OrderController::class, 'storeComment'])->name('orders.comments.store');

    // Notifications
    Route::get('/notifications', [\App\Http\Controllers\Worker\NotificationController::class, 'index'])->name('notifications.index');
    Route::patch('/notifications/read-all', [\App\Http\Controllers\Worker\NotificationController::class, 'markAllRead'])->name('notifications.markAllRead');
    Route::patch('/notifications/{notification}/read', [\App\Http\Controllers\Worker\NotificationController::class, 'markRead'])->name('notifications.markRead');

    // Profile
    Route::get('/profile', [\App\Http\Controllers\Worker\ProfileController::class, 'index'])->name('profile');
    Route::put('/profile', [\App\Http\Controllers\Worker\ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profile/password', [\App\Http\Controllers\Worker\ProfileController::class, 'updatePassword'])->name('profile.password');
});
