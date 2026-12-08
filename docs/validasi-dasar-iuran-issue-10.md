# Validasi dasar iuran — Issue #10

## Status catatan

Catatan ini diperbarui pada 2026-12-06 berdasarkan hasil wawancara dengan pihak RT yang disampaikan untuk Issue #10. Bagian “Keputusan hasil wawancara” menjadi acuan bisnis sementara untuk Issue #11 dan #12. Bagian yang belum dijelaskan tetap perlu dikonfirmasi kepada Pak RT; jangan mengisinya dengan asumsi dari struktur atau perilaku kode.

Catatan tidak memuat data individu. Issue #10 berfokus pada dokumentasi dan validasi aturan bisnis; pembuatan tagihan dan verifikasi pembayaran dikerjakan pada Issue #11 dan #12. Issue #7 dan #8 tidak dibuka kembali.

## Keputusan hasil wawancara

### Tarif dan periode

- Kavling/rumah kosong: Rp50.000 per bulan.
- Rumah dihuni, baik oleh pemilik maupun penyewa/kontrak: Rp100.000 per bulan.
- Kos-kosan: Rp100.000 untuk setiap kelipatan 10 kamar, dihitung dari jumlah kamar yang tersedia, bukan jumlah kamar yang terisi. Aturan untuk jumlah kamar yang bukan kelipatan 10 belum dijelaskan; lihat pertanyaan konfirmasi.
- Iuran dibayar setiap bulan. Tanggal jatuh tempo belum ditentukan.

Tarif ditentukan dari kondisi/jenis properti dan, untuk kos, jumlah kamar tersedia. Ini menetapkan dasar tarif, tetapi belum menetapkan akun atau pihak yang menjadi penanggung jawab tagihan pada sistem.

## Keputusan implementasi Issue #11 dari PIC

Untuk cakupan implementasi Issue #11, Safia menetapkan bahwa unit kewajiban adalah properti dan identitas akun warga disimpan sebagai penanggung jawab tagihan. Satu kombinasi properti dan periode hanya boleh memiliki satu tagihan. Pengurus memilih secara eksplisit satu akun warga yang terhubung ke properti saat menerbitkan tagihan; sistem tidak memilih akun otomatis.

Tanggal jatuh tempo dapat diisi manual saat tagihan dibuat atau dibiarkan kosong. Tagihan kos hanya diterbitkan otomatis bila jumlah kamar tersedia merupakan kelipatan 10; jumlah lain dilewati sampai aturan pembulatannya dikonfirmasi. Keputusan implementasi ini tidak mengubah catatan tarif dari wawancara dan tidak menyatakan bahwa aturan kos nonkelipatan telah disetujui.

### Pembayaran tunai

1. Warga membayar kepada petugas penarik iuran keliling.
2. Petugas mencatat pembayaran di Buku Iuran RT dan menandatangani Kartu Iuran RT milik warga.
3. Pada akhir bulan, petugas menyetorkan uang ke rekening Bank RT dan menyerahkan Buku Iuran RT kepada bendahara.
4. Bendahara memeriksa buku dan menginput catatan ke komputer.

### Pembayaran transfer

1. Warga mentransfer iuran ke rekening Bank RT dan menginformasikan pembayaran kepada bendahara.
2. Bendahara memeriksa mutasi rekening, mencocokkan pembayaran dengan tagihan warga, lalu mencatat hasil verifikasi.

Alur ini membedakan pencatatan penerimaan tunai oleh petugas dari pemeriksaan dan input bendahara; untuk transfer, bendahara memeriksa mutasi dan mencocokkannya dengan tagihan.

## Hal yang masih perlu dikonfirmasi kepada Pak RT

| Topik | Pertanyaan terbuka | Dampak sebelum fitur diaktifkan |
| --- | --- | --- |
| Kamar kos bukan kelipatan 10 | Bagaimana menghitung 1–9, 11–19, dan jumlah lain yang bukan kelipatan 10? Apakah sisa kamar dibulatkan, dihitung proporsional, atau memakai aturan lain? | Tetap jangan menerbitkan tagihan kos otomatis untuk jumlah kamar bukan kelipatan 10. |
| Subjek tagihan dan penanggung jawab | Keputusan implementasi Issue #11 dari PIC: kewajiban per properti; pengurus memilih akun warga terkait sebagai penanggung jawab. | Skema duplikasi menggunakan properti dan periode; relasi akun tetap disimpan pada tagihan sebagai penanggung jawab. |
| Tenggat bulanan | Kapan tagihan jatuh tempo, adakah masa tenggang, dan kapan dianggap menunggak? | `due_day` tersedia di model aturan, tetapi nilainya belum ditetapkan. |
| Pembayaran parsial | Apakah pembayaran sebagian diterima? Jika ya, bagaimana saldo sisa dan status tagihan ditentukan? | Jangan menganggap dukungan teknis pembayaran berulang sebagai persetujuan bisnis. |
| Pembayaran di muka | Apakah pembayaran boleh dialokasikan ke periode mendatang dan bagaimana alokasinya? | Pembayaran yang ada terkait ke satu tagihan; aturan alokasi belum ditetapkan. |
| Pergantian pemilik/penghuni | Siapa yang bertanggung jawab bila pergantian terjadi di tengah periode; adakah prorata atau aturan khusus? | Belum ada aturan masa berlaku penanggung jawab per periode. |
| Verifikasi dan bukti tunai | Apakah pencatatan dan tanda tangan petugas saat menerima uang cukup untuk status terverifikasi, atau baru diverifikasi setelah bendahara memeriksa buku dan setoran? Bagaimana menangani selisih setoran? | Tetapkan kapan status pembayaran berubah dan bukti apa yang perlu disimpan. |
| Bukti transfer | Apakah mutasi rekening merupakan bukti yang cukup, atau warga juga harus menyerahkan bukti transfer? Bagaimana menangani transfer yang belum dapat dicocokkan? | Tentukan data bukti, status menunggu, dan prosedur pencocokan. |
| Kategori pemasukan | Kategori pemasukan kas apa yang digunakan untuk pembayaran iuran? | Transaksi kas saat ini memerlukan kategori; pilihan dan keharusannya belum menjadi keputusan wawancara. |
| Waktu pengakuan sebagai kas RT | Untuk tunai, apakah kas diakui saat diterima petugas atau setelah disetor ke bank? Untuk transfer, apakah tanggal kas mengikuti dana masuk atau verifikasi bendahara? | Tentukan tanggal transaksi/rekening koran yang dipakai untuk rekonsiliasi. |

