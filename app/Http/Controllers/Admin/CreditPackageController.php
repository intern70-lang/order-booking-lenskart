<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CreditPackage;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class CreditPackageController extends Controller
{
    public function index(): Response
    {
        $packages = CreditPackage::ordered()->get()->map(fn($p) => [
            'id'           => $p->id,
            'name'         => $p->name,
            'price_cents'  => $p->price_cents,
            'base_credits' => $p->base_credits,
            'bonus_credits'=> $p->bonus_credits,
            'total_credits'=> $p->total_credits,
            'is_active'    => $p->is_active,
            'sort_order'   => $p->sort_order,
        ]);

        return Inertia::render('Admin/CreditPackages', [
            'packages' => $packages,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'          => 'required|string|max:255',
            'price_cents'   => 'required|integer|min:1',
            'base_credits'  => 'required|integer|min:1',
            'bonus_credits' => 'nullable|integer|min:0',
            'is_active'     => 'boolean',
            'sort_order'    => 'nullable|integer',
        ]);

        try {
            CreditPackage::create($data);
            return back()->with('success', 'Credit package created successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to create credit package.');
        }
    }

    public function update(CreditPackage $creditPackage, Request $request)
    {
        $data = $request->validate([
            'name'          => 'required|string|max:255',
            'price_cents'   => 'required|integer|min:1',
            'base_credits'  => 'required|integer|min:1',
            'bonus_credits' => 'nullable|integer|min:0',
            'is_active'     => 'boolean',
            'sort_order'    => 'nullable|integer',
        ]);

        try {
            $creditPackage->update($data);
            return back()->with('success', 'Credit package updated successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to update credit package.');
        }
    }

    public function destroy(CreditPackage $creditPackage)
    {
        try {
            $creditPackage->delete();
            return back()->with('success', 'Credit package deleted.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to delete credit package.');
        }
    }

    public function toggle(CreditPackage $creditPackage)
    {
        try {
            $creditPackage->update(['is_active' => !$creditPackage->is_active]);
            $state = $creditPackage->is_active ? 'activated' : 'deactivated';
            return back()->with('success', "Credit package {$state}.");
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to toggle credit package.');
        }
    }
}
