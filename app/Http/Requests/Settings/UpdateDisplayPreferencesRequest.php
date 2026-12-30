<?php

namespace App\\Http\\Requests\\Settings;

use Illuminate\\Foundation\\Http\\FormRequest;
use Illuminate\\Validation\\Rule;

class UpdateDisplayPreferencesRequest extends FormRequest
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
            'appearance' => ['required', 'string', Rule::in(['light', 'dark', 'system'])],
            'values_visible' => ['required', 'boolean'],
            'transactions_default_view' => ['required', 'string', Rule::in(['transactions', 'roadmap'])],
        ];
    }
}
