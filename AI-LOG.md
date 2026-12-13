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
- Inti permintaan — Memperbarui dasar bisnis iuran berdasarkan hasil wawancara RT dan memisahkan keputusan yang tersedia dari hal yang masih perlu dikonfirmasi sebelum Issue #11/#12.
- Kode terkait — Dokumentasi `docs/validasi-dasar-iuran-issue-10.md`; model dan migrasi `DueRule`, `Due`, `DuePayment`, `Property`, `User`, dan transaksi sebagai dampak teknis yang ditinjau.
- Bantuan AI dan pemakaian — Mencatat tarif dan alur tunai/transfer dari wawancara, mempertahankan pertanyaan terbuka tanpa mengasumsikan kebijakan, serta memetakan dampak ke skema dan fitur yang belum tersedia. Tidak mengubah source code, issue #7/#8, atau tindakan Git.
- Verifikasi — `git diff --check` lulus; perubahan dibatasi pada dokumentasi dan AI-LOG, tanpa perubahan source code.

### 2026-12-05 · Safia · #10 · Copilot SDK in VS Code
- Inti permintaan — Mencatat status keputusan dasar penagihan iuran, dampak skema/API, dan batas aktivasi fitur tanpa menebak kewajiban warga.
- Kode terkait — Catatan `docs/validasi-dasar-iuran-issue-10.md`, tautan di `README.md`, referensi `DueRule`, `Due`, `DuePayment`, `IuranService`, controller iuran dan migrasi relevan di `Web-RT`.
- Bantuan AI dan pemakaian — Menulis catatan tanpa data individu dengan semua topik belum dikonfirmasi berstatus Ditunda; mendokumentasikan bahwa route API iuran belum tersedia. Tidak menyalin kode Web-RT atau mengaktifkan perilaku penagihan.
- Verifikasi — `git diff --check` lulus dan pemeriksaan statis `routes/api.php` tidak menemukan route iuran. PHPUnit tidak dijalankan untuk perubahan dokumentasi; `php artisan route:list --path=iuran` terhalang PHP CLI 8.2.12, sedangkan proyek memerlukan PHP >=8.3.

### 2026-12-05 · Hanif · #3 · Claude
- Inti permintaan : 
- Kode terkait : issues #3 bukan permintaan pembuatan
- Bantuan AI :Menyusun panduan teknis langsung ke inti mengenai standar submission repositori, mulai dari atomisitas commit, struktur deskripsi PR yang terukur, penegakan linter/test sebelum merge (pre-commit hooks dan GitHub Actions), hingga manajemen release/tagging.

### 2026-12-06 · Hanif · #9 · Figma (Claude)
- Inti permintaan : Meminta bantuan pembuatan komponen Hero Banner responsif untuk tampilan utama.
- Kode terkait : issues #9 (sesuaikan dengan nomor issue/path file komponen hero banner)
- Bantuan AI : Menyusun struktur kode dan styling komponen Hero Banner beserta pengaturan tata letak (layout) dan tipografi
- Verifikasi : Menguji tampilan Hero Banner secara lokal di browser pada ukuran layar desktop maupun mobile, serta menyesuaikan aset gambar dan teks agar sesuai dengan standar UI proyek.

### 2026-12-06 · Safia · #11 · Copilot SDK in VS Code
- Inti permintaan — Mengimplementasikan penerbitan tagihan iuran bulanan per properti dengan duplikasi, tarif kos, serta penanggung jawab akun yang eksplisit.
- Kode terkait — Migrasi tarif/riwayat properti dan kunci unik tagihan, model `Property`/`Due`/`DueRule`, `IuranService`, API aturan/tagihan warga dan admin, `IuranBillingTest`, serta catatan keputusan Issue #10.
- Bantuan AI dan pemakaian — Mengadaptasi pola yang relevan dari Web-RT tanpa mengubahnya; menambahkan tarif berbasis riwayat properti, API penerbitan idempoten per properti-periode, status tagihan dari pembayaran terverifikasi, dan pengecualian kos nonkelipatan 10. Pengurus memilih akun aktif yang terhubung sebagai penanggung jawab.
- Verifikasi — PHP 8.3.37: seluruh suite lulus (28 tes, 327 assertion), Pint lulus, route iuran terdaftar, dan `git diff --check` lulus.

### 2026-12-07 · Luqman · #6 · Codex

- Inti permintaan — Petakan implementasi referensi untuk profil, fasilitas, layanan, struktur pengurus, dan demografi agregat.
- Kode terkait — `ProfilService`, `Setting`, controller pengaturan dan konten, serta `routes/api.php`.
- Bantuan AI dan pemakaian — Meninjau alur pengaturan dan publikasi di Web-RT, membandingkan izin dan rute repo tujuan, serta menyusun skenario uji API. Tahap persiapan sebelum implementasi.
- Verifikasi — Izin `konten.kelola` sudah tersedia dan rute Issue #6 belum ada pada checkout lokal. Pengujian belum dijalankan.


### 2026-12-07 · Luqman · #6 · Codex

- Inti permintaan — Implementasikan API pengaturan profil, fasilitas, prosedur layanan, struktur pengurus, dan demografi agregat.
- Kode terkait — `ProfilService`, `Setting`, `Facility`, `BoardMember`, controller konten, rute API, migrasi, dan `ProfilKontenTest`.
- Bantuan AI dan pemakaian — Mengadaptasi modul terkait dari Web-RT di branch `feat/6-profil-fasilitas`. Menambahkan penyaringan data publik, pratinjau foto draf bertanda tangan, validasi media, serta panduan pengisian kontak, peta, dan prosedur di README.
- Verifikasi — PHPUnit pada basis main GitHub yang tersedia lulus dengan 27 tes dan 354 asersi, termasuk izin, publikasi dan penarikan konten/foto, demografi, serta validasi dan penggantian logo.


### 2026-12-07 · Luqman · #14 · Codex

- Inti permintaan — Petakan alur pengaduan warga dan tanggapan pengurus sebelum implementasi.
- Kode terkait — Migrasi `complaints`, `Complaint`, `ComplaintResource`, controller warga dan admin, serta `routes/api.php`.
- Bantuan AI dan pemakaian — Meninjau pembatasan kepemilikan, izin petugas, dan format tanggapan dari Web-RT. Menyusun skenario uji untuk dua akun warga dan petugas.
- Verifikasi — Izin `pengaduan.kelola` dan konfigurasi kategori sudah tersedia. Endpoint pengaduan belum terpasang di checkout lokal. Tes belum dijalankan.


### 2026-12-07 · Luqman · #14 · Codex

