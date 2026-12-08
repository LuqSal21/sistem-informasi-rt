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

### 2026-11-29 · Luqman · #4 · Codex
- Inti permintaan — Memetakan implementasi draft, publikasi, dan akses publik berita serta pengumuman dari Web-RT.
- Kode terkait — Migrasi `news` dan `announcements`, model `News` dan `Announcement`, trait `GeneratesSlug`, controller admin dan publik, `routes/api.php`, serta `config/rt.php`.
- Bantuan AI dan pemakaian — Meninjau alur CRUD dan filter waktu tayang, memetakan kode ke repo tujuan, dan merinci skenario uji draft, publikasi, serta kedaluwarsa. Tahap persiapan sebelum implementasi.
- Verifikasi — Izin `berita.kelola` dan `pengumuman.kelola` dari Issue #2 sudah tersedia. Tes dasar lulus dengan 8 tes dan 74 assertion. Daftar route API belum memuat endpoint berita dan pengumuman.

### 2026-11-29 · Luqman · #4 · Codex
- Inti permintaan — Mengimplementasikan CRUD draft, publikasi, dan akses publik berita serta pengumuman.
- Kode terkait — Migrasi `news` dan `announcements`, model `News` dan `Announcement`, trait `GeneratesSlug`, controller admin dan publik, `routes/api.php`, dan `EditorialPublicationTest`.
- Bantuan AI dan pemakaian — Mengadaptasi kode Web-RT pada branch `feat/4-publikasi-berita-pengumuman`. Menyambungkan izin per modul, menjaga slug ketika judul diedit, dan menyimpan sampul secara privat dengan pratinjau sementara untuk admin.
- Verifikasi — PHPUnit lulus dengan 13 tes dan 157 assertion di SQLite, termasuk izin admin, alur draft hingga publikasi, batas waktu pengumuman, dan akses sampul. Pint lulus dan daftar route memuat 29 endpoint API.

### 2026-11-30 · Safia · #7 · Copilot SDK in VS Code
- Inti permintaan — Mengimplementasikan pencatatan dan koreksi pemasukan/pengeluaran kas dengan bukti privat, izin, audit, dan perlindungan transaksi yang berasal dari pembayaran iuran.
- Kode terkait — Migrasi kategori/transaksi/iuran, model `Transaction`, `TransactionCategory`, `DueRule`, `Due`, dan `DuePayment`, request/resource/controller transaksi, `KeuanganService`, `routes/api.php`, dan `TransactionManagementTest`.
- Bantuan AI dan pemakaian — Mengadaptasi alur relevan dari `Web-RT` ke branch `feat/7-catatan-transaksi-kas`; alur pembuatan/verifikasi tagihan iuran tidak diimplementasikan.
- Verifikasi — PHP 8.3.37: tes fokus lulus (5 tes, 44 assertion), seluruh suite `php artisan test` lulus (18 tes, 201 assertion), dan Pint lulus. `composer test` belum dipakai untuk verifikasi karena script Composer yang ada meneruskan `@no_additional_args` ke `config:clear`, yang ditolak Artisan; perintah Artisan langsung berhasil.
### 2026-11-30 · Luqman · #5 · Codex
- Inti permintaan — Memetakan referensi Web-RT dan skenario pengujian API agenda pengurus dan warga.
- Kode terkait — Migrasi `create_agenda_table`, model `Agenda`, controller agenda `Admin` dan `Warga`, `routes/api.php`, serta `config/rt.php`.
- Bantuan AI dan pemakaian — Meninjau skema, validasi waktu, filter dan urutan daftar, serta pemetaan route dan izin untuk persiapan implementasi.
- Verifikasi — Izin `agenda.kelola` tersedia dan route agenda belum terdaftar pada checkout awal. Pengujian fitur belum dijalankan.

### 2026-11-30 · Luqman · #5 · Codex
- Inti permintaan — Mengimplementasikan CRUD agenda pengurus serta daftar dan detail agenda warga.
- Kode terkait — Migrasi `create_agenda_table`, model `Agenda`, controller agenda `Admin` dan `Warga`, `routes/api.php`, dan `AgendaTest`.
- Bantuan AI dan pemakaian — Mengadaptasi referensi Web-RT pada branch `feat/5-api-agenda-rt`, menyambungkan izin pengurus dan akses warga, serta menormalkan waktu masukan ke zona aplikasi sebelum disimpan.
- Verifikasi — PHPUnit lulus dengan 15 tes dan 201 assertion di SQLite. Tes agenda mencakup waktu lintas zona, urutan dan filter daftar, validasi, izin, serta perubahan dan penghapusan yang terlihat oleh warga. Pint lulus untuk file PHP terkait dan daftar route menampilkan 7 endpoint agenda.

