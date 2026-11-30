<?php

namespace App\Http\Controllers\Api\V1\Warga;

use App\Http\Controllers\Controller;
use App\Models\Agenda;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AgendaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filter = $request->validate([
            'bulan' => 'nullable|date_format:Y-m',
            'dari' => 'nullable|date_format:Y-m-d',
            'sampai' => 'nullable|date_format:Y-m-d|after_or_equal:dari',
        ]);

        $query = Agenda::query()->orderBy('starts_at')->orderBy('id');

        if (isset($filter['bulan'])) {
            $awal = Carbon::createFromFormat('!Y-m', $filter['bulan'], config('app.timezone'));
            $query->where('starts_at', '>=', $awal)
                ->where('starts_at', '<', $awal->copy()->addMonth());
        } else {
            $query->when($filter['dari'] ?? null, fn ($q, $tanggal) => $q->whereDate('starts_at', '>=', $tanggal))
                ->when($filter['sampai'] ?? null, fn ($q, $tanggal) => $q->whereDate('starts_at', '<=', $tanggal));
        }

        $data = $query->paginate($this->perHalaman($request, 31));

        return response()->json([
            'data' => $data->items(),
            'meta' => $this->meta($data),
            'pesan' => $data->isEmpty() ? 'Belum ada agenda.' : null,
        ]);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(['data' => Agenda::findOrFail($id)]);
    }
}
