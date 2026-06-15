<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\AppNotification;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class NotificationController extends Controller
{
    public function index(): Response
    {
        $notifications = AppNotification::where('user_id', Auth::id())
            ->orderByDesc('created_at')
            ->limit(50)
            ->get()
            ->map(fn($n) => [
                'id'         => $n->id,
                'type'       => $n->type,
                'title'      => $n->title,
                'message'    => $n->message,
                'data'       => $n->data,
                'read_at'    => $n->read_at,
                'created_at' => $n->created_at,
            ]);

        return Inertia::render('Client/Notifications', [
            'notifications' => $notifications,
            'unread_count'  => AppNotification::where('user_id', Auth::id())
                ->whereNull('read_at')->count(),
        ]);
    }

    public function markRead(AppNotification $notification)
    {
        try {
            if ($notification->user_id === Auth::id()) {
                $notification->update(['read_at' => now()]);
            }
            return back()->with('success', 'Marked as read.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to update notification.');
        }
    }

    public function markAllRead()
    {
        try {
            AppNotification::where('user_id', Auth::id())
                ->whereNull('read_at')
                ->update(['read_at' => now()]);
            return back()->with('success', 'All notifications marked as read.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to update notifications.');
        }
    }
}
