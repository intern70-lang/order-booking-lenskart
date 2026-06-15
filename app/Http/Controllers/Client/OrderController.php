<?php

namespace App\Http\Controllers\Client;

use App\Exceptions\InsufficientCreditsException;
use App\Http\Controllers\Controller;
use App\Models\AppNotification;
use App\Models\Order;
use App\Models\OrderComment;
use App\Models\OrderFieldValue;
use App\Models\OrderSelection;
use App\Models\Revision;
use App\Models\Review;
use App\Models\Service;
use App\Models\ServiceStepOption;
use App\Services\Admin\OrderPricingService;
use App\Services\WalletService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class OrderController extends Controller
{
    public function __construct(
        protected WalletService $wallet,
        protected OrderPricingService $pricing
    ) {}

    /** Client's order list. */
    public function index(Request $request): Response
    {
        $user    = Auth::user();
        $status  = $request->input('status');
        $perPage = 10;

        $query = Order::where('client_user_id', $user->id)
            ->with(['service', 'category', 'assignedWorker.user'])
            ->when($status, fn($q) => $q->where('status', $status))
            ->orderByDesc('created_at');

        $page = $query->paginate($perPage);

        return Inertia::render('Client/Orders/Index', [
            'orders' => [
                'data'        => collect($page->items())->map(fn($o) => [
                    'id'           => $o->id,
                    'service_name' => $o->service?->name,
                    'category_name'=> $o->category?->name,
                    'status'       => $o->status,
                    'credits_used' => $o->credits_used ?? 0,
                    'created_at'   => $o->created_at,
                    'assigned_worker' => $o->assignedWorker ? [
                        'name' => $o->assignedWorker->user?->name,
                    ] : null,
                ]),
                'total'       => $page->total(),
                'perPage'     => $page->perPage(),
                'currentPage' => $page->currentPage(),
            ],
            'filters' => ['status' => $status],
        ]);
    }

    /** Service detail + checkout form submission. */
    public function store(Request $request)
    {
        $request->validate([
            'service_id'      => 'required|integer|exists:services,id',
            'selected_options' => 'nullable|array',
            'field_values'    => 'nullable|array',
        ]);

        $user    = Auth::user();
        $client  = $user->client;

        if (! $client) {
            return back()->with('error', 'Client profile not found.');
        }

        $service = Service::with('steps.options', 'category')->findOrFail($request->input('service_id'));
        $selectedOptionIds = $request->input('selected_options', []);

        // Calculate total credits
        $creditsTotal = $this->pricing->calculateForService($service, $selectedOptionIds);

        try {
            DB::transaction(function () use ($user, $client, $service, $selectedOptionIds, $creditsTotal, $request) {
                // 1. Spend credits (throws InsufficientCreditsException if balance too low)
                $transaction = $this->wallet->spendCredits(
                    $client,
                    $creditsTotal,
                    description: "Order: {$service->name}",
                );

                // 2. Create order
                $order = Order::create([
                    'client_user_id' => $user->id,
                    'service_id'     => $service->id,
                    'category_id'    => $service->category_id,
                    'status'         => Order::STATUS_PENDING,
                    'credits_used'   => $creditsTotal,
                ]);

                // Update transaction with order_id now that we have it
                $transaction->update(['order_id' => $order->id]);

                // 3. Snapshot selected options into order_selections
                $selectedOptions = $request->input('selected_options', []);
                foreach ($service->steps as $step) {
                    $optionId = $selectedOptions[$step->id] ?? $selectedOptions[(string) $step->id] ?? null;
                    $option = $optionId
                        ? $step->options->firstWhere('id', (int) $optionId)
                        : ($step->options->firstWhere('is_default', true) ?? $step->options->first());

                    if ($option) {
                        OrderSelection::create([
                            'order_id'               => $order->id,
                            'service_step_id'        => $step->id,
                            'service_step_option_id' => $option->id,
                            'step_name'              => $step->name,
                            'option_label'           => $option->label,
                            'credit_cost'            => (int) round((float) $option->credit_cost),
                        ]);
                    }
                }

                // 4. Store dynamic field values
                $fieldValues = $request->input('field_values', []);
                foreach ($fieldValues as $fieldId => $value) {
                    if ($value === null || $value === '') continue;
                    OrderFieldValue::create([
                        'order_id'         => $order->id,
                        'dynamic_field_id' => $fieldId,
                        'value_text'       => is_array($value) ? null : (string) $value,
                        'value_json'       => is_array($value) ? $value : null,
                    ]);
                }

                // 5. Create order_placed notification for the client
                AppNotification::create([
                    'user_id' => $user->id,
                    'type'    => 'order',
                    'title'   => 'Order Placed',
                    'message' => "Your order for \"{$service->name}\" has been placed. We'll assign a worker shortly.",
                    'data'    => ['order_id' => $order->id],
                ]);
            });
        } catch (InsufficientCreditsException $e) {
            return back()->with('error', 'Insufficient credits. Please top up your wallet.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Failed to place order. Please try again.');
        }

        return redirect('/client/orders')->with('success', 'Order placed successfully!');
    }

    /** Single order detail for the client. */
    public function show(Order $order): Response
    {
        // Ensure this order belongs to the authenticated client
        if ($order->client_user_id !== Auth::id()) {
            abort(403);
        }

        $order->load([
            'service.steps.options',
            'category',
            'assignedWorker.user',
            'fieldValues',
            'deliverables',
            'selections',
            'comments' => fn($q) => $q->where('is_internal', false)->orderBy('created_at'),
            'revisions.requestedBy',
            'review',
            'escalation',
        ]);

        return Inertia::render('Client/Orders/Show', [
            'order' => [
                'id'           => $order->id,
                'status'       => $order->status,
                'credits_used' => $order->credits_used ?? 0,
                'created_at'   => $order->created_at,
                'assigned_at'  => $order->assigned_at,
                'in_progress_at' => $order->in_progress_at,
                'completed_at'   => $order->completed_at,
                'cancelled_at'   => $order->cancelled_at,
                'service'        => $order->service ? [
                    'id'               => $order->service->id,
                    'name'             => $order->service->name,
                    'description'      => $order->service->description,
                    'base_credit_cost' => $order->service->base_credit_cost,
                    'delivery_days'    => $order->service->delivery_days,
                    'free_revisions'   => $order->service->free_revisions,
                ] : null,
                'category'        => $order->category ? ['name' => $order->category->name] : null,
                'assigned_worker' => $order->assignedWorker ? [
                    'name' => $order->assignedWorker->user?->name,
                ] : null,
                'can_review' => $order->status === Order::STATUS_COMPLETED && ! $order->review,
                'has_review'  => (bool) $order->review,
            ],
            'selections' => $order->selections->map(fn($s) => [
                'step_name'    => $s->step_name,
                'option_label' => $s->option_label,
                'credit_cost'  => $s->credit_cost,
            ]),
            'fieldValues' => $order->fieldValues->map(fn($fv) => [
                'id'          => $fv->id,
                'field_name'  => $fv->value_text ?? json_encode($fv->value_json),
                'field_value' => $fv->value_text ?? $fv->value_json,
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
            'review' => $order->review ? [
                'rating' => $order->review->rating,
                'review' => $order->review->review,
            ] : null,
        ]);
    }

    /** Client posts a (non-internal) comment on their order. */
    public function storeComment(Request $request, Order $order)
    {
        if ($order->client_user_id !== Auth::id()) abort(403);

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

    /** Client requests a revision on their order. */
    public function storeRevision(Request $request, Order $order)
    {
        if ($order->client_user_id !== Auth::id()) abort(403);

        if (! in_array($order->status, [Order::STATUS_COMPLETED, Order::STATUS_IN_PROGRESS])) {
            return back()->with('error', 'Revision can only be requested on in-progress or completed orders.');
        }

        $request->validate(['message' => 'required|string|max:2000']);

        try {
            Revision::create([
                'order_id'             => $order->id,
                'requested_by_user_id' => Auth::id(),
                'message'              => $request->input('message'),
                'status'               => Revision::STATUS_PENDING,
            ]);
            return back()->with('success', 'Revision request submitted.');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to submit revision request.');
        }
    }

    /** Client submits a review after order completion. */
    public function storeReview(Request $request, Order $order)
    {
        if ($order->client_user_id !== Auth::id()) abort(403);
        if ($order->status !== Order::STATUS_COMPLETED) abort(403, 'Order not completed.');
        if ($order->review) return back()->with('error', 'Review already submitted.');

        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'review' => 'nullable|string|max:2000',
        ]);

        try {
            Review::create([
                'order_id'       => $order->id,
                'client_user_id' => Auth::id(),
                'worker_id'      => $order->assigned_worker_id,
                'rating'         => $request->input('rating'),
                'review'         => $request->input('review'),
            ]);
            return back()->with('success', 'Review submitted. Thank you!');
        } catch (Throwable $e) {
            report($e);
            return back()->with('error', 'Unable to submit review.');
        }
    }
}
