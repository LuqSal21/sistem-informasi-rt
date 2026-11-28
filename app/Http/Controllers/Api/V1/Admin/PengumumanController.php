<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Models\Announcement;

class PengumumanController extends PostAdminController
{
    protected function model(): string
    {
        return Announcement::class;
    }

    protected function aturanTambahan(): array
    {
        return [
            'expires_at' => 'nullable|date|after:now',
            'is_pinned' => 'sometimes|boolean',
        ];
    }
}
