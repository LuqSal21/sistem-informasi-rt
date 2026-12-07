<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Agenda;
use App\Models\Announcement;
use App\Models\Complaint;
use App\Models\News;
use App\Models\Property;
use App\Models\User;
use App\Services\KeuanganService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request, KeuanganService $keuangan): JsonResponse
    {
        $izin = $request->user()->permissions();
        $data = [];

        if (array_intersect($izin, ['keuangan.lihat', 'transaksi.catat', 'transaksi.ubah', 'keuangan.atur'])) {
            $data['keuangan'] = $keuangan->ringkasan(denganGrafik: false);
        }

        if (in_array('pengaduan.kelola', $izin, true)) {
            $data['pengaduan'] = [
                'per_status' => Complaint::selectRaw('status, COUNT(*) as jumlah')->groupBy('status')->pluck('jumlah', 'status'),
                'terbaru' => Complaint::with('user')->latest()->orderByDesc('id')->limit(5)->get()
                    ->map(fn (Complaint $item) => [
                        'subjek' => $item->subject,
                        'status' => $item->status,
                        'pelapor' => ['nama' => $item->user->name],
                        'dibuat_pada' => $item->created_at,
                    ]),
            ];
        }

        if (in_array('berita.kelola', $izin, true)) {
            $data['konten']['berita'] = [
                'tayang' => News::tayang()->count(),
                'draft' => News::where('status', 'draft')->count(),
            ];
        }
        if (in_array('pengumuman.kelola', $izin, true)) {
            $data['konten']['pengumuman'] = [
                'tayang' => Announcement::tayang()->aktif()->count(),
                'draft' => Announcement::where('status', 'draft')->count(),
            ];
        }
        if (in_array('agenda.kelola', $izin, true)) {
            $data['konten']['agenda_mendatang'] = Agenda::where('starts_at', '>=', now())->count();
        }

        if (in_array('pengguna.kelola', $izin, true)) {
            $data['data'] = [
                'akun_warga' => User::where('role', User::ROLE_WARGA)->count(),
                'akun_pengurus' => User::where('role', '!=', User::ROLE_WARGA)->count(),
            ];
        }

        if (config('rt.modul.properti') && in_array('properti.kelola', $izin, true)) {
            $data['data']['properti'] = Property::count();
        }

        return response()->json(['data' => (object) $data]);
    }
}
