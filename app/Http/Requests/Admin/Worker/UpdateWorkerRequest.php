<?php

namespace App\Http\Requests\Admin\Worker;

use App\Models\Worker;
use Illuminate\Foundation\Http\FormRequest;

class UpdateWorkerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        /** @var Worker $worker */
        $worker = $this->route('worker');

        return [
            'user_id' => ['required', 'exists:users,id', 'unique:workers,user_id,' . $worker?->id],
            'status' => ['nullable', 'string', 'in:active,inactive'],
            'skills' => ['nullable', 'string'],
            'phone' => ['nullable', 'string', 'max:20'],
            'bio' => ['nullable', 'string'],
        ];
    }
}