### 2026-12-03 · Safia · #8 · Copilot SDK in VS Code
- Inti permintaan — Menyediakan laporan kas publik dan rincian keuangan warga berdasarkan periode dengan saldo kumulatif dan bukti berizin.
- Kode terkait — `KeuanganService`, model `Setting`, controller laporan publik/warga dan saldo awal, `TransaksiController`, `routes/api.php`, `KeuanganReportingTest`, `TransactionManagementTest`, dan dokumentasi `README.md`.
- Bantuan AI dan pemakaian — Mengadaptasi alur laporan Web-RT ke repo tujuan; total periode dipisahkan dari saldo kumulatif sejak tanggal saldo awal, publik hanya menerima agregat, dan warga tidak mendapat akses bukti secara default.
- Verifikasi — `php artisan test` (24 tes, 290 assertion) dan Pint untuk seluruh berkas PHP terkait lulus; route keuangan terdaftar.

### 2026-12-05 · Safia · #10 · Copilot SDK in VS Code
- Inti permintaan — Mencatat status keputusan dasar penagihan iuran, dampak skema/API, dan batas aktivasi fitur tanpa menebak kewajiban warga.
- Kode terkait — Catatan `docs/validasi-dasar-iuran-issue-10.md`, tautan di `README.md`, referensi `DueRule`, `Due`, `DuePayment`, `IuranService`, controller iuran dan migrasi relevan di `Web-RT`.
- Bantuan AI dan pemakaian — Menulis catatan tanpa data individu dengan semua topik belum dikonfirmasi berstatus Ditunda; mendokumentasikan bahwa route API iuran belum tersedia. Tidak menyalin kode Web-RT atau mengaktifkan perilaku penagihan.
- Verifikasi — `git diff --check` lulus dan pemeriksaan statis `routes/api.php` tidak menemukan route iuran. PHPUnit tidak dijalankan untuk perubahan dokumentasi; `php artisan route:list --path=iuran` terhalang PHP CLI 8.2.12, sedangkan proyek memerlukan PHP >=8.3.

### 2026-12-06 · Safia · #11 · Copilot SDK in VS Code
- Inti permintaan — Mengimplementasikan penerbitan tagihan iuran bulanan per properti dengan duplikasi, tarif kos, serta penanggung jawab akun yang eksplisit.
- Kode terkait — Migrasi tarif/riwayat properti dan kunci unik tagihan, model `Property`/`Due`/`DueRule`, `IuranService`, API aturan/tagihan warga dan admin, `IuranBillingTest`, serta catatan keputusan Issue #10.
- Bantuan AI dan pemakaian — Mengadaptasi pola yang relevan dari Web-RT tanpa mengubahnya; menambahkan tarif berbasis riwayat properti, API penerbitan idempoten per properti-periode, status tagihan dari pembayaran terverifikasi, dan pengecualian kos nonkelipatan 10. Pengurus memilih akun aktif yang terhubung sebagai penanggung jawab.
- Verifikasi — PHP 8.3.37: seluruh suite lulus (28 tes, 327 assertion), Pint lulus, route iuran terdaftar, dan `git diff --check` lulus.

### 2026-12-08 · Safia · #12 · Copilot SDK in VS Code
- Inti permintaan — Mengimplementasikan laporan, pencatatan, verifikasi, dan penolakan pembayaran iuran parsial dengan bukti privat serta pencatatan pemasukan kas opsional.
- Kode terkait — `IuranService`, `DuePayment`, resource pembayaran/tagihan, controller dan route iuran warga/pengurus, `IuranPaymentTest`, `README.md`, dan catatan keputusan Issue #10.
- Bantuan AI dan pemakaian — Mengimplementasikan alur pada branch `feat/12-verifikasi-pembayaran-iuran`: hanya pembayaran terverifikasi mengurangi sisa, tunai manual menunggu rekonsiliasi, transfer warga wajib bukti privat, dan transaksi kas opsional memakai kategori pemasukan serta tanggal pembayaran. Menambahkan tes fitur dan memperbarui dokumentasi.
- Verifikasi — Dengan PHP 8.3.37 eksplisit, `artisan test --filter=IuranPaymentTest` lulus (9 tes, 77 assertion) dan Pint `--test` lulus. Tes kini mengautentikasi bendahara untuk aksi verifikasi admin dan memeriksa tanggal transaksi melalui cast `date` model, bukan format mentah SQLite.
