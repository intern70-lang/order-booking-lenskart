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
            'user_id' => ['sometimes', 'integer', 'exists:users,id', 'unique:workers,user_id,' . $worker?->id],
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
}