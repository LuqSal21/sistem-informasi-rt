<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ComplaintResource;
use App\Models\Complaint;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PengaduanController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filter = $request->validate([
            'status' => ['nullable', Rule::in(array_keys(Complaint::STATUS_LABEL))],
            'kategori' => ['nullable', Rule::in(config('rt.kategori_pengaduan'))],
            'q' => 'nullable|string|max:200',
        ]);

        $data = Complaint::with(['user', 'responder'])
            ->when($filter['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->when($filter['kategori'] ?? null, fn ($q, $kategori) => $q->where('category', $kategori))
            ->when(isset($filter['q']), fn ($q) => $q->where('subject', 'like', '%'.$filter['q'].'%'))
            ->latest()->orderByDesc('id')->paginate($this->perHalaman($request))->withQueryString();

        return ComplaintResource::collection($data)->additional([
            'pesan' => $data->isEmpty() ? 'Belum ada pengaduan.' : null,
            'kategori' => config('rt.kategori_pengaduan'),
        ])->response();
    }

    public function show(int $id): ComplaintResource
    {
        return new ComplaintResource(Complaint::with(['user', 'responder'])->findOrFail($id));
    }

    public function update(Request $request, int $id): ComplaintResource
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(array_keys(Complaint::STATUS_LABEL))],
            'tanggapan' => 'required_if:status,resolved,rejected|nullable|string|max:5000',
        ]);

        $petugas = $request->user()->id;
        $pengaduan = DB::transaction(function () use ($id, $data, $petugas) {
            $pengaduan = Complaint::lockForUpdate()->findOrFail($id);
            $perubahan = [
                'status' => $data['status'],
                'resolved_at' => $data['status'] === 'resolved' ? ($pengaduan->resolved_at ?? now()) : null,
            ];

            if (($data['tanggapan'] ?? null) !== null) {
                $perubahan += [
                    'response' => $data['tanggapan'],
                    'responded_by' => $petugas,
                    'responded_at' => now(),
                ];
            }

            $pengaduan->update($perubahan);

            return $pengaduan;
        });

        return new ComplaintResource($pengaduan->load(['user', 'responder']));
    }
}
