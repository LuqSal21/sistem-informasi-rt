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

   `/` membuka beranda publik dan `/up` adalah health check Laravel. Permintaan JSON ke `/` tetap menampilkan status aplikasi. Gunakan `php artisan route:list --path=api -v` untuk melihat endpoint API dan middleware-nya.

## Login dan hak akses

Buat Ketua RT pertama setelah migrasi dengan `php artisan rt:buat-admin`. Perintah meminta nama, email, dan kata sandi. Ketua RT dapat membuat akun uji terpisah melalui `POST /api/v1/admin/pengguna` dengan isian `nama`, `email`, `peran`, dan `password`.

Kirim `login` (email atau nomor telepon), `password`, dan `tipe` (`warga` atau `pengurus`) ke `POST /api/v1/auth/login`. Login dibatasi enam percobaan per menit. Untuk endpoint privat, kirim token dari respons sebagai `Authorization: Bearer <token>`. Token berlaku 12 jam secara bawaan, dapat diatur lewat `RT_TOKEN_TTL_JAM`. `POST /api/v1/auth/logout` mencabut token yang dipakai. Penonaktifan akun dan reset kata sandi oleh pengurus mencabut semua token akun tersebut.

### Matriks izin sementara

Cocokkan draf ini dengan mitra. Izin efektif pengurus berasal dari `config/rt.php` dan izin tambahan per akun.

| Peran | Izin bawaan |
| --- | --- |
| Tamu | Akses halaman publik. |
| Warga | Akses akun sendiri dan area warga saat modul tersedia. |
| Ketua RT | Kelola berita, pengumuman, agenda, konten, pengaduan, akun, dan properti (termasuk menautkan akun warga ke kavling). Lihat keuangan dan audit. |
| Bendahara | Lihat keuangan, catat serta ubah transaksi, atur keuangan, dan kelola iuran, data warga, serta properti. |
| Sekretaris | Kelola berita, pengumuman, agenda, konten, dan pengaduan. |
| Petugas | Izin pengelolaan diberikan per akun. |

Endpoint akun admin memerlukan `pengguna.kelola`, termasuk untuk mengelola peran dan izin tambahan. Endpoint `GET /api/v1/admin/audit` memerlukan `audit.lihat`. Keduanya dibatasi ke pengurus. Route modul didaftarkan ketika handler tersedia.

## Transaksi kas

Endpoint kas admin memerlukan token pengurus. Pencatatan memakai `transaksi.catat`, koreksi/penghapusan memakai `transaksi.ubah`, sedangkan kategori memerlukan `keuangan.atur`. Daftar dan ringkasan tersedia bagi pengurus yang memiliki salah satu izin keuangan terkait.

- `GET /api/v1/publik/keuangan/ringkasan?dari=YYYY-MM-DD&sampai=YYYY-MM-DD` menyediakan agregat publik tanpa rincian transaksi. Total pemasukan/pengeluaran mengikuti rentang inklusif; `saldo` adalah saldo kumulatif sampai `sampai`, dihitung dari tanggal saldo awal yang disepakati. Jika saldo awal belum diatur, `saldo` bernilai `null` dengan catatan.
- Warga terautentikasi dapat memakai `GET /api/v1/warga/keuangan/transaksi` (filter `dari`, `sampai`, `jenis`, `kategori_id`) dan `GET /api/v1/warga/keuangan/kategori` untuk rincian/filter transaksi.
- Pengurus dengan `keuangan.lihat` dapat melihat `GET /api/v1/admin/keuangan/saldo-awal`; pengaturan `PUT` memerlukan `keuangan.atur` dan menerima `jumlah` serta `tanggal`.
- `GET /api/v1/admin/keuangan/kategori` dan `POST /api/v1/admin/keuangan/kategori` untuk melihat atau membuat kategori; kategori dapat diubah/nonaktifkan lewat `PUT`/`DELETE /api/v1/admin/keuangan/kategori/{id}`.
- `POST /api/v1/admin/keuangan/transaksi` mencatat transaksi; `GET /api/v1/admin/keuangan/transaksi` menampilkan daftar dan `GET /api/v1/admin/keuangan/ringkasan` menampilkan total.
- `PUT /api/v1/admin/keuangan/transaksi/{id}` mengoreksi transaksi; `DELETE` pada endpoint yang sama menghapus secara lunak sehingga riwayat audit tetap ada.
- Isian transaksi: `jenis` (`income`/`expense`), `tanggal`, `kategori_id`, `nominal` positif, `deskripsi`, dan `bukti` opsional (JPG, PNG, atau PDF; maksimal 4 MB). Koreksi dapat mengirim `hapus_bukti: true`.
- Bukti disimpan di disk privat. Akses melalui `GET /api/v1/admin/keuangan/transaksi/{id}/bukti` dibatasi ke pengurus dengan `keuangan.lihat`; warga ditolak secara default dan hanya dapat mengaksesnya bila `RT_BUKTI_TERLIHAT_WARGA=true`.

Transaksi yang dibuat oleh alur pembayaran iuran tidak boleh dikoreksi atau dihapus lewat endpoint transaksi; perubahan pembayaran tetap melalui modul iuran.

## Tagihan dan pembayaran iuran

