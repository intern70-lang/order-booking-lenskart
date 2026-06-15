<?php

namespace App\Http\Controllers\Worker;

use App\Http\Controllers\Controller;
use App\Models\AppNotification;
use App\Models\Order;
use App\Models\OrderComment;
use App\Models\OrderDeliverable;
use App\Models\Worker;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class OrderController extends Controller
{
    private function getWorker(): Worker
    {
        return Worker::where('user_id', Auth::id())->firstOrFail();
    }

    /** Assigned (active) orders. */
    public function index(): Response
    {
        $worker = $this->getWorker();

        $orders = Order::where('assigned_worker_id', $worker->id)
            ->whereIn('status', [Order::STATUS_ASSIGNED, Order::STATUS_IN_PROGRESS])
            ->with(['service', 'category', 'client'])
            ->orderByDesc('assigned_at')
            ->get()
            ->map(fn($o) => [
                'id'           => $o->id,
                'service_name' => $o->service?->name,
                'category_name'=> $o->category?->name,
                'client_name'  => $o->client?->name,
                'status'       => $o->status,
                'created_at'   => $o->created_at,
                'assigned_at'  => $o->assigned_at,
                'in_progress_at' => $o->in_progress_at,
            ]);

        return Inertia::render('Worker/Orders/Index', [
            'orders' => $orders,
        ]);
    }

    /** Completed orders list. */
    public function completed(): Response
    {
        $worker = $this->getWorker();

        $page = Order::where('assigned_worker_id', $worker->id)
            ->where('status', Order::STATUS_COMPLETED)
            ->with(['service', 'category', 'client'])
            ->orderByDesc('completed_at')
            ->paginate(15);

        return Inertia::render('Worker/Orders/Completed', [
            'orders' => [
                'data'        => collect($page->items())->map(fn($o) => [
                    'id'            => $o->id,
                    'service_name'  => $o->service?->name,
                    'category_name' => $o->category?->name,
                    'client_name'   => $o->client?->name,
                    'status'        => $o->status,
                    'completed_at'  => $o->completed_at,
                    'created_at'    => $o->created_at,
                ]),
                'total'       => $page->total(),
                'perPage'     => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
        ]);
    }

    /** Single order detail for the worker. */
    public function show(Order $order): Response
    {
        $worker = $this->getWorker();

        if ($order->assigned_worker_id !== $worker->id) {
            abort(403);
        }

        $order->load([
            'service.steps.options',
            'category',
            'client',
            'fieldValues',
            'deliverables',
            'selections',
            // workers see all non-internal comments
            'comments' => fn($q) => $q->where('is_internal', false)->orderBy('created_at'),
            'revisions',
        ]);

        return Inertia::render('Worker/Orders/Show', [
            'order' => [
                'id'             => $order->id,
                'status'         => $order->status,
                'created_at'     => $order->created_at,
                'assigned_at'    => $order->assigned_at,
                'in_progress_at' => $order->in_progress_at,
                'completed_at'   => $order->completed_at,
                'service'        => $order->service ? [
                    'id'               => $order->service->id,
                    'name'             => $order->service->name,
                    'description'      => $order->service->description,
                    'delivery_days'    => $order->service->delivery_days,
                    'free_revisions'   => $order->service->free_revisions,
                ] : null,
                'category'       => $order->category ? ['name' => $order->category->name] : null,
                'client_name'    => $order->client?->name,
                'can_start'      => $order->status === Order::STATUS_ASSIGNED,
                'can_submit'     => $order->status === Order::STATUS_IN_PROGRESS,
            ],
            'selections' => $order->selections->map(fn($s) => [
                'step_name'    => $s->step_name,
                'option_label' => $s->option_label,
            ]),
            'fieldValues' => $order->fieldValues->map(fn($fv) => [
                'id'          => $fv->id,
                'value_text'  => $fv->value_text,
                'value_json'  => $fv->value_json,
            ]),
            'deliverables' => $order->deliverables->map(fn($d) => [
                'id'            => $d->id,
                'original_name' => $d->original_name,
                'type'          => $d->type,
                'created_at'    => $d->created_at,
            ]),
            'comments' => $order->comments->map(fn($c) => [
                'id'         => $c->id,
                'message'    => $c->message,
                'created_at' => $c->created_at,
                'user'       => $c->user ? ['name' => $c->user->name] : null,
            ]),
            'revisions' => $order->revisions->map(fn($r) => [
                'id'         => $r->id,
                'message'    => $r->message,
                'status'     => $r->status,
                'created_at' => $r->created_at,
            ]),
        ]);
    }

    /** Worker starts working — moves order to in_progress. */
    public function startWork(Order $order)
    {
        $worker = $this->getWorker();

        if ($order->assigned_worker_id !== $worker->id) abort(403);
        if ($order->status !== Order::STATUS_ASSIGNED) {
            return back()->with('error', 'Order cannot be started in its current state.');
        }

        try {
            $order->update([
                'status'         => Order::STATUS_IN_PROGRESS,
                'in_progress_at' => now(),
            ]);

            // Notify client
            AppNotification::create([
                'user_id' => $order->client_user_id,
                'type'    => 'order',
                'title'   => 'Work Started',
                'message' => "A worker has started working on your order \"{$order->service?->name}\".",
                'data'    => ['order_id' => $order->id],
            ]);

            return back()->with('success', 'Order marked as in progress.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to update order.');
        }
    }

    /** Worker uploads a deliverable file. */
    public function submitDeliverable(Request $request, Order $order)
    {
        $worker = $this->getWorker();

        if ($order->assigned_worker_id !== $worker->id) abort(403);
        if ($order->status !== Order::STATUS_IN_PROGRESS) {
            return back()->with('error', 'Order must be in progress to submit deliverables.');
        }

        $request->validate([
            'file' => 'required|file|max:20480', // 20 MB
            'type' => 'nullable|string|max:50',
        ]);

        try {
            $file = $request->file('file');
            $path = $file->store("deliverables/order-{$order->id}", 'public');

            OrderDeliverable::create([
                'order_id'            => $order->id,
                'uploaded_by_user_id' => Auth::id(),
                'type'                => $request->input('type', 'file'),
                'disk'                => 'public',
                'path'                => $path,
                'original_name'       => $file->getClientOriginalName(),
                'size_bytes'          => $file->getSize(),
            ]);

            // Notify client
            AppNotification::create([
                'user_id' => $order->client_user_id,
                'type'    => 'order',
                'title'   => 'Deliverable Uploaded',
                'message' => "A deliverable has been uploaded for your order \"{$order->service?->name}\".",
                'data'    => ['order_id' => $order->id],
            ]);

            return back()->with('success', 'Deliverable uploaded.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Failed to upload deliverable.');
        }
    }

    /** Worker posts a (non-internal) message on the order. */
    public function storeComment(Request $request, Order $order)
    {
        $worker = $this->getWorker();

        if ($order->assigned_worker_id !== $worker->id) abort(403);

        $request->validate(['message' => 'required|string|max:2000']);

        try {
            OrderComment::create([
                'order_id'    => $order->id,
                'user_id'     => Auth::id(),
                'message'     => $request->input('message'),
                'is_internal' => false,
            ]);
            return back()->with('success', 'Message sent.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to send message.');
        }
    }
}
