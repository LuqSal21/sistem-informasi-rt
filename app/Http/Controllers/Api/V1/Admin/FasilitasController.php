<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Models\Facility;

class FasilitasController extends FotoCrudController
{
    protected function model(): string
    {
        return Facility::class;
    }

    protected function aturan(): array
    {
        return [
            'name' => 'required|string|max:150',
            'type' => 'required|in:facility,service,procedure,event',
            'description' => 'nullable|string|max:5000',
        ];
    }
}
