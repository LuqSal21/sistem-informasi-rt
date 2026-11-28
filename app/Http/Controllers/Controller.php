<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;

abstract class Controller extends BaseController
{
    use AuthorizesRequests, ValidatesRequests;

    protected function perHalaman(Request $request, int $bawaan = 15): int
    {
        return min(max((int) $request->query('per_page', $bawaan), 1), 100);
    }

    protected function meta(LengthAwarePaginator $p): array
    {
        return [
            'halaman' => $p->currentPage(),
            'per_halaman' => $p->perPage(),
            'halaman_terakhir' => $p->lastPage(),
            'total' => $p->total(),
        ];
    }

    protected function petakan(array $data, array $peta): array
    {
        $hasil = [];
        foreach ($peta as $dari => $ke) {
            if (array_key_exists($dari, $data)) {
                $hasil[$ke] = $data[$dari];
            }
        }

        return $hasil;
    }
}
