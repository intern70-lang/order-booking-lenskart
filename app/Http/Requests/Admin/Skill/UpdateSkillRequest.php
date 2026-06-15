<?php

namespace App\Http\Requests\Admin\Skill;

use App\Models\Skill;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSkillRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        /** @var Skill $skill */
        $skill = $this->route('skill');

        return [
            'skill_group_id' => ['required', 'exists:skill_groups,id'],
            'name' => ['required', 'string', 'min:2', 'max:100', 'regex:/^[A-Za-z0-9\s.,\-]+$/'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.regex' => 'Name can only contain letters, numbers, spaces, dots, dashes and commas',
            'name.min' => 'Name must be at least 2 characters',
            'name.max' => 'Name cannot exceed 100 characters',
            'skill_group_id.required' => 'Please select a skill group',
        ];
    }
}