<?php

namespace App\Services;

use App\Models\Due;
use App\Models\DueRule;
use App\Models\Property;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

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
                        'alasan' => 'Tarif belum dapat dihitung; periksa riwayat kondisi dan jumlah kamar kos (harus kelipatan 10).',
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
}
