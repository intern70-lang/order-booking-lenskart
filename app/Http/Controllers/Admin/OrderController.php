<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderComment;
use App\Models\Revision;
use App\Models\Worker;
use App\Repositories\OrderRepository;
use App\Services\Admin\OrderService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class OrderController extends Controller
{
    public function __construct(
        protected OrderRepository $repository,
        protected OrderService $service
    ) {}

    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'status', 'sortBy', 'sortDir']);
        $perPage = (int) ($request->input('perPage') ?: 15);

        $page = $this->repository->paginate($filters, $perPage);

        $ordersData = collect($page->items())->map(function ($order) {
            return [
                'id'              => $order->id,
                'client'          => $order->client ? [
                    'id'    => $order->client->id,
                    'name'  => $order->client->name,
                    'email' => $order->client->email,
                ] : null,
                'service'         => $order->service ? [
                    'id'   => $order->service->id,
                    'name' => $order->service->name,
                ] : null,
                'category'        => $order->category ? [
                    'id'   => $order->category->id,
                    'name' => $order->category->name,
                ] : null,
                'assigned_worker' => $order->assignedWorker ? [
                    'id'   => $order->assignedWorker->id,
                    'name' => $order->assignedWorker->user?->name,
                ] : null,
                'status'          => $order->status,
                'credits_used'    => $order->credits_used,
                'created_at'      => $order->created_at,
            ];
        });

        return Inertia::render('Admin/Orders', [
            'orders' => [
                'data'        => $ordersData,
                'total'       => $page->total(),
                'perPage'     => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
            'filters' => $filters,
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load([
            'client',
            'service.steps.options',
            'category',
            'assignedWorker.user',
            'fieldValues',
            'deliverables',
            'selections',
            'comments.user',
            'revisions.requestedBy',
            'review.client',
            'escalation',
        ]);

        $creditsUsed = $order->credits_used
            ?? ($order->service ? $this->service->calculateCreditsUsed($order->service) : 0);

        $workers = Worker::with('user')
            ->where('status', 'active')
            ->get()
            ->map(fn($w) => [
                'id'   => $w->id,
                'user' => $w->user ? ['name' => $w->user->name, 'email' => $w->user->email] : null,
            ]);

        return Inertia::render('Admin/Orders/Show', [
            'order' => [
                'id'              => $order->id,
                'status'          => $order->status,
                'credits_used'    => $creditsUsed,
                'internal_notes'  => $order->internal_notes,
                'created_at'      => $order->created_at,
                'assigned_at'     => $order->assigned_at,
                'in_progress_at'  => $order->in_progress_at,
                'completed_at'    => $order->completed_at,
                'cancelled_at'    => $order->cancelled_at,
                'client'          => $order->client ? [
                    'id'    => $order->client->id,
                    'name'  => $order->client->name,
                    'email' => $order->client->email,
                ] : null,
                'service'         => $order->service ? [
                    'id'               => $order->service->id,
                    'name'             => $order->service->name,
                    'description'      => $order->service->description,
                    'base_credit_cost' => $order->service->base_credit_cost,
                ] : null,
                'category'        => $order->category ? [
                    'id'   => $order->category->id,
                    'name' => $order->category->name,
                ] : null,
                'assigned_worker' => $order->assignedWorker ? [
                    'id'    => $order->assignedWorker->id,
                    'name'  => $order->assignedWorker->user?->name,
                    'email' => $order->assignedWorker->user?->email,
                    'phone' => $order->assignedWorker->phone,
                ] : null,
            ],
            'selections' => $order->selections->map(fn($s) => [
                'step_name'    => $s->step_name,
                'option_label' => $s->option_label,
                'credit_cost'  => $s->credit_cost,
            ]),
            'fieldValues' => $order->fieldValues->map(fn($fv) => [
                'id'          => $fv->id,
                'field_name'  => $fv->field_name,
                'field_label' => $fv->field_label,
                'field_value' => $fv->field_value,
            ]),
            'deliverables' => $order->deliverables->map(fn($d) => [
                'id'          => $d->id,
                'title'       => $d->title,
                'description' => $d->description,
                'file_path'   => $d->file_path,
                'file_type'   => $d->file_type,
                'created_at'  => $d->created_at,
            ]),
            'comments' => $order->comments->map(fn($c) => [
                'id'          => $c->id,
                'message'     => $c->message,
                'is_internal' => $c->is_internal,
                'created_at'  => $c->created_at,
                'user'        => $c->user ? ['name' => $c->user->name] : null,
            ]),
            'revisions' => $order->revisions->map(fn($r) => [
                'id'                    => $r->id,
                'message'               => $r->message,
                'status'                => $r->status,
                'extra_credits_charged' => $r->extra_credits_charged,
                'created_at'            => $r->created_at,
                'requested_by'          => $r->requestedBy ? ['name' => $r->requestedBy->name] : null,
            ]),
            'review' => $order->review ? [
                'rating' => $order->review->rating,
                'review' => $order->review->review,
            ] : null,
            'workers' => $workers,
        ]);
    }

    public function assign(Request $request, Order $order)
    {
        try {
            $this->service->assignWorker($order, $request->input('worker_id'));
            return back()->with('success', 'Worker assigned successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to assign worker.');
        }
    }

    public function cancel(Order $order)
    {
        try {
            $this->service->cancelOrder($order);
            return back()->with('success', 'Order cancelled successfully.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to cancel order.');
        }
    }

    public function complete(Order $order)
    {
        try {
            $this->service->completeOrder($order);
            return back()->with('success', 'Order marked as completed.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to complete order.');
        }
    }

    public function inProgress(Order $order)
    {
        try {
            $this->service->markInProgress($order);
            return back()->with('success', 'Order marked as in progress.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to update order status.');
        }
    }

    public function storeComment(Request $request, Order $order)
    {
        $request->validate([
            'message'     => 'required|string|max:2000',
            'is_internal' => 'boolean',
        ]);

        try {
            OrderComment::create([
                'order_id'    => $order->id,
                'user_id'     => Auth::id(),
                'message'     => $request->input('message'),
                'is_internal' => $request->boolean('is_internal', true),
            ]);
            return back()->with('success', 'Comment posted.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to post comment.');
        }
    }

    public function destroyComment(OrderComment $comment)
    {
        try {
            $comment->delete();
            return back()->with('success', 'Comment deleted.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to delete comment.');
        }
    }

    public function storeRevision(Request $request, Order $order)
    {
        $request->validate([
            'message' => 'required|string|max:2000',
        ]);

        try {
            Revision::create([
                'order_id'              => $order->id,
                'requested_by_user_id'  => Auth::id(),
                'message'               => $request->input('message'),
                'status'                => Revision::STATUS_PENDING,
            ]);
            return back()->with('success', 'Revision request created.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to create revision request.');
        }
    }

    public function approveRevision(Revision $revision)
    {
        try {
            $revision->update([
                'status'      => Revision::STATUS_APPROVED,
                'resolved_at' => now(),
            ]);
            return back()->with('success', 'Revision approved.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to approve revision.');
        }
    }

    public function rejectRevision(Revision $revision)
    {
        try {
            $revision->update([
                'status'      => Revision::STATUS_REJECTED,
                'resolved_at' => now(),
            ]);
            return back()->with('success', 'Revision rejected.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to reject revision.');
        }
    }
}