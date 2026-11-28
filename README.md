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

   `/` menampilkan status aplikasi dan `/up` adalah health check Laravel. Route API belum didaftarkan sampai handler tersedia.

## Pengujian

Tes otomatis menggunakan SQLite sementara dan tidak mengubah database MySQL lokal:

```sh
php artisan test
```

Tes ini menjalankan migrasi dan memeriksa tabel inti serta relasi user ke properti. Untuk verifikasi setup MySQL, gunakan database kosong dan pastikan `php artisan migrate` selesai serta semua migrasi berstatus `Ran`.

## Berkas lokal dan arsip

Jangan commit `.env`, `vendor/`, `node_modules/`, `frontend-tests/smoke/node_modules/`, `public/hot`, atau cache hasil uji. Untuk membuat ZIP tanpa riwayat Git, gunakan `git archive` pada commit yang ingin dibagikan:

```sh
git archive --format=zip --output=sistem-informasi-rt.zip HEAD
```
