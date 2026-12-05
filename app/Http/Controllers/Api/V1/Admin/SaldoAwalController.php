<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Services\KeuanganService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SaldoAwalController extends Controller
{
    public function show(KeuanganService $keuangan): JsonResponse
    {
        $saldoAwal = $keuangan->saldoAwal();

        return response()->json([
            'data' => $saldoAwal,
            'pesan' => $saldoAwal ? null : 'Saldo awal belum ditetapkan.',
        ]);
    }

    public function update(Request $request, KeuanganService $keuangan): JsonResponse
    {
        $data = $request->validate([
            'jumlah' => 'required|integer|min:0|max:999999999999',
            'tanggal' => 'required|date|before_or_equal:today',
        ]);

        Setting::simpan('keuangan.saldo_awal', $data['jumlah']);
        Setting::simpan('keuangan.saldo_awal_tanggal', $data['tanggal']);

        return response()->json(['data' => $keuangan->saldoAwal()]);
    }
}
