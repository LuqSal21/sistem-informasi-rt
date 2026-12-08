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

## Keputusan implementasi Issue #12 dari PIC

Untuk cakupan kode Issue #12, Safia menetapkan pembayaran sebagian didukung dan hanya pembayaran berstatus terverifikasi yang mengurangi sisa tagihan. Laporan warga selalu pending sampai bendahara memeriksa mutasi rekening; laporan transfer warga wajib menyertakan bukti privat. Penolakan tidak mengurangi tagihan.

Pembayaran tunai dicatat manual oleh pengurus sebagai pending dan baru diverifikasi setelah bendahara mencocokkan Buku Iuran serta setoran. Saat verifikasi, pengurus boleh memilih kategori pemasukan untuk membuat transaksi kas terkait; pencatatan transaksi bersifat opsional dan memerlukan izin `transaksi.catat`. Tanggal transaksi kas mengikuti tanggal pembayaran.

Keputusan PIC ini membatasi implementasi teknis Issue #12 dan bukan konfirmasi kebijakan baru dari Pak RT. Sistem tidak mencatat detail buku, setoran kolektif, atau selisih setoran; bendahara tetap melakukan rekonsiliasi berdasarkan dokumen operasional RT.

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
| Pembayaran parsial | Keputusan implementasi PIC Issue #12: pembayaran sebagian diterima dan sisa/status dihitung dari jumlah pembayaran terverifikasi. Apakah ini sesuai kebijakan RT? | Kode Issue #12 menerapkan keputusan PIC; persetujuan kebijakan tetap perlu dikonfirmasi kepada Pak RT. |
| Pembayaran di muka | Apakah pembayaran boleh dialokasikan ke periode mendatang dan bagaimana alokasinya? | Pembayaran yang ada terkait ke satu tagihan; aturan alokasi belum ditetapkan. |
| Pergantian pemilik/penghuni | Siapa yang bertanggung jawab bila pergantian terjadi di tengah periode; adakah prorata atau aturan khusus? | Belum ada aturan masa berlaku penanggung jawab per periode. |
| Verifikasi dan bukti tunai | Keputusan implementasi PIC Issue #12: catatan tunai pending sampai bendahara mencocokkan Buku Iuran dan setoran. Bagaimana menangani selisih setoran? | Sistem tidak merepresentasikan setoran kolektif/selisih; prosedur penanganan selisih tetap perlu dikonfirmasi. |
| Bukti transfer | Keputusan implementasi PIC Issue #12: warga wajib mengunggah bukti privat; bendahara tetap mencocokkan mutasi rekening. Bagaimana menangani transfer yang belum dapat dicocokkan? | Laporan tetap pending sampai diverifikasi atau ditolak; prosedur eskalasi transfer belum ditetapkan. |
| Kategori pemasukan | Keputusan implementasi PIC Issue #12: pencatatan kas opsional dan memakai kategori pemasukan aktif yang dipilih saat verifikasi. | Bila kategori dipilih, pengurus harus memiliki izin `transaksi.catat`; pemilihan kategori tetap sesuai pengaturan kas RT. |
| Waktu pengakuan sebagai kas RT | Keputusan implementasi PIC Issue #12: tanggal transaksi kas mengikuti tanggal pembayaran. Apakah tanggal pembukuan RT perlu mengikuti tanggal setoran/verifikasi? | Kode memakai tanggal pembayaran sesuai keputusan PIC; konvensi pembukuan RT perlu dikonfirmasi. |

## Dampak ke skema dan fitur tujuan

Repo tujuan menyediakan API penerbitan dan pembacaan tagihan untuk Issue #11 serta pencatatan dan verifikasi pembayaran untuk Issue #12. Implementasi memakai keputusan tarif hasil wawancara dan keputusan teknis PIC yang dicatat terpisah di atas; keputusan Issue #12 bukan konfirmasi kebijakan resmi dari Pak RT.

- `DueRule` menyimpan nominal rumah dihuni, rumah kosong, dan tarif per 10 kamar kos. Nominal tagihan disimpan sebagai snapshot pada `Due`.
- `Due` tetap menyimpan `user_id` sebagai akun penanggung jawab, sementara batas unik penerbitan menggunakan `property_id + period`. Service hanya menerima akun warga aktif yang memang terhubung ke properti tersebut.
- `Property` menyimpan `room_count` dan riwayat status/jumlah kamar per periode. `room_count` kosong menandai tarif rumah non-kos; jumlah kamar kos bukan kelipatan 10 atau data periode yang belum tersedia dilewati, tidak dibulatkan.
- Route admin menyediakan pengelolaan aturan, opsi properti/akun, daftar dan penerbitan tagihan. Route warga hanya menampilkan tagihan properti akun tersebut dan memberi pesan bila belum tersedia. Status tagihan dihitung dari pembayaran terverifikasi.
- `DuePayment` memiliki metode, path bukti privat, status, pengirim, verifier, waktu verifikasi, dan tautan transaksi opsional. Hanya pembayaran terverifikasi mengurangi sisa tagihan; laporan pending dan pembayaran ditolak tidak mengubahnya.
- Transaksi kas memiliki kategori dan tanggal transaksi. Saat verifikasi, kategori pemasukan opsional; bila dipilih, satu transaksi ditautkan ke pembayaran dan memakai tanggal pembayaran.

Untuk Issue #11, route penerbitan tersedia setelah aturan dan akun penanggung jawab dipilih pengurus. Tenggat diisi manual atau dibiarkan kosong. Tagihan kos nonkelipatan 10 tidak diterbitkan sampai aturan pembulatan dikonfirmasi.

Untuk Issue #12, pencatatan/verifikasi menerapkan keputusan implementasi PIC di atas. Alokasi pembayaran di muka, penanganan selisih setoran, dan prosedur untuk transfer yang belum dapat dicocokkan tetap belum ditetapkan dan tidak diaktifkan oleh implementasi.

## Referensi Web-RT yang ditinjau

Web-RT adalah sumber baca untuk melihat pola implementasi, bukan sumber keputusan kebijakan. Model dan migrasi yang disebut di bagian sebelumnya adalah kondisi repo tujuan; file berikut adalah referensi Web-RT:

- Relasi akun/properti/penghuni: `app/Models/User.php`, `app/Models/Property.php`, `app/Models/Resident.php`, dan migrasi properti, kolom akun RT, serta penghuni.
- Aturan, tagihan, pembayaran, dan alurnya: `app/Models/DueRule.php`, `app/Models/Due.php`, `app/Models/DuePayment.php`, `app/Services/IuranService.php`, serta controller iuran admin dan warga.
- Rekonsiliasi transaksi: migrasi kategori transaksi dan transaksi.

## Langkah lanjutan

1. Konfirmasi pertanyaan yang masih terbuka kepada Pak RT dan perbarui catatan tanpa data individu.
2. Tinjau keputusan implementasi Issue #12 dengan bendahara, terutama penanganan selisih dan transfer yang belum dapat dicocokkan.
3. Pertahankan kos nonkelipatan 10 dan perilaku pembayaran di muka yang belum disetujui dalam keadaan tidak aktif.
