# Sistem Informasi RT 007

Kerangka aplikasi Laravel untuk Sistem Informasi RT. Skema awal menyediakan akun, token Sanctum, pengaturan, audit log, dan properti. Migrasi modul dan route API ditambahkan bersama handler masing-masing.

## Persyaratan

- PHP 8.3 atau lebih baru dengan ekstensi PDO MySQL
- Composer 2
- MySQL 8 atau MariaDB yang kompatibel
- Node.js hanya jika menjalankan build asset Vite

## Menyiapkan proyek

1. Pasang dependensi sesuai lockfile:

   ```sh
   composer install
   ```

2. Salin `.env.example` menjadi `.env`, lalu sesuaikan kredensial database lokal. Contoh pada `.env.example` tidak berisi kata sandi.

   ```powershell
   Copy-Item .env.example .env
   ```

3. Buat database MySQL kosong, tanpa mengimpor dump database mitra:

   ```sql
   CREATE DATABASE rt007 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

4. Buat kunci aplikasi dan jalankan migrasi:

   ```sh
   php artisan key:generate
   php artisan migrate
   php artisan migrate:status
   ```

5. Periksa route yang tersedia, lalu jalankan aplikasi:

   ```sh
   php artisan route:list
   php artisan serve
   ```

   `/` menampilkan status aplikasi dan `/up` adalah health check Laravel. Gunakan `php artisan route:list --path=api -v` untuk melihat endpoint API dan middleware-nya.

## Login dan hak akses

Buat Ketua RT pertama setelah migrasi dengan `php artisan rt:buat-admin`. Perintah meminta nama, email, dan kata sandi. Ketua RT dapat membuat akun uji terpisah melalui `POST /api/v1/admin/pengguna` dengan isian `nama`, `email`, `peran`, dan `password`.

Kirim `login` (email atau nomor telepon), `password`, dan `tipe` (`warga` atau `pengurus`) ke `POST /api/v1/auth/login`. Login dibatasi enam percobaan per menit. Untuk endpoint privat, kirim token dari respons sebagai `Authorization: Bearer <token>`. Token berlaku 12 jam secara bawaan, dapat diatur lewat `RT_TOKEN_TTL_JAM`. `POST /api/v1/auth/logout` mencabut token yang dipakai. Penonaktifan akun dan reset kata sandi oleh pengurus mencabut semua token akun tersebut.

### Matriks izin sementara

Cocokkan draf ini dengan mitra. Izin efektif pengurus berasal dari `config/rt.php` dan izin tambahan per akun.

| Peran | Izin bawaan |
| --- | --- |
| Tamu | Akses halaman publik. |
| Warga | Akses akun sendiri dan area warga saat modul tersedia. |
| Ketua RT | Kelola berita, pengumuman, agenda, konten, pengaduan dan akun. Lihat keuangan dan audit. |
| Bendahara | Lihat keuangan, catat serta ubah transaksi, atur keuangan, dan kelola iuran, data warga, serta properti. |
| Sekretaris | Kelola berita, pengumuman, agenda, konten, dan pengaduan. |
| Petugas | Izin pengelolaan diberikan per akun. |

Endpoint akun admin memerlukan `pengguna.kelola`, termasuk untuk mengelola peran dan izin tambahan. Endpoint `GET /api/v1/admin/audit` memerlukan `audit.lihat`. Keduanya dibatasi ke pengurus. Route modul didaftarkan ketika handler tersedia.

## Pengujian

Tes otomatis menggunakan SQLite sementara dan tidak mengubah database MySQL lokal:

```sh
php artisan test
```

Tes skema memeriksa tabel inti serta relasi user ke properti. Untuk verifikasi setup MySQL, gunakan database kosong dan pastikan `php artisan migrate` selesai serta semua migrasi berstatus `Ran`.

Jalankan `php artisan test --filter=AuthAccessTest` untuk menguji akses dengan akun uji warga, bendahara, dan ketua RT. Tes memeriksa `401` pada route privat tanpa token atau setelah token dicabut, `403` pada akses tanpa izin, `429` pada percobaan login ketujuh, serta pencatatan audit akun tanpa kata sandi.

## Berkas lokal dan arsip

Jangan commit `.env`, `vendor/`, `node_modules/`, `frontend-tests/smoke/node_modules/`, `public/hot`, atau cache hasil uji. Untuk membuat ZIP tanpa riwayat Git, gunakan `git archive` pada commit yang ingin dibagikan:

```sh
git archive --format=zip --output=sistem-informasi-rt.zip HEAD
```
