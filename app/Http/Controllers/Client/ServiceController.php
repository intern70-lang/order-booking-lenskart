<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\DynamicFormTemplate;
use App\Models\Service;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(): Response
    {
        $categories = Category::with(['services' => function ($q) {
            $q->where('status', 'active');
        }])->get()->map(fn($c) => [
            'id'   => $c->id,
            'name' => $c->name,
        ]);

        $services = Service::where('status', 'active')
            ->with('category')
            ->orderBy('name')
            ->get()
            ->map(fn($s) => [
                'id'               => $s->id,
                'name'             => $s->name,
                'description'      => $s->description,
                'base_credit_cost' => $s->base_credit_cost,
                'delivery_days'    => $s->delivery_days,
                'free_revisions'   => $s->free_revisions,
                'service_image'    => $s->service_image ? asset('storage/' . $s->service_image) : null,
                'category'         => $s->category ? [
                    'id'   => $s->category->id,
                    'name' => $s->category->name,
                ] : null,
            ]);

        return Inertia::render('Client/Services/Index', [
            'services'   => $services,
            'categories' => $categories,
        ]);
    }

    public function show(Service $service): Response
    {
        $service->load(['steps.options', 'category']);

        // Load dynamic form template for this service or its category
        $template = DynamicFormTemplate::with('fields')
            ->where('service_id', $service->id)
            ->orWhere(function ($q) use ($service) {
                $q->whereNull('service_id')
                  ->where('category_id', $service->category_id);
            })
            ->first();

        $steps = $service->steps->map(fn($step) => [
            'id'          => $step->id,
            'name'        => $step->name,
            'description' => $step->description,
            'type'        => $step->type,
            'is_required' => $step->is_required,
            'sort_order'  => $step->sort_order,
            'options'     => $step->options->map(fn($opt) => [
                'id'          => $opt->id,
                'label'       => $opt->label,
                'description' => $opt->description,
                'credit_cost' => (int) round((float) $opt->credit_cost),
                'is_default'  => $opt->is_default,
                'sort_order'  => $opt->sort_order,
            ]),
        ]);

        $formFields = $template?->fields->map(fn($f) => [
            'id'          => $f->id,
            'key'         => $f->key,
            'type'        => $f->type,
            'label'       => $f->label,
            'placeholder' => $f->placeholder,
            'help_text'   => $f->help_text,
            'required'    => $f->required,
            'config'      => $f->config,
            'sort_order'  => $f->sort_order,
        ]) ?? collect();

        return Inertia::render('Client/Services/Show', [
            'service' => [
                'id'               => $service->id,
                'name'             => $service->name,
                'description'      => $service->description,
                'base_credit_cost' => (int) round((float) $service->base_credit_cost),
                'delivery_days'    => $service->delivery_days,
                'free_revisions'   => $service->free_revisions,
                'extra_revision_cost' => $service->extra_revision_cost,
                'service_image'    => $service->service_image ? asset('storage/' . $service->service_image) : null,
                'category'         => $service->category ? [
                    'id'   => $service->category->id,
                    'name' => $service->category->name,
                ] : null,
            ],
            'steps'      => $steps,
            'formFields' => $formFields,
        ]);
    }
}
