<?php

namespace App\Services;

use App\Models\Due;
use App\Models\DuePayment;
use App\Models\DueRule;
use App\Models\Property;
use App\Models\Transaction;
use App\Models\TransactionCategory;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

class IuranService
{
    public const PESAN_KOSONG = 'Data iuran belum tersedia.';

    /**
     * @return array{dibuat:int, dilewati:int, rincian_dilewati:array<int, array{properti:string, alasan:string}>}
     */
    public function buatTagihan(array $data, User $oleh): array
    {
        $aturan = DueRule::findOrFail($data['due_rule_id']);
        if (! $aturan->is_active) {
            throw ValidationException::withMessages([
                'aturan_id' => ['Aturan iuran ini tidak aktif.'],
            ]);
        }

        return DB::transaction(function () use ($data, $oleh, $aturan) {
            $dibuat = 0;
            $rincianDilewati = [];

            foreach ($data['properties'] as $indeks => $pilihan) {
                $properti = Property::findOrFail($pilihan['property_id']);
                $warga = User::query()
                    ->where('role', User::ROLE_WARGA)
                    ->where('is_active', true)
                    ->find($pilihan['warga_id']);

                if (! $warga || (int) $warga->property_id !== (int) $properti->id) {
                    throw ValidationException::withMessages([
                        "properties.{$indeks}.warga_id" => [
                            'Pilih akun warga aktif yang terhubung dengan properti ini.',
                        ],
                    ]);
                }

                $nominal = $properti->tarifIuran($data['period'], $aturan);
                if ($nominal === null) {
                    $rincianDilewati[] = [
                        'properti' => $properti->code,
                        'alasan' => 'Tarif belum dapat dihitung; properti belum punya riwayat kondisi (status/jumlah kamar) untuk periode ini.',
                    ];

                    continue;
                }

                $tagihan = Due::firstOrCreate(
                    [
                        'property_id' => $properti->id,
                        'period' => $data['period'],
                    ],
                    [
                        'user_id' => $warga->id,
                        'due_rule_id' => $aturan->id,
                        'amount' => $nominal,
                        'due_date' => $data['due_date'] ?? null,
                        'created_by' => $oleh->id,
                    ]
                );

                if ($tagihan->wasRecentlyCreated) {
                    $dibuat++;
                } else {
                    $rincianDilewati[] = [
                        'properti' => $properti->code,
                        'alasan' => 'Tagihan untuk properti dan periode ini sudah ada.',
                    ];
                }
            }

            return [
                'dibuat' => $dibuat,
                'dilewati' => count($rincianDilewati),
                'rincian_dilewati' => $rincianDilewati,
            ];
        });
    }

    public function catatPembayaran(
        Due $tagihan,
        array $data,
        User $oleh,
        ?UploadedFile $bukti = null,
        bool $langsungVerifikasi = false,
        ?int $kategoriId = null
    ): DuePayment {
        $proofPath = $bukti?->store('bukti-iuran', 'local');
        if ($bukti && $proofPath === false) {
            throw new RuntimeException('Bukti pembayaran tidak dapat disimpan.');
        }

        try {
            $pembayaran = DB::transaction(function () use ($tagihan, $data, $oleh, $proofPath) {
                $due = Due::whereKey($tagihan->id)->lockForUpdate()->firstOrFail();
                $this->pastikanNominalSesuaiSisa($due, (int) $data['amount'], true);

                return $due->payments()->create([
                    'amount' => $data['amount'],
                    'paid_at' => $data['paid_at'],
                    'method' => $data['method'],
                    'reference' => $data['reference'] ?? null,
                    'proof_path' => $proofPath,
                    'status' => DuePayment::PENDING,
                    'submitted_by' => $oleh->id,
                ]);
            });

            return $langsungVerifikasi
                ? $this->verifikasi($pembayaran, $oleh, $kategoriId)
                : $pembayaran;
        } catch (Throwable $exception) {
            if ($proofPath && ! Storage::disk('local')->delete($proofPath)) {
                throw new RuntimeException(
                    'Bukti pembayaran gagal dibersihkan setelah pencatatan gagal.',
                    0,
                    $exception
                );
            }

            throw $exception;
        }
    }

    public function hapusTagihan(Due $tagihan): void
    {
        $due = Due::whereKey($tagihan->id)->lockForUpdate()->firstOrFail();

        if ($due->payments()->exists()) {
            throw ValidationException::withMessages([
                'tagihan' => ['Tagihan yang sudah memiliki pembayaran tidak dapat dihapus.'],
            ]);
        }

        $due->delete();
    }

