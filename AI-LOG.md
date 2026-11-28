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