## Dampak ke skema dan fitur tujuan

Repo tujuan kini menyediakan API penerbitan dan pembacaan tagihan untuk Issue #11. Implementasi memakai keputusan tarif hasil wawancara dan keputusan unit properti dari PIC yang dicatat terpisah di atas; catatan ini bukan konfirmasi bahwa pertanyaan bisnis Issue #12 sudah diputuskan.

- `DueRule` menyimpan nominal rumah dihuni, rumah kosong, dan tarif per 10 kamar kos. Nominal tagihan disimpan sebagai snapshot pada `Due`.
- `Due` tetap menyimpan `user_id` sebagai akun penanggung jawab, sementara batas unik penerbitan menggunakan `property_id + period`. Service hanya menerima akun warga aktif yang memang terhubung ke properti tersebut.
- `Property` menyimpan `room_count` dan riwayat status/jumlah kamar per periode. `room_count` kosong menandai tarif rumah non-kos; jumlah kamar kos bukan kelipatan 10 atau data periode yang belum tersedia dilewati, tidak dibulatkan.
- Route admin menyediakan pengelolaan aturan, opsi properti/akun, daftar dan penerbitan tagihan. Route warga hanya menampilkan tagihan properti akun tersebut dan memberi pesan bila belum tersedia. Status tagihan dihitung dari pembayaran terverifikasi.
- `DuePayment` sudah memiliki metode, path bukti, status, pengirim, verifier, waktu verifikasi, dan tautan transaksi opsional. Struktur ini belum merepresentasikan secara khusus pencatatan buku/kartu, setoran tunai kolektif akhir bulan, atau rekonsiliasi setoran dengan catatan petugas.
- Transaksi kas memiliki kategori dan tanggal transaksi. Kategori iuran serta tanggal pengakuan kas masih menunggu konfirmasi.

Untuk Issue #11, route penerbitan tersedia setelah aturan dan akun penanggung jawab dipilih pengurus. Tenggat diisi manual atau dibiarkan kosong. Tagihan kos nonkelipatan 10 tidak diterbitkan sampai aturan pembulatan dikonfirmasi.

Untuk Issue #12, alur tunai dan transfer di atas menjadi dasar proses pencatatan. Sebelum menetapkan status final/rekonsiliasi kas, konfirmasikan kapan pembayaran tunai dianggap terverifikasi, bukti transfer yang diperlukan, penanganan selisih, serta waktu pengakuan kas. Pembayaran parsial dan di muka tetap ditunda sampai disetujui.

## Referensi Web-RT yang ditinjau

Web-RT adalah sumber baca untuk melihat pola implementasi, bukan sumber keputusan kebijakan. Model dan migrasi yang disebut di bagian sebelumnya adalah kondisi repo tujuan; file berikut adalah referensi Web-RT:

- Relasi akun/properti/penghuni: `app/Models/User.php`, `app/Models/Property.php`, `app/Models/Resident.php`, dan migrasi properti, kolom akun RT, serta penghuni.
- Aturan, tagihan, pembayaran, dan alurnya: `app/Models/DueRule.php`, `app/Models/Due.php`, `app/Models/DuePayment.php`, `app/Services/IuranService.php`, serta controller iuran admin dan warga.
- Rekonsiliasi transaksi: migrasi kategori transaksi dan transaksi.

## Langkah lanjutan

1. Konfirmasi pertanyaan yang masih terbuka kepada Pak RT dan perbarui catatan tanpa data individu.
2. Implementasikan pencatatan/verifikasi pembayaran Issue #12 hanya setelah alur bukti, rekonsiliasi, dan waktu pengakuan kas diputuskan.
3. Pertahankan kos nonkelipatan 10 dan perilaku pembayaran yang belum disetujui dalam keadaan tidak aktif.
