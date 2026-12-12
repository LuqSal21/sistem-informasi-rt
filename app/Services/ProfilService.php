<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Support\Facades\Storage;

class ProfilService
{
    public const PESAN_DEMOGRAFI_KOSONG = 'Data demografi belum tersedia sampai pengurus mengisi dan menyetujui publikasinya.';

    /** Kunci pengaturan yang dikelola lewat PUT /admin/pengaturan (payload bersarang). */
    public const ATURAN = [
        'profil' => 'sometimes|array',
        'profil.sambutan_ketua' => 'nullable|string|max:5000',
        'profil.deskripsi' => 'nullable|string|max:10000',
        'profil.visi' => 'nullable|string|max:1000',
        'profil.misi' => 'nullable|array|max:10',
        'profil.misi.*' => 'array:judul,teks',
        'profil.misi.*.judul' => 'required|string|max:150',
        'profil.misi.*.teks' => 'required|string|max:1000',
        'profil.hero_judul' => 'nullable|string|max:150',
        'profil.hero_teks' => 'nullable|string|max:500',
        'profil.hero_posisi' => ['nullable', 'string', 'regex:/^\d{1,3}% \d{1,3}%$/'],
        'profil.hero2_judul' => 'nullable|string|max:150',
        'profil.hero2_teks' => 'nullable|string|max:500',
        'profil.hero2_posisi' => ['nullable', 'string', 'regex:/^\d{1,3}% \d{1,3}%$/'],
        'profil.hero3_judul' => 'nullable|string|max:150',
        'profil.hero3_teks' => 'nullable|string|max:500',
        'profil.hero3_posisi' => ['nullable', 'string', 'regex:/^\d{1,3}% \d{1,3}%$/'],
        'kontak' => 'sometimes|array',
        'kontak.alamat' => 'nullable|string|max:500',
        'kontak.telepon' => 'nullable|string|max:30',
        'kontak.email' => 'nullable|email|max:150',
        'kontak.maps_url' => 'nullable|url:http,https|max:500',
        'demografi' => 'sometimes|array',
        'demografi.dipublikasikan' => 'boolean',
        'demografi.jumlah_kk' => 'nullable|integer|min:0',
        'demografi.kategori' => 'nullable|array',
        'demografi.kategori.*' => 'array:label,jumlah',
        'demografi.kategori.*.label' => 'required|string|max:100',
        'demografi.kategori.*.jumlah' => 'required|integer|min:0',
    ];

    public const KUNCI = [
        'profil.sambutan_ketua', 'profil.deskripsi', 'profil.visi', 'profil.misi',
        'profil.hero_judul', 'profil.hero_teks', 'profil.hero_posisi',
        'profil.hero2_judul', 'profil.hero2_teks', 'profil.hero2_posisi',
        'profil.hero3_judul', 'profil.hero3_teks', 'profil.hero3_posisi',
        'kontak.alamat', 'kontak.telepon', 'kontak.email', 'kontak.maps_url',
        'demografi.dipublikasikan', 'demografi.jumlah_kk', 'demografi.kategori',
    ];

    public function publik(): array
    {
        $s = Setting::ambilBanyak([...self::KUNCI, 'profil.logo_path', 'profil.hero_path', 'profil.hero2_path', 'profil.hero3_path']);

        return [
            'hero' => [
                'judul' => $s['profil.hero_judul'],
                'teks' => $s['profil.hero_teks'],
                'gambar_url' => $this->url($s['profil.hero_path']),
                'posisi' => $s['profil.hero_posisi'],
            ],
            'hero2' => [
                'judul' => $s['profil.hero2_judul'],
                'teks' => $s['profil.hero2_teks'],
                'gambar_url' => $this->url($s['profil.hero2_path']),
                'posisi' => $s['profil.hero2_posisi'],
            ],
            'hero3' => [
                'judul' => $s['profil.hero3_judul'],
                'teks' => $s['profil.hero3_teks'],
                'gambar_url' => $this->url($s['profil.hero3_path']),
                'posisi' => $s['profil.hero3_posisi'],
            ],
            'logo_url' => $this->url($s['profil.logo_path']),
            'sambutan_ketua' => $s['profil.sambutan_ketua'],
            'deskripsi' => $s['profil.deskripsi'],
            'visi' => $s['profil.visi'],
            'misi' => $s['profil.misi'] ?? [],
            'kontak' => [
                'alamat' => $s['kontak.alamat'],
                'telepon' => $s['kontak.telepon'],
                'email' => $s['kontak.email'],
                'maps_url' => $s['kontak.maps_url'],
            ],
            'demografi' => $this->demografi($s),
        ];
    }

    /** Admin: nilai mentah, termasuk yang belum dipublikasikan. */
    public function semua(): array
    {
        $s = Setting::ambilBanyak([...self::KUNCI, 'profil.logo_path', 'profil.hero_path', 'profil.hero2_path', 'profil.hero3_path']);
        $hasil = [];

        foreach (self::KUNCI as $kunci) {
            data_set($hasil, $kunci, $s[$kunci]);
        }

        $hasil['profil']['logo_url'] = $this->url($s['profil.logo_path']);
        $hasil['profil']['hero_url'] = $this->url($s['profil.hero_path']);
        $hasil['profil']['hero2_url'] = $this->url($s['profil.hero2_path']);
        $hasil['profil']['hero3_url'] = $this->url($s['profil.hero3_path']);

        return $hasil;
    }

    private function demografi(array $s): array
    {
        $kategori = $s['demografi.kategori'] ?? [];
        $ada = $s['demografi.jumlah_kk'] !== null || count($kategori) > 0;

        if (! ($s['demografi.dipublikasikan'] ?? false) || ! $ada) {
            return ['tersedia' => false, 'pesan' => self::PESAN_DEMOGRAFI_KOSONG];
        }

        return [
            'tersedia' => true,
            'jumlah_kk' => $s['demografi.jumlah_kk'],
            'kategori' => $kategori,
        ];
    }

    private function url(?string $path): ?string
    {
        return $path ? Storage::disk('public')->url($path) : null;
    }
}
