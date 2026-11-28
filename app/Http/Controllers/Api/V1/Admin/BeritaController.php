<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Models\News;

class BeritaController extends PostAdminController
{
    protected function model(): string
    {
        return News::class;
    }
}
