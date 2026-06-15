<?php

namespace App\Http\Controllers\Worker;

use App\Http\Controllers\Controller;
use App\Models\Skill;
use App\Models\SkillGroup;
use App\Models\Worker;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class ProfileController extends Controller
{
    private function getWorker(): Worker
    {
        return Worker::where('user_id', Auth::id())->firstOrFail();
    }

    public function index(): Response
    {
        $user    = Auth::user();
        $worker  = $this->getWorker();

        $skillGroups = SkillGroup::with('skills')->orderBy('name')->get()
            ->map(fn($g) => [
                'id'     => $g->id,
                'name'   => $g->name,
                'skills' => $g->skills->map(fn($s) => ['id' => $s->id, 'name' => $s->name]),
            ]);

        return Inertia::render('Worker/Profile', [
            'profile' => [
                'name'             => $user->name,
                'email'            => $user->email,
                'phone'            => $user->phone ?? null,
                'bio'              => $worker->bio,
                'experience_years' => $worker->experience_years,
                'portfolio_url'    => $worker->portfolio_url,
                'skill_group_id'   => $worker->skill_group_id,
                'selected_skills'  => $worker->selected_skills ?? [],
                'status'           => $worker->status,
            ],
            'skillGroups' => $skillGroups,
        ]);
    }

    public function update(Request $request)
    {
        $user   = Auth::user();
        $worker = $this->getWorker();

        $userData = $request->validate([
            'name'  => 'required|string|max:255',
            'phone' => 'nullable|string|max:30',
        ]);

        $workerData = $request->validate([
            'bio'              => 'nullable|string|max:1000',
            'experience_years' => 'nullable|integer|min:0|max:50',
            'portfolio_url'    => 'nullable|url|max:500',
            'skill_group_id'   => 'nullable|integer|exists:skill_groups,id',
            'selected_skills'  => 'nullable|array',
            'selected_skills.*'=> 'integer|exists:skills,id',
        ]);

        try {
            $user->fill($userData)->save();
            $worker->fill($workerData)->save();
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
