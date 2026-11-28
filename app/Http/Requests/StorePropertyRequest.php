<?php

namespace App\Http\Requests;

use App\Models\Property;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePropertyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('property_code'))) {
            $this->merge([
                'property_code' => strtoupper(trim($this->input('property_code'))),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'agent_id' => ['required', 'exists:agents,id'],
            'property_code' => [
                'nullable',
                'string',
                'max:255',
                'unique:properties,property_code',
            ],
            'property_type' => [
                'required',
                'string',
                'max:255',
                Rule::in(Property::PROPERTY_TYPES),
            ],
            'listing_price' => ['required', 'numeric', 'min:0'],
            'image' => ['nullable', 'mimes:webp,avif', 'max:5120'],
        ];
    }
}
