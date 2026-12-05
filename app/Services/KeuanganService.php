<?php

namespace App\Services;

use App\Models\Setting;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

class KeuanganService
{
    public const PESAN_KOSONG = 'Belum ada data transaksi yang tersedia.';

    public function saldoAwal(): ?array
    {
        $jumlah = Setting::ambil('keuangan.saldo_awal');

        if ($jumlah === null) {
            return null;
        }

        return [
            'jumlah' => (int) $jumlah,
            'tanggal' => Setting::ambil('keuangan.saldo_awal_tanggal'),
        ];
    }

    public function ringkasan(?string $dari = null, ?string $sampai = null, bool $denganGrafik = true): array
    {
        if (! Transaction::query()->exists()) {
            return ['tersedia' => false, 'pesan' => self::PESAN_KOSONG];
        }

        $periode = $this->jumlahPerJenis(Transaction::query()->periode($dari, $sampai));
        $awal = $this->saldoAwal();
        $saldo = null;
        $catatan = null;

        if ($awal) {
            $kumulatif = $this->jumlahPerJenis(
                Transaction::query()
                    ->when($awal['tanggal'], fn ($query, $tanggal) => $query->whereDate('transaction_date', '>=', $tanggal))
                    ->periode(null, $sampai)
            );
            $saldo = $awal['jumlah'] + $kumulatif['income'] - $kumulatif['expense'];
        } else {
            $catatan = 'Saldo awal belum ditetapkan, sehingga saldo belum dapat ditampilkan.';
        }

        $hasil = [
            'tersedia' => true,
            'periode' => ['dari' => $dari, 'sampai' => $sampai],
            'total_pemasukan' => $periode['income'],
            'total_pengeluaran' => $periode['expense'],
            'saldo_awal' => $awal['jumlah'] ?? null,
            'saldo' => $saldo,
            'catatan' => $catatan,
        ];

        if ($denganGrafik) {
            $hasil['seri_bulanan'] = $this->seriBulanan($dari, $sampai);
            $hasil['per_kategori'] = $this->perKategori($dari, $sampai);
        }

        return $hasil;
    }

    public function catat(array $data, User $oleh, ?UploadedFile $bukti = null): Transaction
    {
        $proofPath = $bukti ? $this->simpanBukti($bukti) : null;

        try {
            return DB::transaction(fn () => Transaction::create([
                ...$data,
                'proof_path' => $proofPath,
                'created_by' => $oleh->id,
                'updated_by' => $oleh->id,
            ]));
        } catch (Throwable $exception) {
            if ($proofPath) {
                Storage::disk('local')->delete($proofPath);
            }

            throw $exception;
        }
    }

    public function ubah(
        Transaction $transaction,
        array $data,
        User $oleh,
        ?UploadedFile $bukti = null,
        bool $hapusBukti = false
    ): Transaction {
        $this->pastikanBisaDiubah($transaction);

        $oldProofPath = $transaction->proof_path;
        $newProofPath = $bukti ? $this->simpanBukti($bukti) : null;
        if ($newProofPath) {
            $data['proof_path'] = $newProofPath;
        } elseif ($hapusBukti) {
            $data['proof_path'] = null;
        }

        try {
            DB::transaction(fn () => $transaction->update([...$data, 'updated_by' => $oleh->id]));
        } catch (Throwable $exception) {
            if ($newProofPath) {
                Storage::disk('local')->delete($newProofPath);
            }

            throw $exception;
        }

        if ($oldProofPath && $oldProofPath !== $transaction->proof_path) {
            if (! Storage::disk('local')->delete($oldProofPath)) {
                throw new RuntimeException('Bukti transaksi lama tidak dapat dihapus.');
            }
        }

        return $transaction;
    }

    public function hapus(Transaction $transaction, User $oleh): void
    {
        $this->pastikanBisaDiubah($transaction);

        DB::transaction(function () use ($transaction, $oleh) {
            $transaction->update(['updated_by' => $oleh->id]);
            $transaction->delete();
        });
    }

    private function pastikanBisaDiubah(Transaction $transaction): void
    {
        if ($transaction->duePayment()->exists()) {
            throw ValidationException::withMessages([
                'transaksi' => ['Transaksi ini berasal dari pembayaran iuran. Ubah atau tolak pembayarannya melalui menu iuran.'],
            ]);
        }
    }

    private function simpanBukti(UploadedFile $bukti): string
    {
        $path = $bukti->store('bukti-transaksi', 'local');

        if ($path === false) {
            throw new RuntimeException('Bukti transaksi tidak dapat disimpan.');
        }

        return $path;
    }

    private function jumlahPerJenis($query): array
    {
        $hasil = $query->selectRaw('type, SUM(amount) as total')
            ->groupBy('type')
            ->pluck('total', 'type');

        return [
            'income' => (int) ($hasil[Transaction::INCOME] ?? 0),
            'expense' => (int) ($hasil[Transaction::EXPENSE] ?? 0),
        ];
    }

    private function seriBulanan(?string $dari, ?string $sampai): array
    {
        return Transaction::query()
            ->periode($dari, $sampai)
            ->selectRaw('transaction_date, type, SUM(amount) as total')
            ->groupBy('transaction_date', 'type')
            ->get()
            ->groupBy(fn ($baris) => $baris->transaction_date->format('Y-m'))
            ->map(fn ($grup, $bulan) => [
                'bulan' => $bulan,
                'pemasukan' => (int) $grup->where('type', Transaction::INCOME)->sum('total'),
                'pengeluaran' => (int) $grup->where('type', Transaction::EXPENSE)->sum('total'),
            ])
            ->sortKeys()
            ->values()
            ->all();
    }

    private function perKategori(?string $dari, ?string $sampai): array
    {
        return Transaction::query()
            ->periode($dari, $sampai)
            ->join('transaction_categories as c', 'c.id', '=', 'transactions.category_id')
            ->selectRaw('c.id as kategori_id, c.name as kategori, transactions.type as jenis, SUM(transactions.amount) as total')
            ->groupBy('c.id', 'c.name', 'transactions.type')
            ->orderBy('c.name')
            ->get()
            ->map(fn ($baris) => [
                'kategori_id' => (int) $baris->kategori_id,
                'kategori' => $baris->kategori,
                'jenis' => $baris->jenis,
                'total' => (int) $baris->total,
            ])
            ->all();
    }
}
