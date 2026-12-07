<?php

namespace App\Http\Controllers\Api\V1\Warga;

use App\Http\Controllers\Controller;
use App\Http\Resources\ComplaintResource;
use App\Models\Complaint;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PengaduanController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = Complaint::with('responder')->where('user_id', $request->user()->id)
            ->latest()->orderByDesc('id')->paginate($this->perHalaman($request));

        return ComplaintResource::collection($data)->additional([
            'pesan' => $data->isEmpty() ? 'Anda belum mengirim pengaduan.' : null,
            'kategori' => config('rt.kategori_pengaduan'),
        ])->response();
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'kategori' => ['required', 'string', 'max:50', Rule::in(config('rt.kategori_pengaduan'))],
            'subjek' => 'required|string|max:200',
            'isi' => 'required|string|max:5000',
        ]);

        $pengaduan = Complaint::create([
            'user_id' => $request->user()->id,
            'category' => $data['kategori'],
            'subject' => $data['subjek'],
            'content' => $data['isi'],
        ]);

        return (new ComplaintResource($pengaduan))->response()->setStatusCode(201);
    }

    public function show(Request $request, int $id): ComplaintResource
    {
        return new ComplaintResource(
            Complaint::with('responder')->where('user_id', $request->user()->id)->findOrFail($id)
        );
    }
}
