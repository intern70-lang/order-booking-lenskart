<?php

namespace App\Http\Requests\Admin\Service;

use Illuminate\Foundation\Http\FormRequest;

class StoreServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'unique:services,slug' . ($this->service ? ',' . $this->service->id : '')],
            'description' => ['nullable', 'string'],
            'base_credit_cost' => ['required', 'numeric', 'min:0'],
            'delivery_days' => ['required', 'integer', 'min:1'],
            'free_revisions' => ['required', 'integer', 'min:0'],
            'extra_revision_cost' => ['required', 'numeric', 'min:0'],
            'status' => ['nullable', 'string', 'in:active,inactive'],
            'service_image' => ['nullable', 'image', 'max:2048'],
            'steps' => ['nullable', 'array'],
            'fields' => ['nullable', 'array'],
            'skills' => ['nullable', 'array'],
        ];
    }

    public function prepareForValidation(): void
    {
        if ($this->has('slug')) {
            $this->merge([
                'slug' => strtolower(trim((string) $this->input('slug'))),
            ]);
        }

        if (!$this->has('status')) {
            $this->merge([
                'status' => 'active',
            ]);
        }
    }
}