- Inti permintaan — Implementasikan alur pengaduan warga dan tanggapan pengurus.
- Kode terkait — Migrasi `complaints`, `Complaint`, `ComplaintResource`, controller pengaduan warga dan admin, rute API, dan `PengaduanTest`.
- Bantuan AI dan pemakaian — Mengadaptasi modul dari Web-RT di branch `feat/14-pengaduan-warga`. Menautkan pelapor ke akun aktif, membatasi daftar dan detail berdasarkan pelapor, serta menyimpan status dan tanggapan petugas berizin dalam transaksi.
- Verifikasi — PHPUnit lulus dengan 29 tes dan 403 asersi. Tes baru mencakup tanggapan terbaru, batas akses antarwarga, izin petugas, dan validasi payload. Daftar route menampilkan enam endpoint pengaduan.


### 2026-12-07 · Luqman · #16 · Codex

- Inti permintaan — Verifikasi integrasi panel konten Hanif sebelum merge.
- Kode terkait — `public/js/pages/admin/`, `public/js/ui.js`, dan rute API konten.
- Bantuan AI dan pemakaian — Meninjau publikasi dan validasi, serta menjalankan uji DOM dengan respons API simulasi dan tes Laravel.
- Verifikasi — Uji DOM lulus untuk simpan profil, pesan API 422, kirim foto multipart, penanda publikasi, dan penolakan waktu agenda. PHPUnit lulus 29 tes dan 403 asersi.


### 2026-12-07 · Luqman · #19 · Codex

- Inti permintaan — Selesaikan integrasi beranda, agenda, detail kas, dan navigasi iuran warga.
- Kode terkait — `BerandaController`, rute API warga, `beranda.js`, `keuangan.js`, `BerandaWargaTest`, dan `KeuanganReportingTest`.
- Bantuan AI dan pemakaian — Mengadaptasi beranda Web-RT. Membatasi ringkasan iuran ke tagihan akun aktif dan pembayaran terverifikasi yang sudah tercatat, serta menghubungkan navigasi, pengumuman, dan status kosong.
- Verifikasi — PHPUnit lulus 30 tes dan 418 asersi. Uji DOM dengan respons simulasi lulus untuk beranda, navigasi iuran, detail agenda dan filter dua tanggal. Pint lulus.


### 2026-12-07 · Luqman · #20 · Codex

- Inti permintaan — Selesaikan integrasi dashboard, akun pengguna, dan jejak audit.
- Kode terkait — `DashboardController`, rute API admin, `dashboard.js`, `pengguna.js`, `audit.js`, dan `DashboardPengurusTest`.
- Bantuan AI dan pemakaian — Mengadaptasi ringkasan Web-RT dengan izin per kartu, menyesuaikan email wajib, serta menyelaraskan login dan daftar modul dengan API yang tersedia.
- Verifikasi — PHPUnit lulus 31 tes dan 433 asersi. Uji DOM dengan respons simulasi lulus untuk dashboard sesuai izin, menu pengguna dan audit, dan validasi login. Pint dan cek sintaks skrip lulus.


### 2026-12-07 · Luqman · #18 · Codex

- Inti permintaan — Selesaikan integrasi lima halaman publik pada PR #39.
- Kode terkait — `Publik/BerandaController.php`, `routes/api.php`, `routes/web.php`, `public/index.html`, skrip publik, dan `BerandaPublikTest`.
- Bantuan AI dan pemakaian — Mengadaptasi API beranda Web-RT, menyelesaikan konflik pemuatan script, menyajikan beranda di rute utama, dan memakai layout banner tanpa foto bawaan sampai gambar resmi diunggah.
- Verifikasi — PHPUnit lulus 33 tes dan 452 asersi. Uji DOM dengan respons API simulasi lulus pada lima halaman, termasuk filter bulan, grafik, keadaan kosong, detail pengumuman, dan tautan lokasi.


### 2026-12-07 · Luqman · #17 · Codex

- Inti permintaan — Periksa kriteria ringkasan publik, beranda warga, dan dashboard pengurus.
- Kode terkait — `Publik/BerandaController`, `Warga/BerandaController`, `Admin/DashboardController`, dan tes fitur masing-masing.
- Bantuan AI dan pemakaian — Mencocokkan endpoint dan batas akses dengan checklist issue serta memeriksa dependensi verifikasi iuran #12.
- Verifikasi — Empat tes ringkasan lulus dengan 45 asersi setelah menyediakan APP_KEY khusus proses tes.


### 2026-12-07 · Luqman · #17 · Codex

- Inti permintaan — Lengkapi statistik opsional dashboard sesuai izin dan flag modul.
- Kode terkait — `Admin/DashboardController`, `Property`, dan `DashboardPengurusTest`.
- Bantuan AI dan pemakaian — Mengadaptasi hitungan properti dari Web-RT dengan syarat `rt.modul.properti` dan izin `properti.kelola`. Statistik dashboard data warga dan iuran menunggu kesiapan modul sumber.
- Verifikasi — PHPUnit lulus 34 tes dan 460 asersi. Tes baru mencakup flag nonaktif, akun berizin, dan akun tanpa izin properti. Pint lulus.


### 2026-12-07 · Umum · #13 · Codex

- Inti permintaan — Periksa dan perbaiki integrasi iuran pada PR #47.
- Kode terkait — `public/js/config.js` dan `public/js/pages/warga/iuran.js`.
- Bantuan AI dan pemakaian — Menjaga kebijakan banner, menghubungkan tombol lapor, dan menggunakan ringkasan baca-saja saat API iuran penuh belum tersedia. API tagihan dan verifikasi menunggu issue #11 dan #12.
- Verifikasi — Uji DOM dengan simulasi API lulus untuk fallback 404, pembukaan form, serta nominal dan metode. Cek sintaks skrip dan 34 tes PHPUnit dengan 460 asersi lulus.

### 2026-12-07 · Umum · #15 · Codex

- Inti permintaan — Periksa dan perbaiki integrasi pengaduan pada PR #46.
- Kode terkait — `public/index.html`, `public/js/config.js`, dan modul pengaduan warga dan admin.
- Bantuan AI dan pemakaian — Menghapus pemuatan skrip ganda, mempertahankan kebijakan banner, dan memuat detail terbaru melalui endpoint sesuai peran.
- Verifikasi — PHPUnit lulus 34 tes dan 460 asersi. Uji DOM dengan simulasi API lulus untuk kirim laporan, validasi, penanganan 422, tanggapan, dan detail terbaru.

### 2026-12-08 · Umum · Codex

