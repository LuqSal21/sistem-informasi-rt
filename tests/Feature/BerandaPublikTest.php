<?php

namespace Tests\Feature;

use App\Models\Announcement;
use App\Models\BoardMember;
use App\Models\News;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BerandaPublikTest extends TestCase
{
    use RefreshDatabase;

    public function test_beranda_kosong_menyediakan_halaman_dan_status_data_kosong(): void
    {
        $this->get('/')->assertOk()->assertHeader('Content-Type', 'text/html; charset=UTF-8');
        $this->getJson('/')->assertOk()->assertJsonPath('message', 'Sistem Informasi RT berjalan.');
        $this->getJson('/api/v1/publik/beranda')->assertOk()
            ->assertJsonCount(0, 'data.berita_terbaru')
            ->assertJsonCount(0, 'data.pengumuman_terbaru')
            ->assertJsonCount(0, 'data.pengurus')
            ->assertJsonPath('data.hero.gambar_url', null)
            ->assertJsonPath('data.keuangan.tersedia', false)
            ->assertJsonMissingPath('data.keuangan.total_pemasukan');
    }

    public function test_beranda_hanya_menampilkan_konten_publik_yang_masih_tayang(): void
    {
        News::create(['title' => 'Draf berita', 'body' => 'Isi draf', 'status' => 'draft']);
        News::create(['title' => 'Berita publik', 'body' => 'Isi berita', 'status' => 'published', 'published_at' => now()->subDay()]);
        Announcement::create(['title' => 'Kedaluwarsa', 'body' => 'Isi pengumuman', 'status' => 'published', 'published_at' => now()->subDays(2), 'expires_at' => now()->subDay()]);
        Announcement::create(['title' => 'Pengumuman aktif', 'body' => 'Isi pengumuman', 'status' => 'published', 'published_at' => now()->subDay()]);
        BoardMember::create(['name' => 'Draf pengurus', 'position' => 'Sekretaris']);
        BoardMember::create(['name' => 'Pengurus publik', 'position' => 'Ketua RT', 'is_published' => true]);

        $this->getJson('/api/v1/publik/beranda')->assertOk()
            ->assertJsonCount(1, 'data.berita_terbaru')
            ->assertJsonPath('data.berita_terbaru.0.title', 'Berita publik')
            ->assertJsonCount(1, 'data.pengumuman_terbaru')
            ->assertJsonPath('data.pengumuman_terbaru.0.title', 'Pengumuman aktif')
            ->assertJsonCount(1, 'data.pengurus')
            ->assertJsonPath('data.pengurus.0.name', 'Pengurus publik');
    }
}
