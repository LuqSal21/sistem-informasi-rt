<?php

namespace App\Services;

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

    public function ringkasan(?string $dari = null, ?string $sampai = null): array
    {
        if (! Transaction::query()->exists()) {
            return ['tersedia' => false, 'pesan' => self::PESAN_KOSONG];
        }

        $jumlah = Transaction::query()
            ->periode($dari, $sampai)
            ->selectRaw('type, SUM(amount) as total')
            ->groupBy('type')
            ->pluck('total', 'type');
        $income = (int) ($jumlah[Transaction::INCOME] ?? 0);
        $expense = (int) ($jumlah[Transaction::EXPENSE] ?? 0);

        return [
            'tersedia' => true,
            'periode' => ['dari' => $dari, 'sampai' => $sampai],
            'total_pemasukan' => $income,
            'total_pengeluaran' => $expense,
            'saldo' => $income - $expense,
        ];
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
}
