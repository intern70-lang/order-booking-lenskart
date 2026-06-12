<?php

namespace App\Http\Requests\Admin\User;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        /** @var User $user */
        $user = $this->route('user');

        return [
            'name' => ['required', 'string', 'min:2', 'max:100', 'regex:/^[A-Za-z\s.,]+$/'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email,' . $user?->id],
            'phone' => ['nullable', 'regex:/^(?:\+92|92|0)?3\d{9}$/'],
            'password' => ['nullable', 'string', 'min:8'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.regex' => 'Name can only contain letters, spaces, dots (.) and commas (,)',
            'name.min' => 'Name must be at least 2 characters',
            'name.max' => 'Name cannot exceed 100 characters',
            'phone.regex' => 'Enter a valid mobile number (03XXXXXXXXX)',
        ];
    }
}