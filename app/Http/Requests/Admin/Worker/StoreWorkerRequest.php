<?php

namespace App\Http\Requests\Admin\Worker;

use Illuminate\Foundation\Http\FormRequest;

class StoreWorkerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'max:255'],
            'status' => ['nullable', 'string', 'in:active,inactive'],
            'skills' => ['nullable', 'string'],
            'skill_group_id' => ['nullable', 'exists:skill_groups,id'],
            'selected_skills' => ['nullable', 'array'],
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:50'],
            'portfolio_url' => ['nullable', 'url'],
            'phone' => ['nullable', 'string', 'max:20'],
            'bio' => ['nullable', 'string'],
        ];
    }

    public function prepareForValidation(): void
    {
        if (!$this->has('status')) {
            $this->merge(['status' => 'active']);
        }
    }
}
