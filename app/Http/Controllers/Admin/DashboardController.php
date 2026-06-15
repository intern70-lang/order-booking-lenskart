<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\Admin\DashboardService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(protected DashboardService $dashboardService) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => $this->dashboardService->getStats(),
            'revenueData' => $this->dashboardService->getRevenueChartData(),
            'ordersData' => $this->dashboardService->getOrdersChartData(),
            'orderStatusData' => $this->dashboardService->getOrderStatusData(),
            'recentOrders' => $this->dashboardService->getRecentOrders(),
            'topWorkers' => $this->dashboardService->getTopWorkers(),
            'topServices' => $this->dashboardService->getTopServices(),
        ]);
    }
}
