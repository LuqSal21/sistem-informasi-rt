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
| Kamar kos bukan kelipatan 10 | Bagaimana menghitung 1–9, 11–19, dan jumlah lain yang bukan kelipatan 10? Apakah sisa kamar dibulatkan, dihitung proporsional, atau memakai aturan lain? | Jangan menetapkan rumus tarif otomatis untuk jumlah kamar bukan kelipatan 10. |
| Subjek tagihan dan penanggung jawab | Apakah kewajiban dicatat per rumah/properti, akun warga, atau KK? Jika tarif berbasis properti, akun siapa yang ditautkan sebagai penanggung jawab tagihan? | Skema saat ini mensyaratkan akun pada setiap tagihan; keputusan ini dapat mengubah relasi dan batas duplikasi. |
| Tenggat bulanan | Kapan tagihan jatuh tempo, adakah masa tenggang, dan kapan dianggap menunggak? | `due_day` tersedia di model aturan, tetapi nilainya belum ditetapkan. |
| Pembayaran parsial | Apakah pembayaran sebagian diterima? Jika ya, bagaimana saldo sisa dan status tagihan ditentukan? | Jangan menganggap dukungan teknis pembayaran berulang sebagai persetujuan bisnis. |
| Pembayaran di muka | Apakah pembayaran boleh dialokasikan ke periode mendatang dan bagaimana alokasinya? | Pembayaran yang ada terkait ke satu tagihan; aturan alokasi belum ditetapkan. |
| Pergantian pemilik/penghuni | Siapa yang bertanggung jawab bila pergantian terjadi di tengah periode; adakah prorata atau aturan khusus? | Belum ada aturan masa berlaku penanggung jawab per periode. |
| Verifikasi dan bukti tunai | Apakah pencatatan dan tanda tangan petugas saat menerima uang cukup untuk status terverifikasi, atau baru diverifikasi setelah bendahara memeriksa buku dan setoran? Bagaimana menangani selisih setoran? | Tetapkan kapan status pembayaran berubah dan bukti apa yang perlu disimpan. |
| Bukti transfer | Apakah mutasi rekening merupakan bukti yang cukup, atau warga juga harus menyerahkan bukti transfer? Bagaimana menangani transfer yang belum dapat dicocokkan? | Tentukan data bukti, status menunggu, dan prosedur pencocokan. |
| Kategori pemasukan | Kategori pemasukan kas apa yang digunakan untuk pembayaran iuran? | Transaksi kas saat ini memerlukan kategori; pilihan dan keharusannya belum menjadi keputusan wawancara. |
| Waktu pengakuan sebagai kas RT | Untuk tunai, apakah kas diakui saat diterima petugas atau setelah disetor ke bank? Untuk transfer, apakah tanggal kas mengikuti dana masuk atau verifikasi bendahara? | Tentukan tanggal transaksi/rekening koran yang dipakai untuk rekonsiliasi. |

## Dampak ke skema dan fitur tujuan

Di repo tujuan sudah ada migrasi/model dasar iuran, tetapi belum ada service, controller, atau route API iuran. Karena itu, keputusan wawancara memberi dasar aturan bisnis, bukan bukti bahwa fitur sudah tersedia.

- `DueRule` saat ini menyimpan satu nominal dan `due_day`; belum memodelkan kategori tarif properti, jumlah kamar tersedia, atau rumus kos.
- `Due` mensyaratkan `user_id`, memiliki `property_id` opsional, menyimpan periode/nominal/tenggat, dan memiliki batas unik per akun, aturan, dan periode. `User` terhubung ke satu properti. Ini belum memutuskan apakah kewajiban harus dimiliki properti, akun, atau KK.
- `Property` hanya memiliki status `occupied`/`vacant`; belum ada tipe kos maupun jumlah kamar tersedia. Belum ada tabel/relasi KK atau data penghuni di skema tujuan yang diperiksa.
- `DuePayment` sudah memiliki metode, path bukti, status, pengirim, verifier, waktu verifikasi, dan tautan transaksi opsional. Struktur ini belum merepresentasikan secara khusus pencatatan buku/kartu, setoran tunai kolektif akhir bulan, atau rekonsiliasi setoran dengan catatan petugas.
- Transaksi kas memiliki kategori dan tanggal transaksi. Kategori iuran serta tanggal pengakuan kas masih menunggu konfirmasi.

Untuk Issue #11, keputusan tarif rumah kosong/dihuni, tarif dasar kos, dan periode bulanan dapat menjadi dasar aturan. Jangan mengaktifkan penerbitan otomatis untuk kos nonkelipatan 10 atau sebelum penanggung jawab tagihan dan tenggat diputuskan.

Untuk Issue #12, alur tunai dan transfer di atas menjadi dasar proses pencatatan. Sebelum menetapkan status final/rekonsiliasi kas, konfirmasikan kapan pembayaran tunai dianggap terverifikasi, bukti transfer yang diperlukan, penanganan selisih, serta waktu pengakuan kas. Pembayaran parsial dan di muka tetap ditunda sampai disetujui.

## Referensi Web-RT yang ditinjau

Web-RT adalah sumber baca untuk melihat pola implementasi, bukan sumber keputusan kebijakan. Model dan migrasi yang disebut di bagian sebelumnya adalah kondisi repo tujuan; file berikut adalah referensi Web-RT:

- Relasi akun/properti/penghuni: `app/Models/User.php`, `app/Models/Property.php`, `app/Models/Resident.php`, dan migrasi properti, kolom akun RT, serta penghuni.
- Aturan, tagihan, pembayaran, dan alurnya: `app/Models/DueRule.php`, `app/Models/Due.php`, `app/Models/DuePayment.php`, `app/Services/IuranService.php`, serta controller iuran admin dan warga.
- Rekonsiliasi transaksi: migrasi kategori transaksi dan transaksi.

## Langkah sebelum fitur diaktifkan

1. Konfirmasi pertanyaan terbuka di atas kepada Pak RT dan perbarui catatan tanpa data individu.
2. Turunkan aturan yang telah disetujui menjadi perubahan skema/API dan tes terfokus untuk Issue #11 dan #12.
3. Pastikan perilaku yang belum diputuskan tidak diaktifkan sebagai default atau dipakai untuk penagihan nyata.
4. Aktifkan route hanya setelah aturan terkait disetujui dan hasil tes diverifikasi.
