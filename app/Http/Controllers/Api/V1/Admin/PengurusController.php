<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Models\BoardMember;

class PengurusController extends FotoCrudController
{
    protected function model(): string
    {
        return BoardMember::class;
    }

    protected function aturan(): array
    {
        return [
            'name' => 'required|string|max:150',
            'position' => 'required|string|max:100',
        ];
    }
}