Tagihan warga tersedia melalui `GET /api/v1/warga/iuran`. Warga melaporkan pembayaran transfer pada `POST /api/v1/warga/iuran/{id}/pembayaran` dengan `nominal`, `tanggal_bayar`, `bukti` (wajib, JPG/PNG/PDF maksimal 4 MB), dan `referensi` opsional. Laporan berstatus pending sampai diverifikasi pengurus; hanya pembayaran terverifikasi yang mengurangi sisa tagihan.

Pengurus dengan `iuran.kelola` dapat melihat pembayaran melalui `GET /api/v1/admin/iuran/pembayaran`, mencatat pembayaran tunai atau transfer secara manual melalui `POST /api/v1/admin/iuran/tagihan/{id}/pembayaran`, lalu memverifikasi atau menolak pada `/api/v1/admin/iuran/pembayaran/{id}/verifikasi` dan `/tolak`. Pembayaran tunai yang dicatat manual tetap pending sampai rekonsiliasi. Saat verifikasi, `kategori_id` opsional untuk membuat satu transaksi pemasukan; pengguna perlu izin `transaksi.catat`, kategori pemasukan harus aktif, dan tanggal transaksi mengikuti tanggal pembayaran. Bukti hanya dapat diakses pengurus berizin melalui `/api/v1/admin/iuran/pembayaran/{id}/bukti`.

Keputusan ini adalah cakupan implementasi PIC Issue #12, bukan pengganti konfirmasi kebijakan RT. Lihat [catatan validasi Issue #10](docs/validasi-dasar-iuran-issue-10.md) untuk pertanyaan yang masih terbuka, termasuk pembayaran di muka dan penanganan selisih setoran.

## Pengaturan profil, fasilitas, dan layanan

Gunakan token akun pengurus dengan izin `konten.kelola` untuk endpoint berikut:

| Endpoint | Pengisian |
| --- | --- |
| `GET /api/v1/admin/pengaturan` | Baca pengaturan saat ini, termasuk demografi yang belum dipublikasikan. |
| `PUT /api/v1/admin/pengaturan` | Isi teks profil di `profil`, alamat/telepon/email di `kontak`, dan tautan peta HTTP(S) di `kontak.maps_url`. Kirim hanya kolom yang ingin diubah. |
| `POST /api/v1/admin/pengaturan/media` | Unggah gambar logo atau banner dengan multipart `jenis=logo` atau `jenis=hero` dan berkas di `berkas` (maksimal 3 MB). Jalankan `php artisan storage:link` agar URL media profil dapat dibuka. |
| `/api/v1/admin/fasilitas` | Kelola fasilitas dan layanan. Untuk prosedur layanan, gunakan `type: "procedure"` dan masukkan langkah-langkah di `description`. |
| `/api/v1/admin/pengurus` | Kelola nama dan jabatan pengurus. |

Fasilitas dan anggota pengurus baru tersimpan sebagai draf secara bawaan. Gunakan `is_published: true` untuk menerbitkan dan `false` untuk menariknya. Untuk demografi, isi agregat yang telah disetujui di `demografi.jumlah_kk` dan/atau `demografi.kategori` (pasangan `label` dan `jumlah`), lalu set `demografi.dipublikasikan` ke `true`.

Verifikasi hasil sebagai tamu melalui `GET /api/v1/publik/profil` dan `GET /api/v1/publik/fasilitas?jenis=procedure`. Demografi kosong atau belum disetujui dikembalikan dengan `tersedia: false` dan pesan ketersediaan.

## Pengujian

Tes otomatis menggunakan SQLite sementara dan tidak mengubah database MySQL lokal:

```sh
php artisan test
```

Tes skema memeriksa tabel inti serta relasi user ke properti. Untuk verifikasi setup MySQL, gunakan database kosong dan pastikan `php artisan migrate` selesai serta semua migrasi berstatus `Ran`.

Jalankan `php artisan test --filter=AuthAccessTest` untuk menguji akses dengan akun uji warga, bendahara, dan ketua RT. Tes memeriksa `401` pada route privat tanpa token atau setelah token dicabut, `403` pada akses tanpa izin, `429` pada percobaan login ketujuh, serta pencatatan audit akun tanpa kata sandi.

Jalankan `php artisan test --filter=TransactionManagementTest` untuk menguji pencatatan tanpa bukti, validasi transaksi, izin koreksi, pembaruan ringkasan/audit, relasi pembayaran iuran, dan akses bukti privat.

Jalankan `php artisan test --filter=IuranPaymentTest` untuk menguji laporan warga, penolakan pembayaran sebagian (cicilan tidak diperbolehkan — nominal harus melunasi tagihan secara penuh), rekonsiliasi/verifikasi dan penolakan, pencegahan verifikasi ganda, pencatatan kas opsional, serta privasi bukti pembayaran.

## Berkas lokal dan arsip

Jangan commit `.env`, `vendor/`, `node_modules/`, `frontend-tests/smoke/node_modules/`, `public/hot`, atau cache hasil uji. Untuk membuat ZIP tanpa riwayat Git, gunakan `git archive` pada commit yang ingin dibagikan:

```sh
git archive --format=zip --output=sistem-informasi-rt.zip HEAD
```
