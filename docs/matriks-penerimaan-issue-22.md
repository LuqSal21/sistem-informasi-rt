# Matriks Penerimaan — Issue #22 (Uji penerimaan dengan API Laravel dan MySQL)

**PIC**: Abdul Ghofur Luqman Salim
**Tanggal pengujian**: 2026-12-11
**Lingkungan**: Server lokal (`php artisan serve` via Laragon), database MySQL asli (`rt007`, bukan SQLite in-memory yang dipakai PHPUnit), API dipanggil langsung lewat `curl` + login sungguhan (bukan `mock.js`). Diuji di branch `main` commit `b76467f`.

## 1. Audit rute frontend ↔ halaman terdaftar

Setiap `page:` di `ROUTES` (`public/js/app.js`) diperiksa punya `Pages[...]` yang benar-benar terdaftar (langsung, atau lewat factory `crudPage`/`postCfg`).

| Hasil yang diharapkan | Hasil aktual |
|---|---|
| Semua rute yang aktif (modul tidak sengaja dimatikan) punya halaman yang merender. | **2 gap ditemukan dan diperbaiki**: `a-properti` (menu "Data Rumah/Kavling") tidak terdaftar sama sekali — PR #54 (issue #50) hanya membangun backend, halaman admin-nya belum pernah dibuat. Diperbaiki di PR #57 (`public/js/pages/admin/properti.js` + modul `RT_MODUL_PROPERTI=true` di `.env.example`). `a-warga` memang sengaja tidak terdaftar karena modul data warga ditolak permanen (issue #21). |

## 2. Feature test backend (`php artisan test`)

| Hasil yang diharapkan | Hasil aktual |
|---|---|
| Seluruh test lulus di MySQL maupun SQLite. | **1 bug ditemukan dan diperbaiki**: migrasi `scope_dues_to_property_period` gagal di MySQL asli (`SQLSTATE[HY000]: 1553`, index FK) — lolos di SQLite sehingga tidak pernah ketahuan oleh `php artisan test` sebelum PR #55. Setelah fix: `php artisan migrate:fresh` sukses penuh di MySQL lokal, dan `php artisan test` lulus 58 tes / 613 assertion di SQLite. |

## 3. Lima skenario inti (API asli, bukan mock)

Akun uji dibuat lewat `php artisan tinker` di database lokal (`qa-warga1`, `qa-warga2`, `qa-ketua`, `qa-sekretaris`, `qa-bendahara`, `qa-petugas`, semua `@example.test`), dihapus kembali setelah pengujian selesai.

### 3.1 Akun lintas peran

| Peran | Diharapkan | Aktual |
|---|---|---|
| ketua_rt | 403 di `/admin/iuran/aturan` dan `/admin/properti`; 200 di `/admin/pengumuman` | Sesuai — 403 / 403 / 200 |
| sekretaris | 403 di `/admin/iuran/aturan` dan `/admin/properti`; 200 di `/admin/pengumuman` | Sesuai — 403 / 403 / 200 |
| bendahara | 200 di `/admin/iuran/aturan` dan `/admin/properti`; 403 di `/admin/pengumuman` | Sesuai — 200 / 200 / 403 |
| petugas (tanpa `extra_permissions`) | Login ditolak karena tidak punya izin apa pun | Sesuai — login gagal dengan pesan "Akun pengurus Anda belum diberi izin pengelolaan. Hubungi Ketua RT." |
| petugas (diberi `extra_permissions: ["iuran.kelola"]`) | Login berhasil; akses `iuran.kelola` 200, `properti.kelola` tetap 403 | Sesuai — 200 / 403. Membuktikan mekanisme penugasan izin per-akun (`users.extra_permissions`) bekerja sesuai desain di `config/rt.php`. |

### 3.2 Percobaan baca data warga lain

| Kasus | Diharapkan | Aktual |
|---|---|---|
| warga2 baca `GET /warga/pengaduan/1` (milik warga1) | 404 (bukan 403, supaya tidak bocor info keberadaan data) | Sesuai — 404 |
| warga2 baca `GET /warga/iuran` (tagihan miliknya sendiri, properti berbeda dari warga1) | Daftar kosong, tidak berisi tagihan properti lain | Sesuai — `{"data":[],"pesan":"Data iuran belum tersedia."}` |
| warga2 lapor bayar `POST /warga/iuran/1/pembayaran` (tagihan milik properti warga1) | 404 | Sesuai — 404 |
| warga1 baca pengaduan miliknya sendiri | 200 | Sesuai — 200 |

### 3.3 Tampilan 360px (mobile) vs desktop

| Halaman | Diharapkan | Aktual |
|---|---|---|
| Beranda publik | Nav jadi hamburger, konten tidak overflow | Sesuai |
| Modal login | Form tetap terbaca penuh, tidak terpotong | Sesuai |
| Dashboard admin (Transaksi Kas, termasuk form filter 2 kolom) | Sidebar collapse, form filter tersusun vertikal | Sesuai, diverifikasi dengan screenshot pada 360×740 |

### 3.4 Data kosong

| Halaman | Diharapkan | Aktual |
|---|---|---|
| Admin → Data Rumah/Kavling (sebelum ada data) | Pesan "Belum ada data rumah/kavling." | Sesuai |
| Admin → Transaksi Kas (sebelum ada transaksi) | Pesan "Belum ada data transaksi yang tersedia." | Sesuai |
| Publik → Beranda (sebelum ada berita) | Pesan "Belum ada berita atau pengumuman." | Sesuai |
| Warga → Iuran (properti tanpa tagihan) | Pesan "Data iuran belum tersedia." | Sesuai |

### 3.5 Respons kesalahan

| Kasus | Diharapkan | Aktual |
|---|---|---|
| Login dengan password salah | 422, pesan Indonesia | Sesuai — 422, "Email/nomor telepon atau kata sandi salah." |
| Akses rute API yang tidak ada | 404 | Sesuai |
| Validasi gagal — kode properti duplikat | 422, pesan jelas | **Sesuai secara status**, tapi pesan masih **bahasa Inggris** ("The kode has already been taken.") — lihat temuan terbuka. |
| Token kedaluwarsa/tidak valid saat sedang membuka halaman admin | Auto-logout, redirect ke beranda publik dengan toast "Sesi berakhir" | Sesuai, diverifikasi langsung di browser |

## 4. Temuan terbuka

| # | Temuan | Dampak | Status |
|---|---|---|---|
| 1 | Pesan validasi bawaan Laravel (`required`, `unique`, `max`, dll.) masih berbahasa Inggris di seluruh endpoint, karena proyek belum punya file terjemahan `lang/id/` meski `APP_LOCALE=id` sudah diset. Pesan kustom yang ditulis manual di setiap controller sudah berbahasa Indonesia. | Konsistensi bahasa UI — bisa membingungkan warga/pengurus yang menerima pesan error teknis dalam bahasa Inggris. | **Belum diperbaiki** — cakupannya lintas seluruh aplikasi (setiap `validate()` yang tidak mendefinisikan pesan kustom), perlu keputusan apakah mau publish `lang/id/validation.php` secara menyeluruh atau cukup pada endpoint yang sering dipakai warga. |

## 5. Bug ditemukan & diperbaiki selama proses pengujian ini (issue #22)

Selain dua bug di atas (§1 dan §2), proses audit untuk issue #22 ini juga menemukan dan memperbaiki:

- Beranda publik kosong saat URL dibuka langsung (race condition pemuatan skrip) — PR #56.
- Kedua bug di atas tercatat lebih detail di `AI-LOG.md` pada tanggal yang sama.
