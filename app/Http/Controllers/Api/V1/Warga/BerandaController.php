<?php

namespace App\Http\Controllers\Api\V1\Warga;

use App\Http\Controllers\Controller;
use App\Models\Agenda;
use App\Models\Announcement;
use App\Models\Due;
use App\Models\DuePayment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BerandaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $pengumuman = Announcement::tayang()->aktif()
            ->latest('published_at')->orderByDesc('id')->limit(5)
            ->get(['id', 'title', 'slug', 'published_at']);
        $agenda = Agenda::where('starts_at', '>=', now())
            ->orderBy('starts_at')->orderBy('id')->limit(5)
            ->get(['id', 'title', 'starts_at', 'location']);

        return response()->json([
            'data' => [
                'pengumuman_terbaru' => $pengumuman,
                'agenda_terdekat' => $agenda,
                'iuran' => $this->ringkasanIuran($request->user()->id),
            ],
            'pesan' => [
                'pengumuman' => $pengumuman->isEmpty() ? 'Belum ada pengumuman.' : null,
                'agenda' => $agenda->isEmpty() ? 'Belum ada agenda mendatang.' : null,
            ],
        ]);
    }

    public function iuran(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->ringkasanIuran($request->user()->id)]);
    }

    private function ringkasanIuran(int $userId): array
    {
        $tagihan = Due::where('user_id', $userId)
            ->withSum(['payments as dibayar' => fn ($query) => $query->where('status', DuePayment::VERIFIED)], 'amount')
            ->get();

        if ($tagihan->isEmpty()) {
            return ['tersedia' => false, 'pesan' => 'Data iuran belum tersedia.'];
        }

        return [
            'tersedia' => true,
            'jumlah_tagihan' => $tagihan->count(),
            'lunas' => $tagihan->filter(fn (Due $item) => (int) $item->dibayar >= $item->amount)->count(),
            'total_sisa' => $tagihan->sum(fn (Due $item) => max(0, $item->amount - (int) $item->dibayar)),
        ];
    }
}
