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
            'user_id' => ['required', 'exists:users,id', 'unique:workers,user_id'],
            'status' => ['nullable', 'string', 'in:active,inactive'],
            'skills' => ['nullable', 'string'],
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