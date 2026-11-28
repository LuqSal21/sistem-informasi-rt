<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Due;
use App\Models\DuePayment;
use App\Models\DueRule;
use App\Models\Setting;
use App\Models\Transaction;
use App\Models\TransactionCategory;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditController extends Controller
{
    private const JENIS = [
        'transaksi' => Transaction::class,
        'kategori' => TransactionCategory::class,
        'tagihan' => Due::class,
        'pembayaran' => DuePayment::class,
        'aturan_iuran' => DueRule::class,
        'pengaturan' => Setting::class,
        'pengguna' => User::class,
    ];

    public function index(Request $request): JsonResponse
    {
        $f = $request->validate([
            'jenis' => 'nullable|in:'.implode(',', array_keys(self::JENIS)),
            'id' => 'nullable|integer',
            'aksi' => 'nullable|in:created,updated,deleted,restored',
            'dari' => 'nullable|date',
            'sampai' => 'nullable|date|after_or_equal:dari',
        ]);

        $data = AuditLog::with('user:id,name,role')
            ->when($f['jenis'] ?? null, fn ($q, $j) => $q->where('auditable_type', self::JENIS[$j]))
            ->when($f['id'] ?? null, fn ($q, $id) => $q->where('auditable_id', $id))
            ->when($f['aksi'] ?? null, fn ($q, $a) => $q->where('action', $a))
            ->when($f['dari'] ?? null, fn ($q, $d) => $q->whereDate('created_at', '>=', $d))
            ->when($f['sampai'] ?? null, fn ($q, $d) => $q->whereDate('created_at', '<=', $d))
            ->latest('id')
            ->paginate($this->perHalaman($request, 30));

        $jenisPerKelas = array_flip(self::JENIS);

        return response()->json([
            'data' => collect($data->items())->map(fn ($l) => [
                'id' => $l->id,
                'waktu' => $l->created_at,
                'pengguna' => $l->user?->name,
                'aksi' => $l->action,
                'jenis' => $jenisPerKelas[$l->auditable_type] ?? class_basename($l->auditable_type),
                'objek_id' => $l->auditable_id,
                'nilai_lama' => $l->old_values,
                'nilai_baru' => $l->new_values,
                'ip' => $l->ip_address,
            ]),
            'meta' => $this->meta($data),
        ]);
    }
}
