# Dokumentasi Serah Terima — Sistem Informasi RT 007 RW 002

Disusun untuk issue [#24](https://github.com/LuqSal21/sistem-informasi-rt/issues/24). Dokumen ini melengkapi `README.md` (setup teknis) dan `AGENTS.md` (aturan kerja tim) dengan peta fitur, contoh telusur kode, ERD, dan rujukan bukti pengerjaan aktual — supaya reviewer atau pengurus RT bisa memahami dan menelusuri proyek tanpa perlu bertanya ke tim.

## 1. Ringkasan proyek

Aplikasi manajemen RT berbasis Laravel 13 (API) + SPA JavaScript vanilla (hash-routing, tanpa framework frontend). Empat peran pengurus (Ketua RT, Sekretaris, Bendahara, Petugas) dan warga, dengan matriks izin granular di `config/rt.php`.

**Live demo:** https://sprsby07.up.railway.app (lihat [#23](https://github.com/LuqSal21/sistem-informasi-rt/issues/23) untuk hasil verifikasi akses).

## 2. Peta fitur → file

| Fitur | Controller (API) | Service/Model inti | Halaman frontend |
|---|---|---|---|
| Auth & hak akses | `Api/V1/AuthController.php` | `User.php`, `config/rt.php` (matriks izin), middleware `izin` | `public/js/app.js` (login/guard) |
| Dashboard | `Api/V1/Admin/DashboardController.php` | — | `pages/admin/dashboard.js` |
| Kelola Pengguna & Properti | `Admin/PenggunaController.php`, `Admin/PropertiController.php` | `User.php`, `Property.php` | `pages/admin/pengguna.js`, `pages/admin/properti.js` |
| Keuangan (transaksi, kategori, saldo awal) | `Admin/TransaksiController.php`, `Admin/KategoriTransaksiController.php`, `Admin/SaldoAwalController.php` | `KeuanganService.php`, `Transaction.php`, `TransactionCategory.php` | `pages/admin/keuangan/*.js`, `pages/warga/keuangan.js`, `pages/publik/laporan-keuangan.js` |
| Iuran (aturan tarif, tagihan, pembayaran) | `Admin/IuranAturanController.php`, `Admin/IuranTagihanController.php`, `Admin/IuranPembayaranController.php`, `Warga/IuranController.php` | `IuranService.php`, `DueRule.php`, `Due.php`, `DuePayment.php`, `Property::tarifIuran()` | `pages/admin/iuran/*.js`, `pages/warga/iuran.js` |
| Pengaduan | `Admin/PengaduanController.php`, `Warga/PengaduanController.php` | `Complaint.php` | `pages/admin/pengaduan.js`, `pages/warga/pengaduan.js` |
| Konten (berita, pengumuman, agenda, profil, pengurus, fasilitas) | `Admin/BeritaController.php`, `Admin/PengumumanController.php`, `Admin/AgendaController.php`, `Admin/PengaturanController.php`, `Admin/PengurusController.php`, `Admin/FasilitasController.php` | `ProfilService.php`, `PostAdminController.php` (basis berita/pengumuman), `FotoCrudController.php` (basis pengurus/fasilitas) | `pages/admin/{berita,pengumuman,agenda,profil-rt,pengurus,fasilitas}.js` |
| Halaman publik (tanpa login) | `Publik/BerandaController.php`, `Publik/BeritaController.php`, `Publik/FasilitasController.php`, `Publik/KeuanganController.php`, `Publik/PengumumanController.php`, `Publik/ProfilController.php` | — | `pages/publik/*.js` |
| Audit log | `Admin/AuditController.php` | `AuditLog.php` (dicatat dari dalam service lain) | `pages/admin/audit.js` |

## 3. Contoh telusur: Halaman → Endpoint → Controller → Database

Studi kasus **"warga melihat tagihan iuran miliknya"** (dipakai untuk fix tarif kos, PR [#68](https://github.com/LuqSal21/sistem-informasi-rt/pull/68)):

1. **Halaman**: [`public/js/pages/warga/iuran.js`](../public/js/pages/warga/iuran.js) — dipanggil saat warga membuka menu "Iuran Saya", memanggil `Api.get('/warga/iuran')`.
2. **Route**: `routes/api.php` → grup `Route::prefix('warga')` → `Route::get('iuran', [IuranController::class, 'index'])`.
3. **Controller**: [`app/Http/Controllers/Api/V1/Warga/IuranController.php`](../app/Http/Controllers/Api/V1/Warga/IuranController.php) — mengambil `property_id` milik user yang login, lalu memanggil `Due::where('property_id', ...)`.
4. **Service terkait**: [`app/Services/IuranService.php`](../app/Services/IuranService.php) method `buatTagihan()` — ini yang dipanggil Bendahara saat menerbitkan tagihan; memanggil `Property::tarifIuran()` untuk menghitung nominal sesuai status kavling (dihuni/kosong/kos per 10 kamar, dibulatkan ke atas — lihat PR #68).
5. **Model/Database**: tabel `dues` (kolom `property_id`, `period`, `amount`, `status` turunan dari `due_date`), relasi ke `properties` dan `due_rules`.
6. **Hasil ke frontend**: JSON berisi daftar tagihan dengan status `lunas` / `belum_bayar` / `menunggak`, dirender sebagai tabel dengan tombol "Bayar transfer" yang membuka info rekening dari `config('rt.keuangan')`.

Pola serupa (halaman → route → controller → service/model → database) berlaku untuk semua fitur lain di tabel §2.

## 4. ERD ringkas (berdasarkan migration aktual)

Tabel inti dan relasinya (lihat `database/migrations/` untuk definisi kolom lengkap):

```
users (role, property_id→properties, extra_permissions)
properties (code, status, room_count)
  └─ property_due_histories (property_id, effective_period, status, room_count)
  └─ dues (property_id, due_rule_id→due_rules, period, amount, due_date)
        └─ due_payments (due_id→dues, method, reference, verified_at)
due_rules (amount, vacant_amount, amount_per_10_rooms)
complaints (user_id→users, category, status)
news / announcements (author_id→users, status, cover_path)
agenda (title, starts_at)
facilities / board_members (name, photo_path, photo_position, sort_order)
transaction_categories (type: income/expense)
  └─ transactions (category_id→transaction_categories, type, amount, occurred_on)
settings (key-value: profil, kontak, demografi, bank, dll — lihat ProfilService & config/rt.php)
audit_logs (actor_id→users, action, subject_type, subject_id)
```

Catatan desain penting:
- `dues` unik per `(property_id, period)` — **bukan** per user, karena satu kavling bisa punya lebih dari satu akun warga tertaut (PR [#53](https://github.com/LuqSal21/sistem-informasi-rt/pull/53), migrasi `scope_dues_to_property_period`).
- `property_due_histories` menyimpan riwayat status/kamar per periode, supaya tarif dihitung sesuai kondisi kavling pada bulan tagihan diterbitkan, bukan kondisi terbaru.
- Tabel `residents` (data warga personal/NIK) **sengaja tidak pernah dibuat** — lihat §6.

## 5. Modul per peran (matriks izin)

Sumber kebenaran: [`config/rt.php`](../config/rt.php). Ringkasan:

| Peran | Bisa |
|---|---|
| **Ketua RT** | Kelola konten (berita/pengumuman/agenda/profil/pengurus/fasilitas), kelola pengguna & properti, lihat keuangan (read-only), kelola pengaduan, lihat audit log |
| **Sekretaris** | Sama seperti Ketua RT untuk konten, tidak mengelola pengguna/keuangan |
| **Bendahara** | Kelola penuh keuangan (transaksi, kategori, saldo awal) dan iuran (aturan tarif, tagihan, verifikasi pembayaran) |
| **Petugas** | Akses granular sesuai `extra_permissions` yang diberikan Ketua RT per akun (default: tidak ada izin sampai diberi) |
| **Warga** | Lihat tagihan & bayar iuran milik kavlingnya, lihat riwayat keuangan RT, ajukan pengaduan, lihat berita/pengumuman/agenda |

Pemisahan keuangan dari Ketua RT ke Bendahara disengaja (pemisahan tugas) — dibahas dan dikonfirmasi PIC saat sesi ini, tidak diubah.

## 6. Keputusan & batasan yang tersisa

| Keputusan | Status | Rujukan |
|---|---|---|
| Modul Data Warga (NIK/data personal) | **Ditolak permanen** — risiko kebocoran data pribadi | Issue [#21](https://github.com/LuqSal21/sistem-informasi-rt/issues/21) |
| Modul Properti (kavling) | Aktif, dipakai sebagai basis penagihan iuran | Issue [#50](https://github.com/LuqSal21/sistem-informasi-rt/issues/50) |
| Pembayaran cicilan/parsial iuran | **Tidak diperbolehkan** — tagihan harus lunas sekaligus per periode | PR [#47](https://github.com/LuqSal21/sistem-informasi-rt/pull/47)–[#49](https://github.com/LuqSal21/sistem-informasi-rt/pull/49) |
| Tarif kos dihitung per 10 kamar, dibulatkan ke atas | Aktif | PR [#68](https://github.com/LuqSal21/sistem-informasi-rt/pull/68) |
| Rekap transaksi kas historis | Dibatasi sampai Juli 2024 (data terakhir yang balance) | Hasil diskusi PIC, dicatat di `docs/validasi-dasar-iuran-issue-10.md` |
| Verifikasi pembayaran iuran | Dua tahap: warga lapor → Bendahara verifikasi (bukan otomatis lunas) | `IuranService::catatPembayaran()` / `verifikasi()` |

**Batasan yang masih terbuka** (di luar cakupan proyek ini, bisa jadi pekerjaan lanjutan):
- Foto profil untuk Sekretaris dan Petugas Keamanan belum tersedia (nama asli Sekretaris juga belum diketahui tim).
- Tidak ada akun cadangan/wakil Bendahara — bila berhalangan, tidak ada pengurus lain yang bisa menerbitkan tagihan/verifikasi pembayaran (lihat diskusi pemisahan tugas di §5).
- Smoke test frontend otomatis (dengan mock, tanpa API asli) belum dibangun — disepakati terpisah dari uji penerimaan manual issue #22.

## 7. Bukti pengujian

Uji penerimaan lengkap (5 skenario: lintas peran, isolasi data antar warga, responsif 360px, data kosong, respons kesalahan) ada di [`docs/matriks-penerimaan-issue-22.md`](matriks-penerimaan-issue-22.md), hasil issue [#22](https://github.com/LuqSal21/sistem-informasi-rt/issues/22).

Verifikasi akses HTTPS & kesiapan hosting ada di issue [#23](https://github.com/LuqSal21/sistem-informasi-rt/issues/23) (komentar penutup berisi tabel hasil cek aktual terhadap URL production).

Test otomatis backend: `php artisan test` — 58 test, 621 assertion, seluruhnya lulus pada commit yang di-merge ke `main` per sesi ini.

## 8. Riwayat PR per fitur (ringkas)

Kerangka awal: PR [#25](https://github.com/LuqSal21/sistem-informasi-rt/pull/25)–[#33](https://github.com/LuqSal21/sistem-informasi-rt/pull/33) (skema, auth, navigasi).
Keuangan: PR [#29](https://github.com/LuqSal21/sistem-informasi-rt/pull/29), [#31](https://github.com/LuqSal21/sistem-informasi-rt/pull/31), [#35](https://github.com/LuqSal21/sistem-informasi-rt/pull/35).
Konten (berita/pengumuman/agenda/profil/fasilitas/pengurus): PR [#27](https://github.com/LuqSal21/sistem-informasi-rt/pull/27), [#28](https://github.com/LuqSal21/sistem-informasi-rt/pull/28), [#36](https://github.com/LuqSal21/sistem-informasi-rt/pull/36), [#40](https://github.com/LuqSal21/sistem-informasi-rt/pull/40), [#42](https://github.com/LuqSal21/sistem-informasi-rt/pull/42).
Halaman publik & warga: PR [#39](https://github.com/LuqSal21/sistem-informasi-rt/pull/39), [#43](https://github.com/LuqSal21/sistem-informasi-rt/pull/43), [#44](https://github.com/LuqSal21/sistem-informasi-rt/pull/44), [#45](https://github.com/LuqSal21/sistem-informasi-rt/pull/45).
Pengaduan: PR [#41](https://github.com/LuqSal21/sistem-informasi-rt/pull/41), [#46](https://github.com/LuqSal21/sistem-informasi-rt/pull/46).
Iuran: PR [#48](https://github.com/LuqSal21/sistem-informasi-rt/pull/48), [#49](https://github.com/LuqSal21/sistem-informasi-rt/pull/49), [#51](https://github.com/LuqSal21/sistem-informasi-rt/pull/51)–[#56](https://github.com/LuqSal21/sistem-informasi-rt/pull/56), [#64](https://github.com/LuqSal21/sistem-informasi-rt/pull/64), [#68](https://github.com/LuqSal21/sistem-informasi-rt/pull/68).
Properti: PR [#53](https://github.com/LuqSal21/sistem-informasi-rt/pull/53), [#54](https://github.com/LuqSal21/sistem-informasi-rt/pull/54), [#57](https://github.com/LuqSal21/sistem-informasi-rt/pull/57), [#61](https://github.com/LuqSal21/sistem-informasi-rt/pull/61)–[#63](https://github.com/LuqSal21/sistem-informasi-rt/pull/63).
Dokumentasi & QA: PR [#32](https://github.com/LuqSal21/sistem-informasi-rt/pull/32), [#34](https://github.com/LuqSal21/sistem-informasi-rt/pull/34), [#58](https://github.com/LuqSal21/sistem-informasi-rt/pull/58)–[#60](https://github.com/LuqSal21/sistem-informasi-rt/pull/60), [#65](https://github.com/LuqSal21/sistem-informasi-rt/pull/65)–[#67](https://github.com/LuqSal21/sistem-informasi-rt/pull/67).

Daftar lengkap dengan judul: `gh pr list --repo LuqSal21/sistem-informasi-rt --state merged`.

## 9. Cara memverifikasi dari checkout bersih

```powershell
git clone https://github.com/LuqSal21/sistem-informasi-rt.git
cd sistem-informasi-rt
composer install
cp .env.example .env
php artisan key:generate
# isi DB_* di .env, lalu:
php artisan migrate
php artisan rt:buat-admin --nama="Ketua" --email="ketua@contoh.com" --peran=ketua_rt
php artisan serve
php artisan test
```

Lihat `README.md` untuk detail environment variable (`RT_MODUL_PROPERTI`, `RT_BANK_*`, `RT_WHATSAPP_BENDAHARA`, dll).