    /**
     * Petugas menerima satu pembayaran tunai yang melunasi beberapa periode tagihan
     * milik properti yang sama sekaligus. Setiap periode harus lunas penuh, dimulai
     * dari periode terlama; tidak ada pembayaran sebagian untuk periode mana pun.
     *
     * @return array<int, DuePayment>
     */
    public function catatBeberapaPeriode(Due $acuan, array $data, User $oleh, int $kategoriId): array
    {
        return DB::transaction(function () use ($acuan, $data, $oleh, $kategoriId) {
            $tagihan = Due::where('property_id', $acuan->property_id)
                ->orderBy('period')
                ->orderBy('id')
                ->lockForUpdate()
                ->with('payments')
                ->get();

            $sisaBayar = (int) $data['amount'];
            $alokasi = [];

            foreach ($tagihan as $due) {
                if ($due->remaining_amount === 0) {
                    continue;
                }

                if ($due->payments->contains('status', DuePayment::PENDING)) {
                    throw ValidationException::withMessages([
                        'nominal' => ["Ada pembayaran menunggu verifikasi pada periode {$due->period}."],
                    ]);
                }

                if ($sisaBayar < $due->remaining_amount) {
                    throw ValidationException::withMessages([
                        'nominal' => ['Nominal harus melunasi setiap periode secara penuh, dimulai dari periode terlama.'],
                    ]);
                }

                $alokasi[] = [$due, $due->remaining_amount];
                $sisaBayar -= $due->remaining_amount;

                if ($sisaBayar === 0) {
                    break;
                }
            }

            if ($sisaBayar !== 0 || ! $alokasi) {
                throw ValidationException::withMessages([
                    'nominal' => ['Nominal tidak sesuai dengan tagihan yang tersisa.'],
                ]);
            }

            $hasil = [];
            foreach ($alokasi as [$due, $jumlah]) {
                $hasil[] = $this->catatPembayaran(
                    $due,
                    [...$data, 'amount' => $jumlah],
                    $oleh,
                    null,
                    true,
                    $kategoriId
                );
            }

            return $hasil;
        });
    }

    public function verifikasi(DuePayment $pembayaran, User $oleh, ?int $kategoriId = null): DuePayment
    {
        return DB::transaction(function () use ($pembayaran, $oleh, $kategoriId) {
            $paymentId = $pembayaran->id;
            $dueId = DuePayment::whereKey($paymentId)->value('due_id');
            $due = Due::whereKey($dueId)->lockForUpdate()->firstOrFail();
            $bayar = DuePayment::whereKey($paymentId)->lockForUpdate()->firstOrFail();

            if ($bayar->status !== DuePayment::PENDING) {
                throw ValidationException::withMessages([
                    'pembayaran' => ['Pembayaran ini sudah diproses.'],
                ]);
            }

            $this->pastikanNominalSesuaiSisa($due, $bayar->amount);

            if ($kategoriId && $bayar->transaction_id) {
                throw ValidationException::withMessages([
                    'pembayaran' => ['Pembayaran ini sudah memiliki transaksi kas terkait.'],
                ]);
            }

            $bayar->fill([
                'status' => DuePayment::VERIFIED,
                'verified_by' => $oleh->id,
                'verified_at' => now(),
            ]);

            if ($kategoriId) {
                $bayar->transaction_id = $this->buatPemasukan($bayar, $due, $oleh, $kategoriId)->id;
            }

            $bayar->save();

            return $bayar;
        });
    }

    public function tolak(DuePayment $pembayaran, User $oleh, string $alasan): DuePayment
    {
        return DB::transaction(function () use ($pembayaran, $oleh, $alasan) {
            $paymentId = $pembayaran->id;
            $dueId = DuePayment::whereKey($paymentId)->value('due_id');
            Due::whereKey($dueId)->lockForUpdate()->firstOrFail();
            $bayar = DuePayment::whereKey($paymentId)->lockForUpdate()->firstOrFail();

            if ($bayar->status !== DuePayment::PENDING) {
                throw ValidationException::withMessages([
                    'pembayaran' => ['Hanya pembayaran yang menunggu verifikasi yang dapat ditolak.'],
                ]);
            }

            $bayar->update([
                'status' => DuePayment::REJECTED,
                'rejection_reason' => $alasan,
                'verified_by' => $oleh->id,
                'verified_at' => now(),
            ]);

            return $bayar;
        });
    }

    private function pastikanNominalSesuaiSisa(
        Due $tagihan,
        int $nominal,
        bool $sertakanPending = false
    ): void {
        $sisa = $tagihan->remaining_amount;
        if ($sertakanPending) {
            $sisa -= (int) $tagihan->payments()
                ->where('status', DuePayment::PENDING)
                ->sum('amount');
        }

        if ($nominal < 1 || $nominal !== $sisa) {
            throw ValidationException::withMessages([
                'nominal' => ["Pembayaran sebagian tidak diperbolehkan. Nominal harus sama dengan sisa tagihan Rp {$sisa}."],
            ]);
        }
    }

    private function buatPemasukan(
        DuePayment $pembayaran,
        Due $tagihan,
        User $oleh,
        int $kategoriId
    ): Transaction {
        $kategori = TransactionCategory::findOrFail($kategoriId);

        if ($kategori->type !== Transaction::INCOME || ! $kategori->is_active) {
            throw ValidationException::withMessages([
                'kategori_id' => ['Pilih kategori pemasukan yang masih aktif.'],
            ]);
        }

        return Transaction::create([
            'type' => Transaction::INCOME,
            'transaction_date' => $pembayaran->paid_at,
            'category_id' => $kategori->id,
            'amount' => $pembayaran->amount,
            'description' => 'Iuran periode '.$tagihan->period,
            'created_by' => $oleh->id,
            'updated_by' => $oleh->id,
        ]);
    }

    public function ringkasanAkun(User $akun): array
    {
        $tagihan = Due::with('payments')->where('property_id', $akun->property_id)->whereNotNull('property_id')->get();

        if ($tagihan->isEmpty()) {
            return ['tersedia' => false, 'pesan' => self::PESAN_KOSONG];
        }

        return [
            'tersedia' => true,
            'jumlah_tagihan' => $tagihan->count(),
            'lunas' => $tagihan->where('status', Due::PAID)->count(),
            'menunggak' => $tagihan->where('status', Due::OVERDUE)->count(),
            'total_sisa' => (int) $tagihan->sum('remaining_amount'),
        ];
    }
}
