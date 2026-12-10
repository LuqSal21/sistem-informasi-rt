<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DueRuleResource;
use App\Models\DueRule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class IuranAturanController extends Controller
{
    public function index(): JsonResponse
    {
        $aturan = DueRule::orderByDesc('is_active')->orderBy('name')->get();

        return response()->json([
            'data' => DueRuleResource::collection($aturan),
            'pesan' => $aturan->isEmpty() ? 'Aturan iuran belum tersedia.' : null,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $aturan = DueRule::create($this->validasi($request));

        return (new DueRuleResource($aturan->fresh()))
            ->response()
            ->setStatusCode(201);
    }

    public function update(Request $request, int $id): DueRuleResource
    {
        $aturan = DueRule::findOrFail($id);
        $aturan->update($this->validasi($request, true));

        return new DueRuleResource($aturan->fresh());
    }

    public function destroy(int $id): JsonResponse
    {
        $aturan = DueRule::findOrFail($id);

        if ($aturan->dues()->exists()) {
            throw ValidationException::withMessages([
                'aturan' => ['Aturan sudah dipakai tagihan. Nonaktifkan aturan tersebut.'],
            ]);
        }

        $aturan->delete();

        return response()->json(['message' => 'Aturan iuran dihapus.']);
    }

    private function validasi(Request $request, bool $parsial = false): array
    {
        $aturan = [
            'nama' => [$parsial ? 'sometimes' : 'required', 'string', 'max:150'],
            'nominal_dihuni' => [$parsial ? 'sometimes' : 'required', 'integer', 'min:1', 'max:999999999999'],
            'nominal_kosong' => [$parsial ? 'sometimes' : 'required', 'integer', 'min:1', 'max:999999999999'],
            'nominal_per_10_kamar' => [$parsial ? 'sometimes' : 'required', 'integer', 'min:1', 'max:999999999999'],
            'keterangan' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'aktif' => ['sometimes', 'boolean'],
        ];

        $data = $request->validate($aturan);

        $hasil = [];
        foreach ([
            'nama' => 'name',
            'nominal_dihuni' => 'amount',
            'nominal_kosong' => 'vacant_amount',
            'nominal_per_10_kamar' => 'amount_per_10_rooms',
            'keterangan' => 'description',
            'aktif' => 'is_active',
        ] as $field => $column) {
            if (array_key_exists($field, $data)) {
                $hasil[$column] = $data[$field];
            }
        }

        return $hasil;
    }
}