- Inti permintaan — Periksa beranda yang kosong saat URL demo dibuka langsung.
- Kode terkait — `public/js/app.js` dan urutan skrip di `public/index.html`.
- Bantuan AI dan pemakaian — Menunda inisialisasi rute hingga DOMContentLoaded agar modul halaman sudah terdaftar.
- Verifikasi — Pemeriksaan sintaks Node dan simulasi inisialisasi rute lulus. Deploy publik belum diuji. **Catatan susulan 2026-12-11**: perbaikan ini belum sepenuhnya menyelesaikan masalah di deploy Railway (`demo-fp`) — versi final yang dipakai adalah dari `main` (lihat entri 2026-12-11 · Luqman · #22 soal beranda kosong), yang menambahkan fallback untuk kasus dokumen sudah selesai dimuat sebelum skrip ini jalan.

### 2026-12-08 · Safia · #12 · Copilot SDK in VS Code
- Inti permintaan — Mengimplementasikan laporan, pencatatan, verifikasi, dan penolakan pembayaran iuran parsial dengan bukti privat serta pencatatan pemasukan kas opsional.
- Kode terkait — `IuranService`, `DuePayment`, resource pembayaran/tagihan, controller dan route iuran warga/pengurus, `IuranPaymentTest`, `README.md`, dan catatan keputusan Issue #10.
- Bantuan AI dan pemakaian — Mengimplementasikan alur pada branch `feat/12-verifikasi-pembayaran-iuran`: hanya pembayaran terverifikasi mengurangi sisa, tunai manual menunggu rekonsiliasi, transfer warga wajib bukti privat, dan transaksi kas opsional memakai kategori pemasukan serta tanggal pembayaran. Menambahkan tes fitur dan memperbarui dokumentasi.
- Verifikasi — Dengan PHP 8.3.37 eksplisit, `artisan test --filter=IuranPaymentTest` lulus (9 tes, 77 assertion) dan Pint `--test` lulus. Tes kini mengautentikasi bendahara untuk aksi verifikasi admin dan memeriksa tanggal transaksi melalui cast `date` model, bukan format mentah SQLite.

### 2026-12-11 · Luqman · #11, #12, #13 · Claude Code
- Inti permintaan — Tinjau PR #47/#48/#49 (iuran) sebelum merge; bendahara mengonfirmasi iuran tidak boleh dicicil, resolve konflik dengan `main`, dan bersihkan sisa kode status cicilan.
- Kode terkait — `app/Models/Due.php`, `app/Services/IuranService.php`, `tests/Feature/IuranPaymentTest.php`, `public/js/ui.js`, `docs/validasi-dasar-iuran-issue-10.md`, `routes/api.php`, dan `AI-LOG.md` pada branch `feat/11-tagihan-iuran-per-periode`, `feat/12-verifikasi-pembayaran-iuran`, dan `feat/13-integrasi-iuran`.
- Bantuan AI dan pemakaian — Menghapus status `Due::PARTIAL` dan mengubah validasi nominal pembayaran menjadi harus sama persis dengan sisa tagihan (bukan cicilan), memperbarui test terkait, menghapus label status cicilan yang jadi dead code di frontend, menggabungkan catatan wawancara RT dengan keputusan implementasi PIC di dokumentasi Issue #10, serta menyelesaikan konflik merge ketiga branch PR dengan `main`.
- Verifikasi — `php artisan test` lulus penuh di tiap branch (feat/11: 38 tes/498 assertion, feat/12 sebelum merge: 37 tes/400 assertion) setelah perubahan.

### 2026-12-11 · Luqman · #11, #12 · Claude Code
- Inti permintaan — Setelah PR #47/#48/#49 di-merge ke `main`, temukan dan perbaiki kesenjangan integrasi: frontend `tagihan.js` masih memanggil kontrak API lama (endpoint `warga`, payload `warga_ids`) yang tidak cocok dengan backend per-properti yang sebenarnya merge, serta lengkapi alur pencatatan pembayaran tunai oleh petugas/bendahara (tagihan masuk → warga transfer dan lapor sendiri, atau petugas menagih langsung dan mencatatnya) tanpa melanggar aturan tidak boleh dicicil.
- Kode terkait — `app/Services/IuranService.php` (`hapusTagihan`, `catatBeberapaPeriode`, `catatPembayaran` kini menerima `langsungVerifikasi`/`kategoriId`), `app/Http/Controllers/Api/V1/Admin/IuranTagihanController.php` (`destroy`, `bayarBeberapa`), `app/Http/Controllers/Api/V1/Admin/IuranPembayaranController.php` (`store` menerima `langsung_verifikasi` dan `kategori_id`), `routes/api.php`, `public/js/pages/admin/iuran/tagihan.js`, `tests/Feature/IuranPaymentTest.php`.
- Bantuan AI dan pemakaian — Menulis ulang form "Buat Tagihan" di frontend agar memakai endpoint `tagihan/opsi` dan mengirim `properties: [{property_id, warga_id}]` sesuai kontrak backend saat ini. Menambahkan `hapusTagihan` (menolak hapus bila sudah ada pembayaran) dan endpoint hapus tagihan. Menambahkan dukungan verifikasi langsung dan pencatatan kas opsional pada pencatatan pembayaran tunai satu periode, serta endpoint baru `pembayaran-beberapa` untuk melunasi beberapa periode penuh sekaligus dalam satu transaksi (bukan cicilan — setiap periode tetap harus lunas penuh, dimulai dari periode terlama).
- Verifikasi — `php artisan test` lulus 52 tes, 590 assertion (5 tes baru untuk pencatatan langsung-terverifikasi, hapus tagihan, dan bayar-beberapa-periode). `php -l` bersih untuk seluruh file PHP yang diubah; `node --check` bersih untuk `tagihan.js`.

### 2026-12-11 · Luqman · #13 · Claude Code
- Inti permintaan — Audit menyeluruh frontend iuran admin terhadap kontrak backend `main` setelah menemukan `tagihan.js` tidak sinkron; ditemukan bug lebih serius di `public/js/pages/admin/iuran/index.js` yang memanggil `GET /admin/iuran/arsip` (fitur arsip historis dari import Excel yang belum pernah dibangun di `main`) lewat `Promise.all` saat memuat halaman, sehingga seluruh halaman "Tagihan & Pembayaran" gagal dimuat.
- Kode terkait — `public/js/pages/admin/iuran/index.js`.
- Bantuan AI dan pemakaian — Menghapus tab "Arsip" beserta `arsipIuranView`/`Actions['iu-arsip']` dan panggilan `Api.get('/admin/iuran/arsip')` dari `load()`, karena backend-nya belum ada dan terkait topik import data historis yang masih ditunda. Tab Tagihan dan Menunggu Verifikasi tidak diubah.
- Verifikasi — `node --check` bersih untuk `index.js`. `php artisan test` lulus 52 tes, 590 assertion (tidak ada perubahan backend).

### 2026-12-11 · Luqman · #11 · Claude Code
- Inti permintaan — Luqman mengonfirmasi satu kavling bisa terhubung ke lebih dari satu akun warga (mis. pemilik dan penyewa saat dikontrakkan); skema (`Property::users()` hasMany) dan `IuranService::buatTagihan` sudah mendukung ini, tapi dropdown "Buat Tagihan" di frontend cuma mengambil akun pertama (`p.warga[0]`) sehingga akun lain di kavling yang sama tersembunyi.
- Kode terkait — `public/js/pages/admin/iuran/tagihan.js`.
- Bantuan AI dan pemakaian — Mengubah `tagihanFields` agar setiap pasangan kavling-akun jadi pilihan tersendiri (`flatMap` atas seluruh `p.warga`, bukan cuma elemen pertama), dengan keterangan saat satu kavling punya lebih dari satu akun.
- Verifikasi — `node --check` bersih untuk `tagihan.js`. `php artisan test` lulus 52 tes, 590 assertion (tidak ada perubahan backend; `buatTagihan` sudah menangani kavling yang sama dipilih dua kali sebagai "dilewati" karena tagihan per kavling-periode bersifat unik).

### 2026-12-11 · Luqman · #50 · Claude Code
- Inti permintaan — Kerjakan issue #50: belum ada endpoint admin untuk mengelola data `Property` (rumah/kavling), padahal tabel, model, dan permission `properti.kelola` sudah ada sejak awal, dan fitur iuran per-properti bergantung padanya.
- Kode terkait — `app/Http/Controllers/Api/V1/Admin/PropertiController.php` (baru), `app/Models/Property.php` (tambah relasi `dues()`), `routes/api.php`, `tests/Feature/PropertiTest.php` (baru).
- Bantuan AI dan pemakaian — Menambahkan CRUD `PropertiController` (index/store/update/destroy) dengan validasi kode unik dan larangan jumlah kamar untuk kavling kosong. Rute digerbangi middleware `fitur:properti` (`EnsureFeatureEnabled`, sudah ada sejak awal tapi belum pernah dipakai di rute mana pun) dan `izin:properti.kelola`. Riwayat tarif (`property_due_histories`) sudah otomatis tercatat lewat event `created`/`updated` pada model `Property` yang sudah ada sebelumnya, jadi controller tidak perlu menanganinya manual. Hapus ditolak bila kavling sudah terhubung akun warga atau tagihan.
- Verifikasi — `php artisan test` lulus 58 tes, 613 assertion (6 tes baru: flag modul + izin, pembuatan dan riwayat tarif, kode unik, larangan jumlah kamar untuk kosong, update ke status kosong menghapus riwayat kamar, serta hapus yang ditolak bila sudah terhubung). `php -l` bersih untuk seluruh file PHP yang diubah.

### 2026-12-11 · Luqman · #22 · Claude Code
- Inti permintaan — Saat menyinkronkan folder lokal `sistem-informasi-rt` ke `main` dan menjalankan `php artisan migrate` di MySQL (bukan SQLite yang dipakai test suite), migrasi `scope_dues_to_property_period` gagal: MySQL menolak drop index komposit `dues_user_id_due_rule_id_period_unique` karena masih dipakai sebagai satu-satunya index pendukung foreign key `user_id`.
- Kode terkait — `database/migrations/2026_12_06_000002_scope_dues_to_property_period.php`.
- Bantuan AI dan pemakaian — Menambahkan index tunggal pada `user_id` sebelum drop index komposit di `up()`, dan menghapusnya kembali setelah index komposit dipulihkan di `down()`.
- Verifikasi — `php artisan migrate:fresh` berhasil penuh di MySQL lokal (`rt007`). `php artisan test` (SQLite) tetap lulus 52 tes, 590 assertion. Ini menegaskan kebutuhan Issue #22 (uji penerimaan dengan MySQL asli) karena bug ini tidak akan pernah ketahuan lewat test suite yang memakai SQLite saja.

### 2026-12-11 · Luqman · #22 · Claude Code
- Inti permintaan — Beranda publik kosong saat URL dibuka langsung di server lokal, baru tampil normal setelah klik nav. Penyebabnya race condition di `public/js/app.js`: IIFE `init()` langsung jalan begitu `app.js` dieksekusi, padahal skrip halaman (`js/pages/publik/beranda.js`, dll.) yang mendaftarkan `Pages["home"]` dimuat setelahnya di `index.html`; `await Auth.restore()` yang selesai cepat (tanpa token tersimpan) membuat `onRoute()` sempat jalan sebelum semua modul halaman terdaftar.
- Kode terkait — `public/js/app.js`.
- Bantuan AI dan pemakaian — Menunda `init()` sampai event `DOMContentLoaded` (langsung jalan bila dokumen sudah selesai dimuat), memastikan seluruh skrip modul halaman sudah terdaftar ke `Pages` sebelum render rute pertama kali.
- Verifikasi — Diverifikasi langsung di browser lewat server lokal (`php artisan serve`/Laragon): beranda kini merender penuh (hero banner, tentang kami, berita, laporan keuangan) pada pemuatan pertama tanpa perlu klik navigasi. `php artisan test` tetap lulus 58 tes, 613 assertion (tidak ada perubahan backend).

### 2026-12-11 · Luqman · #22 · Claude Code
- Inti permintaan — Audit rute↔modul halaman untuk uji penerimaan (issue #22) menemukan `/admin/properti` (menu "Data Rumah/Kavling", issue #50) terdaftar di rute dan sudah ditautkan di navigasi, tapi `Pages["a-properti"]` tidak pernah dibuat — PR #54 hanya membangun backend `PropertiController`, halaman admin-nya sendiri belum pernah ada. Mengklik menu ini gagal senyap (layar kosong, tanpa error) karena `App.reload()` berhenti diam-diam saat `Pages[route.page]` tidak ditemukan. Juga ditemukan modul properti masih nonaktif secara default (`RT_MODUL_PROPERTI` tidak pernah diisi di `.env.example`), padahal issue #21 sudah memutuskan modul ini diaktifkan.
- Kode terkait — `public/js/pages/admin/properti.js` (baru), `public/index.html`, `.env.example`.
- Bantuan AI dan pemakaian — Membuat halaman admin properti dengan pola `crudPage` yang sama seperti halaman admin lain (field kode, alamat, status, jumlah kamar, catatan), daftarkan skrip di `index.html`. Menambahkan `RT_MODUL_DATA_WARGA=false` dan `RT_MODUL_PROPERTI=true` ke `.env.example` agar keputusan issue #21 tercermin di konfigurasi default proyek.
- Verifikasi — Diuji langsung di browser dengan akun bendahara sungguhan di server lokal: menu "Data Rumah/Kavling" muncul setelah modul diaktifkan, halaman merender daftar kavling, tambah kavling baru berhasil (toast "Berhasil disimpan"), dan hapus kavling berhasil (toast "Berhasil dihapus"). `node --check` bersih untuk `properti.js`. `php artisan test` tetap lulus 58 tes, 613 assertion.

### 2026-12-11 · Luqman · #22 · Claude Code
- Inti permintaan — Jalankan 5 skenario uji penerimaan yang diminta issue #22 (akun lintas peran, baca data warga lain, 360px/desktop, data kosong, respons kesalahan) dengan API asli dan MySQL lokal, lalu susun matriks penerimaan resmi sebagai bukti.
- Kode terkait — Tidak ada perubahan kode produksi pada sesi ini (murni pengujian), file baru `docs/matriks-penerimaan-issue-22.md`.
- Bantuan AI dan pemakaian — Membuat 6 akun uji lintas peran via `php artisan tinker`, menguji endpoint lewat `curl` langsung ke server lokal (bukan mock), memverifikasi tampilan 360px lewat browser, lalu menyusun hasilnya ke `docs/matriks-penerimaan-issue-22.md` dengan format skenario/harapan/aktual/lingkungan/tanggal/temuan terbuka sesuai kriteria selesai issue #22. Semua akun dan data uji dihapus kembali setelah pengujian.
- Verifikasi — 4 dari 5 skenario lulus penuh. 1 temuan terbuka dicatat (pesan validasi bawaan Laravel masih bahasa Inggris di seluruh aplikasi karena belum ada `lang/id/`), belum diperbaiki karena cakupannya lintas aplikasi dan perlu keputusan terpisah.

### 2026-12-11 · Luqman · #22 · Claude Code
- Inti permintaan — Tindak lanjuti temuan terbuka matriks penerimaan issue #22: pesan validasi bawaan Laravel (`required`, `unique`, `prohibited_if`, dll.) tampil bahasa Inggris di seluruh aplikasi karena belum ada file terjemahan `lang/id/`, padahal `APP_LOCALE=id` sudah diset dan semua pesan kustom lain sudah bahasa Indonesia.
- Kode terkait — `lang/id/validation.php` (baru).
- Bantuan AI dan pemakaian — Membuat `lang/id/validation.php` berisi terjemahan standar seluruh aturan validasi Laravel ke bahasa Indonesia, plus peta nama atribut (`attributes`) untuk semua nama field yang dipakai validasi di `app/Http/Controllers/` (kode, alamat, nominal, tanggal_bayar, dll.) agar pesan terbaca natural, bukan nama kolom database mentah.
- Verifikasi — Diuji ulang dengan `curl` ke server lokal: kode properti duplikat sekarang "kode sudah digunakan." (sebelumnya "The kode has already been taken."), field wajib kosong jadi "kode wajib diisi.", aturan `prohibited_if` jadi "jumlah kamar dilarang diisi ketika status adalah vacant." `php artisan test` tetap lulus 58 tes, 613 assertion (tidak ada test yang menebak teks pesan bawaan Laravel).

### 2026-12-11 · Luqman · #23 · Claude Code
- Inti permintaan — Verifikasi akses HTTPS deploy Railway (issue #23) menemukan `demo-fp` (branch yang dipantau Railway untuk auto-deploy) tertinggal 36 commit dari `main` — seluruh hasil kerja issue #11, #12, #13, #21, #22, #50 belum pernah sampai ke production. `demo-fp` juga punya 1 commit sendiri (percobaan perbaikan beranda kosong, lihat entri 2026-12-08) yang tidak lengkap dan terbukti belum menyelesaikan masalah di production.
- Kode terkait — `public/js/app.js` (konflik merge, pertahankan versi `main` yang punya fallback `document.readyState`).
- Bantuan AI dan pemakaian — Merge `main` ke `demo-fp` untuk membawa seluruh perbaikan dan fitur terbaru ke branch yang dipantau Railway.
- Verifikasi — Belum diverifikasi ulang di production pasca-merge; perlu dicek lagi setelah Railway selesai auto-deploy dari push ini.

### 2026-12-11 · Luqman · #25 · Claude Code
- Inti permintaan — Saat membaca ulang dokumentasi proyek, ditemukan `README.md` bagian "Pengujian" masih menyebut `IuranPaymentTest` menguji "pembayaran parsial", padahal fitur cicilan sudah dihapus total (lihat entri 2026-12-11 · #11, #12, #13) dan test yang sama sekarang justru menguji penolakan pembayaran sebagian.
- Kode terkait — `README.md`.
- Bantuan AI dan pemakaian — Memperbarui satu kalimat deskripsi `IuranPaymentTest` agar mencerminkan perilaku aktual (penolakan cicilan, bukan dukungannya).
- Verifikasi — Perubahan dokumentasi saja, tidak ada perubahan kode; `php artisan test` tidak dijalankan ulang karena tidak relevan.

### 2026-12-12 · Luqman · #26 · Claude Code
- Inti permintaan — Tidak ada cara menautkan akun warga ke properti (`users.property_id`) lewat antarmuka; backend sudah mendukung dan tervalidasi (`PenggunaController::aturan()`), tapi form "Kelola Pengguna" di frontend tidak pernah menyertakan field-nya, sehingga hanya bisa diisi lewat panggilan API langsung.
- Kode terkait — `public/js/pages/admin/pengguna.js`.
- Bantuan AI dan pemakaian — Menambahkan pengambilan daftar properti (`GET /admin/properti?per_page=100`) di `prepare()`, lalu menambahkan field dropdown "Rumah/kavling" (`property_id`) ke form tambah/ubah akun. Field disembunyikan bila akun yang login tidak punya izin `properti.kelola` sehingga daftar kavling gagal dimuat (403), alih-alih menampilkan dropdown kosong yang membingungkan.
- Verifikasi — Diuji langsung di browser dengan akun Ketua RT (ditambah izin `properti.kelola` sementara untuk pengujian, lalu dikembalikan semula): dropdown menampilkan daftar kavling, memilih kavling dan menyimpan berhasil, dikonfirmasi lewat `tinker` bahwa `property_id` tersimpan benar di database. `node --check` bersih untuk `pengguna.js`. Tidak ada perubahan backend, `php artisan test` tidak dijalankan ulang.

### 2026-12-12 · Luqman · #27 · Claude Code
- Inti permintaan — Tidak ada satu peran pun yang secara default bisa menautkan akun warga ke properti lewat UI: Bendahara bisa kelola properti tapi tidak punya akses menu "Kelola Pengguna" (tempat field `property_id` berada, lihat #26), sementara Ketua RT bisa kelola akun tapi tidak punya izin `properti.kelola` untuk memuat daftar kavling di dropdown-nya.
- Kode terkait — `config/rt.php`, `README.md`.
- Bantuan AI dan pemakaian — Menambahkan `properti.kelola` ke izin bawaan peran `ketua_rt` di `matriks_izin`, karena Ketua RT memang pemegang izin `pengguna.kelola` yang jadi satu-satunya tempat penautan akun-properti. Memperbarui tabel matriks izin di README agar sesuai.
- Verifikasi — `php artisan test` lulus 58 tes, 613 assertion setelah perubahan izin.

### 2026-12-12 · Luqman · #28 · Claude Code
- Inti permintaan — Penerbitan tagihan iuran per kavling (`IuranTagihanController::opsi()`/`store()`) mensyaratkan kavling punya minimal satu akun warga tertaut (`warga_id` wajib diisi dari daftar `property.users`); kavling tanpa akun tertaut tidak bisa ditagih sama sekali, tapi hal ini tidak terlihat di halaman "Data Rumah/Kavling" sampai bendahara mencoba menerbitkan tagihan dan gagal.
- Kode terkait — `app/Http/Controllers/Api/V1/Admin/PropertiController.php`, `public/js/pages/admin/properti.js`.
- Bantuan AI dan pemakaian — Menambahkan hitungan akun warga tertaut (`withCount`) ke response `PropertiController::index()`, lalu menambahkan kolom badge peringatan ("Belum ada akun tertaut" / "N akun tertaut") di tabel Data Rumah/Kavling, plus keterangan di subtitle halaman.
- Verifikasi — Diuji di browser: SPR A-03 (sudah ditautkan akun `alex` sebelumnya) tampil badge hijau "1 akun tertaut", SPR A-45 tampil badge merah "Belum ada akun tertaut". `php artisan test` lulus 58 tes, 613 assertion. `node --check` bersih untuk `properti.js`.

### 2026-12-12 · Luqman · #29 · Claude Code
- Inti permintaan — Warga perlu cara bayar iuran via transfer (lihat info rekening bendahara) lalu konfirmasi via chat WhatsApp, bukan hanya unggah bukti di aplikasi. Saat menelusuri ini ditemukan dua bug lama: respons `GET /warga/iuran` berbentuk array datar padahal frontend `warga/iuran.js` sudah lama mengharapkan objek `{ringkasan, aturan, tagihan, pembayaran}` (halaman "Iuran Saya" warga tidak pernah benar-benar bisa dimuat), dan form "Aturan Iuran" admin memakai nama field lama (`nominal`, `tanggal_tenggat`) yang tidak cocok dengan skema `DueRule` saat ini (`nominal_dihuni`/`nominal_kosong`/`nominal_per_10_kamar`), sehingga submit form selalu gagal validasi.
- Kode terkait — `config/rt.php`, `app/Services/IuranService.php` (tambah `ringkasanAkun()`), `app/Http/Resources/DueResource.php` (tambah `ada_pembayaran_menunggu`), `app/Http/Controllers/Api/V1/Warga/IuranController.php` (restrukturisasi `index()`), `public/js/pages/warga/iuran.js`, `public/js/pages/admin/iuran/aturan.js`, `.env.example`, `tests/Feature/IuranBillingTest.php`, `tests/Feature/IuranPaymentTest.php`.
- Bantuan AI dan pemakaian — Menambahkan section `keuangan` (bank/rekening/atas_nama/qris_url/whatsapp_bendahara) ke `config/rt.php` berbasis `env()` tanpa nilai default asli (nilai asli hanya diisi di `.env` lokal/production, tidak pernah commit, karena repo ini publik). Memperbaiki `Warga\IuranController::index()` agar mengembalikan bentuk data yang sudah diharapkan frontend sejak awal, termasuk blok `pembayaran` baru. Memperbaiki form & kolom tabel "Aturan Iuran" admin agar memakai nama field yang benar.
- Verifikasi — `php artisan test` lulus 58 tes, 618 assertion (2 test lama yang sebelumnya menguji bentuk respons yang salah diperbarui agar sesuai bentuk yang benar). Diuji di browser: form "Ubah" Aturan Iuran menyimpan 3 nominal dengan benar; login sebagai warga menampilkan halaman "Iuran Saya" lengkap (ringkasan, aturan, tabel tagihan); tombol "Bayar transfer" menampilkan modal rekening dan tautan `wa.me` terisi otomatis dengan blok/periode/nominal.

### 2026-12-12 · Luqman · Umum · Claude Code
- Inti permintaan — Banner carousel beranda (3 slide) hanya slide pertama yang bisa diatur lewat admin (judul, teks, gambar); slide 2 dan 3 permanen tertulis di `public/js/config.js` (`HERO_SLIDES`) sehingga tidak bisa diisi konten RT sendiri.
- Kode terkait — `app/Services/ProfilService.php` (tambah kunci `profil.hero2_judul`/`hero2_teks`/`hero3_judul`/`hero3_teks` dan path gambar terkait), `app/Http/Controllers/Api/V1/Admin/PengaturanController.php::media()` (terima jenis `hero2`/`hero3`), `app/Http/Controllers/Api/V1/Publik/BerandaController.php` (sertakan `hero2`/`hero3` di respons), `public/js/pages/admin/profil-rt.js` (field & kotak unggah slide 2-3), `public/js/pages/publik/beranda.js::heroSlides()` (terima override untuk 3 slide, bukan hanya slide pertama).
- Bantuan AI dan pemakaian — Menambahkan jalur pengaturan untuk slide 2 dan 3 yang pola kodenya sama persis dengan slide 1 yang sudah ada, tanpa mengubah perilaku default (slide tetap tampil dengan teks lama bila belum diisi admin).
- Verifikasi — `php artisan test` lulus 58 tes, 618 assertion. Diuji di browser sebagai Ketua RT: isi judul/teks ketiga slide lewat Profil & Kontak RT, simpan, lalu dicek di halaman Beranda publik — slide 2 ("Satu RT, Satu Kekeluargaan") dan slide 3 ("Berbagi Kabar, Mempererat Silaturahmi") tampil dengan teks baru sesuai yang diisi.

### 2026-12-12 · Luqman · Umum · Claude Code
- Inti permintaan — Logo RT di sidebar admin/warga (setelah login) belum bisa diklik untuk kembali ke halaman publik, berbeda dengan logo di navbar publik yang sudah bisa; tombol "Buka Halaman Publik" terpisah tetap ada tapi pengurus mengharapkan logo sendiri yang mengarah ke beranda, konsisten dengan pola umum situs lain.
- Kode terkait — `public/js/app.js` (`appShellHTML()`, bagian `.sidebar-brand`).
- Bantuan AI dan pemakaian — Membungkus pemanggilan `brand(true, true, logo)` di `.sidebar-brand` dengan elemen `<button class="brand-button" data-action="go" data-to="/">`, meniru pola yang sudah dipakai di header publik (`public/js/app.js` baris ~157) yang sudah lebih dulu punya perilaku ini. Tidak ada perubahan CSS karena `.brand-button` sudah ada dan berbagi gaya visual dengan `.brand` lewat selector gabungan di `public/css/styles.css`.
- Verifikasi — `node --check public/js/app.js` bersih. `php artisan test` lulus 58 tes, 618 assertion (tidak ada perubahan backend).

### 2026-12-12 · Luqman · Umum · Claude Code
- Inti permintaan — Foto berorientasi potret pada banner beranda, foto pengurus, dan foto fasilitas selalu dipotong dari tengah (`object-fit`/`background-size: cover` tetap), sering memotong wajah/bagian penting. Diminta fitur geser-untuk-atur-posisi (gaya "reposition cover photo" media sosial) untuk ketiga jenis foto tersebut.
- Kode terkait — migrasi baru `add_photo_position_to_board_members_and_facilities`, `app/Models/BoardMember.php`, `app/Models/Facility.php`, `app/Http/Controllers/Api/V1/Admin/FotoCrudController.php` (validasi `photo_position`), `app/Services/ProfilService.php` (kunci `profil.hero_posisi`/`hero2_posisi`/`hero3_posisi`), `public/js/ui.js` (fungsi `repositionerHTML()`, field type baru `reposition`, `imgPositionField()`), `public/js/app.js` (listener drag `pointerdown`/`pointermove`/`pointerup` dan `Actions["preview-reposition"]` untuk pratinjau langsung saat memilih foto baru), `public/css/styles.css` (`.repositioner` + fix `.facility-photo` yang sebelumnya tidak punya `background-size: cover` sama sekali di halaman publik), `public/js/pages/admin/pengurus.js`, `public/js/pages/admin/fasilitas.js`, `public/js/pages/admin/profil-rt.js` (kotak "Simpan posisi" terpisah per slide banner), `public/js/pages/publik/beranda.js`, `public/js/pages/publik/tentang.js`, `public/js/pages/publik/fasilitas.js` (terapkan posisi tersimpan sebagai `background-position`/`object-position`).
- Bantuan AI dan pemakaian — Satu komponen geser dipakai ulang di tiga tempat (hero banner, foto pengurus, foto fasilitas); posisi disimpan sebagai string persentase (`"50% 50%"`) lewat endpoint yang sudah ada (field biasa untuk pengurus/fasilitas, pengaturan nested terpisah untuk tiap slide banner). Ditemukan sekaligus diperbaiki bug tersembunyi: `.facility-photo` di halaman publik Fasilitas & Layanan tidak pernah benar-benar memotong foto (cover) karena CSS dasarnya tidak pernah diberi `background-size: cover`, jadi foto landscape pun tampil janggal sebelum perbaikan ini.
- Verifikasi — `node --check` bersih untuk semua berkas JS yang diubah. `php artisan test` lulus 58 tes, 618 assertion. Diuji di browser sebagai Ketua RT: geser foto banner slide 1 lewat simulasi pointer, klik "Simpan posisi", dan posisi baru terbukti tersimpan dan diterapkan di halaman Beranda publik (`background-position` cocok); form Ubah pengurus (Risma) menampilkan kotak "Atur posisi foto" dengan foto asli beliau.

### 2026-12-12 · Luqman · Umum · Claude Code
- Inti permintaan — Saat mengecek kenapa akun warga kavling kos (SPR B-24, 5 kamar) tidak punya tagihan iuran sama sekali, ditemukan `Property::tarifIuran()` melewati (skip, tidak membuat tagihan) setiap kavling kos yang jumlah kamarnya bukan kelipatan persis 10. Bendahara mengoreksi: aturan sebenarnya adalah tarif per blok 10 kamar **dibulatkan ke atas** (1-10 kamar = 1x tarif, 11-20 = 2x tarif, dst.), bukan mewajibkan kelipatan pas.
- Kode terkait — `app/Models/Property.php::tarifIuran()`, `app/Services/IuranService.php` (pesan alasan dilewati), `tests/Feature/IuranBillingTest.php`.
- Bantuan AI dan pemakaian — Mengganti validasi `$jumlahKamar % 10 !== 0` (skip jika tidak pas kelipatan) dengan `ceil($jumlahKamar / 10)` (pembulatan blok ke atas); kavling kos kini hanya dilewati bila belum punya riwayat kondisi sama sekali untuk periode tersebut, bukan karena jumlah kamarnya tidak genap. Menyesuaikan test `IuranBillingTest` (kasus 12 kamar sekarang mengharapkan 2 blok/Rp200.000, bukan dilewati) dan memperbaiki data lokal: generate ulang tagihan Nov & Des 2026 untuk 7 kavling kos yang sebelumnya terlewat (room_count 3/5/9/13/17), termasuk SPR B-24 milik akun uji Agus.
- Verifikasi — `php artisan test` lulus 58 tes, 621 assertion. Dicek manual via tinker: SPR B-24 (5 kamar) kini Rp100.000/bulan, SPR A-17 (13 kamar) Rp200.000/bulan, dll., sesuai pembulatan ke atas.

### 2026-12-12 · Luqman · Issue #24 · Claude Code
- Inti permintaan — Susun dokumentasi serah terima sesuai checklist issue #24: peta file per fitur, contoh telusur halaman→endpoint→controller→database, ERD ringkas dari migration aktual, modul per peran, keputusan & batasan tersisa, serta tautan ke bukti uji (issue #22, #23) dan riwayat PR per fitur.
- Kode terkait — Dokumen baru `docs/serah-terima-issue-24.md` (tidak ada perubahan kode aplikasi).
- Bantuan AI dan pemakaian — Menyusun seluruh isi dokumen berdasarkan pembacaan langsung struktur controller/model/service/halaman di repo serta riwayat PR dan issue aktual (`gh pr list`, `gh issue list`), bukan dari ingatan atau asumsi. Semua klaim (misal daftar PR per fitur, isi migration, hasil uji) dirujuk ke file atau issue/PR yang benar-benar ada.
- Verifikasi — Tidak ada perubahan kode, tidak ada test yang dijalankan ulang; isi dokumen dicek silang terhadap `database/migrations/`, `config/rt.php`, dan daftar PR/issue aktual dari GitHub sebelum ditulis.

### 2026-12-12 · Luqman · Umum · Claude Code
- Inti permintaan — Logo & nama RT di sidebar dashboard (admin/warga) hanya menampilkan logo saja tanpa teks "RT 007 RW 002 / Perumahan Sukolilo Park Regency", tidak konsisten dengan header halaman publik yang menampilkan logo beserta teksnya.
- Kode terkait — `public/js/app.js` (`appShellHTML()` dan `loadProfil()`, parameter `compact` pada pemanggilan `brand()` diubah dari `true` ke `false`), `public/css/styles.css` (`.sidebar-brand` diubah dari tinggi tetap ke `min-height` dengan padding vertikal, ditambah aturan pembungkus teks supaya tidak terpotong di lebar sidebar 244px).
- Bantuan AI dan pemakaian — Fungsi `brand()` di `public/js/ui.js` sudah mendukung mode penuh (menampilkan teks) lewat parameter `compact`; sidebar sebelumnya sengaja memanggilnya dalam mode ringkas (`compact=true`). Diubah agar sidebar memakai mode penuh yang sama seperti header publik, dengan penyesuaian CSS minimal supaya teks tidak terpotong oleh tinggi `.sidebar-brand` yang semula tetap 76px.
- Verifikasi — `node --check public/js/app.js` bersih. `php artisan test` lulus 58 tes, 621 assertion. Diuji langsung di browser lokal sebagai Ketua RT: sidebar menampilkan logo, "RT 007 RW 002", dan "Perumahan Sukolilo Park Regency" dengan rapi tanpa terpotong.

### 2026-12-12 · Luqman · Umum · Claude Code
- Inti permintaan — Tiga perbaikan tampilan: (1) filter Data Rumah/Kavling belum bisa menyaring kavling yang sudah/belum tertaut akun warga; (2) kartu berita/pengumuman di beranda publik (`postCard`), nomor urut kartu (01/02/03) menimpa foto sampul dan baris kategori/tanggal; (3) badge status pengaduan di dashboard pengurus (Selesai/Diajukan/Ditolak) tampil sebagai lingkaran penuh, bukan pil kecil dengan titik indikator di depan teks.
- Kode terkait — `app/Http/Controllers/Api/V1/Admin/PropertiController.php` (query param baru `akun=terkait|belum` via `whereHas`/`whereDoesntHave` relasi `users`); `public/js/ui.js` (`crudPage` digeneralisasi dari filter tunggal `cfg.filter` menjadi larik `cfg.filters`, tetap kompatibel ke belakang untuk halaman lain yang masih memakai `filter` tunggal); `public/js/pages/admin/properti.js` (filter kedua "Sudah/Belum terkait akun"); `public/css/tambahan.css` dan `public/css/styles.css` (`.news-index` dipindah dari `top` ke `bottom`; selector `.list-row > span` dipersempit jadi `:not(.badge)` karena sebelumnya ikut memaksa badge status menjadi lingkaran 36×36px — akar masalah poin 3).
- Bantuan AI dan pemakaian — Akar masalah poin 3 ditemukan dengan memeriksa computed style badge langsung di browser (`display: grid`, ukuran tepat 36×36px persegi), yang menunjukkan badge ikut tertangkap selector `.list-row > span` yang sebenarnya ditujukan untuk ikon bulat di kiri. Perbaikan generalisasi `crudPage` dirancang agar tidak mengubah perilaku halaman lain yang masih pakai `filter` tunggal (Kelola Pengguna).
- Verifikasi — `node --check public/js/ui.js` dan `public/js/pages/admin/properti.js` bersih. `php artisan test` lulus 58 tes, 621 assertion. Diuji langsung di browser lokal: filter "Belum terkait akun" menampilkan 5 kavling kosong yang sesuai; nomor urut kartu berita pindah ke pojok kanan bawah tanpa menimpa foto/tanggal; badge status pengaduan di dashboard kini tampil sebagai pil dengan titik kecil di depan teks.

### 2026-12-12 · Luqman · Umum · Claude Code
- Inti permintaan — Saat verifikasi production ditemukan foto Ketua RT (Adi Gunawan) 404 di beranda. Investigasi menemukan dua masalah terpisah: (1) service aplikasi di Railway tidak punya Volume (penyimpanan permanen), sehingga seluruh foto yang diunggah ke `storage/app` hilang setiap kali ada deploy baru — bukan bug kode, melainkan konfigurasi infrastruktur yang belum lengkap; (2) `BoardMember`/`Facility::getPhotoUrlAttribute()` memakai `route()` yang menghasilkan URL `http://` (bukan `https://`) di production, karena Railway men-terminate TLS di edge proxy dan meneruskan request sebagai HTTP biasa ke container, sedangkan Laravel belum dikonfigurasi mempercayai proxy tersebut.
- Kode terkait — `bootstrap/app.php` (`$middleware->trustProxies(at: '*')`).
- Bantuan AI dan pemakaian — Memasang Volume Railway di `/app/storage/app` (lewat dashboard Railway, bukan kode) agar foto tidak hilang lagi di deploy berikutnya, lalu mengunggah ulang 14 foto yang hilang (banner, logo, 1 foto pengurus, 5 foto fasilitas, 4 sampul berita) lewat endpoint admin yang sudah ada. Menambahkan `trustProxies(at: '*')` di `bootstrap/app.php` agar `route()`/`url()` menghasilkan skema `https://` yang benar di belakang reverse proxy Railway manapun (bukan hanya Railway, perbaikan ini berlaku umum untuk deployment di belakang proxy TLS-termination apa pun).
- Verifikasi — `php artisan test` lulus 58 tes, 621 assertion. Dicek lewat `curl` ke production: seluruh endpoint foto (`/api/v1/publik/foto/pengurus/1`, `/fasilitas/1-5`, sampul berita) kembali 200 setelah upload ulang, dan URL banner/logo sudah konsisten `https://`.

### 13 Desember 2026 · Muhammad Hanif Nasrullah · Umum · Claude
- Inti permintaan — Memperbaiki legenda "Pemasukan" dan "Pengeluaran" di grafik batang halaman Laporan Keuangan yang tampil tercoret dan saling menempel (berdasarkan tangkapan layar).
- Kode terkait — `public/js/pages/publik/laporan-keuangan.js` (fungsi `barChartHTML`, markup legenda); `public/css/tambahan.css` (aturan `.chart-legend`); class `.legend` di `public/css/styles.css` (tidak diubah).
- Bantuan AI dan pemakaian — AI menemukan penyebabnya: teks legenda ditaruh di dalam elemen `.legend` yang di CSS didefinisikan sebagai garis warna 16×3 px, sehingga teks meluber dan tertimpa garis.
- Verifikasi — Diuji manual oleh Hanif di loakl pada halaman Laporan Keuangan: legenda tampil normal (garis warna di samping teks, tidak tercoret, tidak bertumpuk).