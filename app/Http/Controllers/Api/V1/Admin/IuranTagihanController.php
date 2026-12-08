<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DueResource;
use App\Models\Due;
use App\Models\Property;
use App\Models\User;
use App\Services\IuranService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IuranTagihanController extends Controller
{
    public function __construct(private IuranService $iuran) {}

    public function opsi(): JsonResponse
    {
        $properti = Property::with([
            'users' => fn ($query) => $query
                ->where('role', User::ROLE_WARGA)
                ->where('is_active', true)
                ->orderBy('name'),
        ])->orderBy('code')->get();

        return response()->json([
            'data' => $properti->map(fn (Property $property) => [
                'id' => $property->id,
                'kode' => $property->code,
                'status' => $property->status,
                'jumlah_kamar' => $property->room_count,
                'warga' => $property->users->map(fn (User $user) => [
                    'id' => $user->id,
                    'nama' => $user->name,
                ])->values(),
            ]),
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $filter = $request->validate([
            'periode' => ['nullable', 'date_format:Y-m'],
        ]);
        $tagihan = Due::with(['property', 'user', 'rule', 'payments.submitter'])
            ->when($filter['periode'] ?? null, fn ($query, $period) => $query->where('period', $period))
            ->orderByDesc('period')
            ->orderBy('property_id')
            ->get();

        return response()->json([
            'data' => DueResource::collection($tagihan),
            'pesan' => $tagihan->isEmpty() ? IuranService::PESAN_KOSONG : null,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'aturan_id' => ['required', 'integer', 'exists:due_rules,id'],
            'periode' => ['required', 'date_format:Y-m'],
            'tenggat' => ['nullable', 'date_format:Y-m-d'],
            'properties' => ['required', 'array', 'min:1'],
            'properties.*.property_id' => ['required', 'integer', 'distinct', 'exists:properties,id'],
            'properties.*.warga_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $hasil = $this->iuran->buatTagihan([
            'due_rule_id' => $data['aturan_id'],
            'period' => $data['periode'],
            'due_date' => $data['tenggat'] ?? null,
            'properties' => array_map(fn (array $property) => [
                'property_id' => $property['property_id'],
                'warga_id' => $property['warga_id'],
            ], $data['properties']),
        ], $request->user());

        return response()->json([
            'message' => "{$hasil['dibuat']} tagihan dibuat, {$hasil['dilewati']} dilewati.",
            'data' => $hasil,
        ], 201);
    }
}
