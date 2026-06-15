<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class SettingController extends Controller
{
    // Default settings with their casts
    private const DEFAULTS = [
        'platform_name'       => ['value' => 'ServiceHub',     'cast' => 'string'],
        'support_email'       => ['value' => 'support@example.com', 'cast' => 'string'],
        'credits_per_dollar'  => ['value' => '5000',           'cast' => 'int'],
        'max_revisions_free'  => ['value' => '2',              'cast' => 'int'],
        'extra_revision_cost' => ['value' => '500',            'cast' => 'int'],
        'maintenance_mode'    => ['value' => 'false',          'cast' => 'bool'],
    ];

    public function index(): Response
    {
        $settings = [];
        foreach (self::DEFAULTS as $key => $meta) {
            $settings[$key] = Setting::get($key, $meta['value']);
        }

        return Inertia::render('Admin/Settings', [
            'settings' => $settings,
            'keys'     => array_keys(self::DEFAULTS),
        ]);
    }

    public function update(Request $request)
    {
        try {
            foreach (self::DEFAULTS as $key => $meta) {
                if ($request->has($key)) {
                    Setting::set($key, $request->input($key), $meta['cast']);
                }
            }
            return back()->with('success', 'Settings saved successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to save settings.');
        }
    }
}
