<?php

namespace App\\Http\\Requests\\Settings;

use Illuminate\\Foundation\\Http\\FormRequest;

class UpdateTimezonePreferenceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'timezone' => ['required', 'string', 'timezone', 'max:64'],
        ];
    }
}
