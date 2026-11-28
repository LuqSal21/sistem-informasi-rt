# Catatan penggunaan AI terkait kode Web RT 007

Tambahkan entri ketika AI membantu menulis, menyesuaikan, menjelaskan, meninjau, menguji, atau memperbaiki kode proyek. Ringkas inti permintaan dalam satu kalimat dengan kata-kata sendiri. Pertanyaan umum di luar kode dilewati.

## Format entri

```markdown
### Tanggal · Nama anggota · Issue GitHub · Alat AI
- Inti permintaan — [ringkasan singkat]
- Kode terkait — [path file atau nama fungsi]
- Bantuan AI dan pemakaian — [hasil aktual dan bagaimana hasilnya digunakan]
- Verifikasi — [hasil uji atau review yang benar-benar dilakukan, bila ada]
```

## Riwayat

### 2026-11-28 · Luqman · #1 · Copilot SDK in VS Code
- Inti permintaan — Menyiapkan proyek Laravel agar checkout bersih dapat menjalankan migrasi awal pada MySQL kosong.
- Kode terkait — Kerangka Laravel, konfigurasi Composer dan MySQL, model `User`/`Property`, migrasi skema inti, dan tes `CoreSchemaTest`.
- Bantuan AI dan pemakaian — Mengadaptasi kerangka dan lockfile dari `Web-RT`, menambahkan skema dasar serta relasi user ke properti, dan mendokumentasikan setup; diterapkan pada branch issue #1.
- Verifikasi — `composer install`, `composer test` (1 tes, 7 assertion), `php artisan route:list`, Pint, serta `migrate` dan `migrate:status` pada MySQL 8.4.3 terisolasi semuanya berhasil.

### 2026-11-28 · Luqman · #2 · Codex
- Inti permintaan — Memetakan kode autentikasi, pengelolaan akun, dan audit dari Web-RT serta menyiapkan skenario uji hak akses.
- Kode terkait — `AuthController`, `PenggunaController`, `AuditController`, `User`, `UserResource`, `Auditable`, `AuditLog`, middleware, `config/rt.php`, dan `routes/api.php`.
- Bantuan AI dan pemakaian — Meninjau referensi untuk memilih bagian yang sesuai dengan skema inti serta merinci uji izin dan siklus token. Tahap persiapan sebelum implementasi.
- Verifikasi — Tes skema inti lulus dengan 1 tes dan 7 assertion. Daftar route menunjukkan belum ada endpoint API pada checkout lokal.

### 2026-11-28 · Luqman · #2 · Codex
- Inti permintaan — Mengimplementasikan login, hak akses per peran, pengelolaan akun, dan audit untuk Issue #2.
- Kode terkait — `routes/api.php`, `bootstrap/app.php`, controller autentikasi, akun dan audit, middleware, `User`, `Auditable`, `AuditLog`, `config/rt.php`, dan `AuthAccessTest`.
- Bantuan AI dan pemakaian — Mengadaptasi autentikasi Sanctum, matriks izin, pencabutan token, dan pencatatan audit dari Web-RT pada branch `feat/2-login-hak-akses`. Menambahkan panduan akun pengurus pertama dan matriks izin sementara di README.
- Verifikasi — `php artisan test` lulus dengan 8 tes dan 74 assertion di SQLite. Tes mencakup 401, 403, throttle 429, pencabutan token, dan audit tanpa kata sandi. Pint lulus dan `route:list --path=api` menampilkan 11 route.
