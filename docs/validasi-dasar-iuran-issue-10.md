# Validasi dasar iuran — Issue #10

## Status catatan

Catatan ini disusun pada 2026-12-05 dari isi issue dan kode yang tersedia. Belum ada hasil kesepakatan bendahara yang diberikan atau tercatat pada issue. Karena itu, belum ada aturan iuran yang dapat dinyatakan disetujui; seluruh topik di bawah berstatus **Ditunda — perlu konfirmasi bendahara**. Status ini bukan keputusan tentang kewajiban warga.

Catatan tidak memuat data individu. Ubah status menjadi **Disetujui** hanya setelah keputusan benar-benar dikonfirmasi, lalu catat rumusan aturan dan dampaknya sebelum membuka fitur.

## Keputusan disetujui

Belum ada.

## Keputusan ditunda dan dampak teknis

| Topik | Status | Dampak yang perlu diputuskan sebelum implementasi |
| --- | --- | --- |
| Unit penagihan: akun, rumah/properti, atau KK | Ditunda | Skema tujuan saat ini mensyaratkan `dues.user_id`, menyediakan `property_id` opsional, dan membatasi satu tagihan per akun/aturan/periode. Penagihan per properti atau KK mungkin memerlukan perubahan kunci pemilik tagihan dan batas unik. |
| Properti/kavling kosong | Ditunda | Properti memiliki status `occupied` atau `vacant`, tetapi belum ada aturan yang menyatakan apakah status kosong menimbulkan kewajiban atau siapa yang ditagih. |
| Perpindahan pemilik/penghuni | Ditunda | Tagihan terikat ke akun dan dapat menyimpan properti; model tujuan belum menyimpan riwayat kepemilikan efektif per periode. Perlu diputuskan siapa yang bertanggung jawab untuk periode yang sedang berjalan dan bagaimana riwayat tagihan dipertahankan. |
| Periode, nominal, dan tenggat | Ditunda | Aturan menyimpan nominal dan hari tenggat opsional; tagihan menyimpan periode, nominal, dan tanggal tenggat. Frekuensi, perubahan nominal, pengecualian, dan batas periode belum disepakati. |
| Pembayaran di muka | Ditunda | Pembayaran saat ini terhubung ke tagihan tertentu. Perlu diputuskan apakah pembayaran boleh dialokasikan ke periode mendatang dan bagaimana pencatatannya. |
| Pembayaran parsial | Ditunda | Skema dapat menyimpan beberapa pembayaran pada satu tagihan, tetapi aturan kapan pembayaran dihitung, sisa tagihan, dan status pelunasan perlu disepakati dan diuji. |
| Verifier dan cara penagihan | Ditunda | Pembayaran memiliki status, `verified_by`, dan `verified_at`; belum ada prosedur persetujuan bendahara/pengurus atau cara penagihan yang disepakati. |
| Metode pembayaran | Ditunda | Kolom metode tersedia, tetapi daftar metode yang diizinkan, bukti yang dibutuhkan, dan perlakuan pembayaran tunai/non-tunai belum disepakati. |
| Kategori pemasukan | Ditunda | Pembayaran dapat dihubungkan ke transaksi, tetapi kategori pemasukan yang dipakai dan apakah wajib dipilih belum disepakati. |
| Waktu penerimaan masuk kas | Ditunda | Perlu diputuskan apakah penerimaan diakui saat warga membayar, saat bukti diverifikasi, atau pada waktu lain; keputusan memengaruhi tanggal transaksi dan rekonsiliasi saldo. |

## Status fitur dan pengamanan

Di repo tujuan sudah ada migrasi/model aturan, tagihan, dan pembayaran. Namun belum ada controller atau route API iuran yang terdaftar di `routes/api.php`. Dengan demikian, fitur penagihan/pembayaran belum dapat digunakan melalui API. Jangan menambah route, mengaktifkan penagihan nyata, atau menganggap keputusan dari Web-RT sebagai kebijakan RT sebelum topik di atas dikonfirmasi.

Struktur data yang sudah ada bukan bukti bahwa aturan bisnisnya telah disetujui. Jika keputusan bendahara membutuhkan unit tagihan atau relasi yang berbeda, sesuaikan skema sebelum mengaktifkan endpoint.

## Referensi Web-RT yang ditinjau

Web-RT dipakai sebagai sumber baca untuk memahami pilihan implementasi, bukan sebagai sumber keputusan kebijakan:

- Relasi akun/properti/penghuni: `app/Models/User.php`, `app/Models/Property.php`, `app/Models/Resident.php`, dan migrasi `database/migrations/2026_11_23_000003_create_properties_table.php` sampai `2026_11_23_000005_create_residents_table.php`.
- Aturan, tagihan, pembayaran, dan alurnya: `app/Models/DueRule.php`, `app/Models/Due.php`, `app/Models/DuePayment.php`, `app/Services/IuranService.php`, serta controller iuran admin dan warga.
- Rekonsiliasi transaksi: `database/migrations/2026_11_23_000006_create_transaction_categories_table.php` dan `2026_11_23_000007_create_transactions_table.php`.

## Langkah sebelum fitur diaktifkan

1. Konfirmasi setiap topik tertunda dengan bendahara dan catat keputusan tanpa data individu.
2. Tandai keputusan yang disepakati sebagai **Disetujui**; pertahankan yang belum diputuskan sebagai **Ditunda**.
3. Petakan keputusan ke perubahan skema/API dan tes fitur yang mencakup kasus batasnya.
4. Aktifkan route hanya untuk perilaku yang sudah disetujui dan sudah diverifikasi.
