# Validasi dasar iuran — Issue #10

## Status catatan

Catatan ini memuat hasil wawancara dengan pihak RT pada dokumentasi 6 Desember 2026 beserta klarifikasi lanjutan mengenai penagihan kembali dan batas rekap pembayaran.

Issue #10 mencakup dokumentasi dan validasi aturan bisnis iuran. Hasilnya menjadi acuan untuk pembuatan tagihan pada Issue #11 serta pencatatan dan verifikasi pembayaran pada Issue #12. Issue #7 dan #8 tetap berada di luar lingkup pekerjaan ini.

Catatan ini tidak memuat data individu. Pertanyaan yang masih terbuka dicantumkan agar tim dapat mengonfirmasinya kepada pengurus RT sebelum menerapkan aturan terkait.

## Hasil wawancara dan klarifikasi

### 1. Tarif dan periode iuran rumah atau kavling

Iuran dihitung per bulan berdasarkan kondisi properti.

| Kondisi properti | Tarif per bulan |
| --- | --- |
| Kavling atau rumah kosong | Rp50.000 |
| Rumah dihuni pemilik | Rp100.000 |
| Rumah dihuni penyewa atau penghuni kontrak | Rp100.000 |

Tanggal jatuh tempo, masa tenggang, dan waktu suatu kewajiban mulai dianggap menunggak masih perlu dikonfirmasi. Dasar tarif di atas juga belum menentukan siapa yang dicatat sebagai penanggung jawab tagihan.

### 2. Dasar perhitungan iuran kos

Tarif kos adalah **Rp100.000 per bulan untuk setiap kelipatan 10 kamar**. Dasar perhitungannya adalah **seluruh kamar yang tersedia**, termasuk kamar yang sedang kosong.

Sebagai contoh, kos yang memiliki 20 kamar tersedia dikenai Rp200.000 per bulan meskipun hanya 12 kamar yang terisi. Jika kos hanya memiliki 12 kamar tersedia, perhitungan untuk 2 kamar di luar kelipatan 10 masih perlu dikonfirmasi.

Pengurus RT juga perlu mengonfirmasi apakah satu properti kos menerima satu tagihan dan siapa yang dicatat sebagai penanggung jawabnya.

### 3. Pembayaran tunai

1. Warga membayar iuran kepada petugas penarik iuran keliling.
2. Petugas mencatat pembayaran di Buku Iuran RT dan menandatangani Kartu Iuran RT milik warga.
3. Pada akhir bulan, petugas menyetorkan uang ke rekening bank RT dan menyerahkan Buku Iuran RT kepada bendahara.
4. Bendahara memeriksa buku dan memasukkan catatan pembayaran ke komputer.

Untuk penerapan di sistem, masih perlu dikonfirmasi kapan pembayaran tunai dapat ditandai terverifikasi dan kapan tagihan dinyatakan lunas. Bukti yang diperiksa pada tahap penerimaan oleh petugas dan tahap pemeriksaan oleh bendahara perlu mengikuti prosedur yang disepakati RT.

### 4. Pembayaran melalui transfer

1. Warga mentransfer iuran ke rekening bank RT dan memberi tahu bendahara.
2. Bendahara memeriksa mutasi rekening dan mencocokkan pembayaran dengan tagihan warga.
3. Bendahara mencatat hasil verifikasi.

Kewajiban warga untuk menyerahkan bukti transfer tambahan serta prosedur untuk transfer yang belum dapat dicocokkan masih perlu dikonfirmasi.

### 5. Penagihan kembali

Pada umumnya, iuran tetap ditagih kembali. Pelaksanaannya bersifat **kondisional**, dan **pengurus RT menentukan tindak lanjut untuk masing-masing kasus**.

Untuk Issue #11, penagihan kembali perlu mengacu pada catatan kewajiban dan periode yang bersangkutan. Tindak lanjut atas tagihan yang sudah tercatat tidak dengan sendirinya menimbulkan kewajiban kedua untuk periode yang sama.

### 6. Batas rekap pembayaran

**Rekap pembayaran yang tersedia baru sampai Juli.** Untuk periode mulai Agustus, status pembayaran warga perlu dicocokkan dengan rekap lanjutan atau dikonfirmasi kepada bendahara.

Ketiadaan data setelah Juli belum cukup untuk menyimpulkan bahwa warga menunggak. Pada saat memasukkan data historis, status pembayaran periode tersebut tetap belum terkonfirmasi sampai tersedia dasar pencatatannya.

Keputusan ini berlaku untuk rekap transaksi kas pada umumnya. Untuk konsistensi, penagihan iuran juga diperlakukan sama: meskipun data penagihan sebenarnya sudah berjalan sampai periode terbaru, status historisnya tetap dibatasi mengikuti rekap yang tersedia sampai Juli, sampai ada rekap lanjutan atau konfirmasi bendahara.

## Keputusan implementasi Issue #11 dari PIC

Untuk cakupan implementasi Issue #11, Safia menetapkan bahwa unit kewajiban adalah properti (per kavling) dan identitas akun warga disimpan sebagai penanggung jawab tagihan. Pengurus RT mengonfirmasi unit tagihan per properti ini sudah benar. Satu kombinasi properti dan periode hanya boleh memiliki satu tagihan. Pengurus memilih secara eksplisit satu akun warga yang terhubung ke properti saat menerbitkan tagihan; sistem tidak memilih akun otomatis.

Tanggal jatuh tempo dapat diisi manual saat tagihan dibuat atau dibiarkan kosong. Tagihan kos hanya diterbitkan otomatis bila jumlah kamar tersedia merupakan kelipatan 10; jumlah lain dilewati sampai aturan pembulatannya dikonfirmasi. Keputusan implementasi ini tidak mengubah catatan tarif dari wawancara dan tidak menyatakan bahwa aturan kos nonkelipatan telah disetujui.

## Keputusan implementasi Issue #12 dari PIC

Untuk cakupan kode Issue #12, bendahara mengonfirmasi bahwa iuran **tidak dapat dicicil**: satu tagihan hanya dapat dilunasi dengan satu pembayaran senilai sisa tagihan secara penuh. Laporan dengan nominal kurang dari sisa tagihan ditolak sejak pelaporan, begitu juga saat verifikasi. Laporan warga selalu pending sampai bendahara memeriksa mutasi rekening; laporan transfer warga wajib menyertakan bukti privat. Penolakan tidak mengurangi tagihan.

Pembayaran tunai dicatat manual oleh pengurus sebagai pending dan baru diverifikasi setelah bendahara mencocokkan Buku Iuran serta setoran. Saat verifikasi, pengurus boleh memilih kategori pemasukan untuk membuat transaksi kas terkait; pencatatan transaksi bersifat opsional dan memerlukan izin `transaksi.catat`. Tanggal transaksi kas mengikuti tanggal pembayaran.

Keputusan PIC ini membatasi implementasi teknis Issue #12 dan bukan konfirmasi kebijakan baru dari Pak RT di luar larangan cicilan yang sudah dikonfirmasi bendahara. Sistem tidak mencatat detail buku, setoran kolektif, atau selisih setoran; bendahara tetap melakukan rekonsiliasi berdasarkan dokumen operasional RT.

## Hal yang masih perlu dikonfirmasi kepada pengurus RT

| Topik | Pertanyaan untuk pengurus RT | Dampak terhadap sistem |
| --- | --- | --- |
| Kamar kos bukan kelipatan 10 | Bagaimana menghitung 1–9, 11–19, dan jumlah lain yang bukan kelipatan 10? Apakah sisa kamar dibulatkan, dihitung proporsional, atau memakai aturan lain? | Tetap jangan menerbitkan tagihan kos otomatis untuk jumlah kamar bukan kelipatan 10. |
| Tenggat bulanan | Kapan tagihan jatuh tempo, adakah masa tenggang, dan kapan dianggap menunggak? | `due_day` tersedia di model aturan, tetapi nilainya belum ditetapkan. |
| Pembayaran di muka | Apakah pembayaran boleh dialokasikan ke periode mendatang dan bagaimana alokasinya? | Pembayaran yang ada terkait ke satu tagihan; aturan alokasi belum ditetapkan. |
| Pergantian pemilik/penghuni | Siapa yang bertanggung jawab bila pergantian terjadi di tengah periode; adakah prorata atau aturan khusus? | Belum ada aturan masa berlaku penanggung jawab per periode. |
| Verifikasi dan bukti tunai | Keputusan implementasi PIC Issue #12: catatan tunai pending sampai bendahara mencocokkan Buku Iuran dan setoran. Bagaimana menangani selisih setoran? | Sistem tidak merepresentasikan setoran kolektif/selisih; prosedur penanganan selisih tetap perlu dikonfirmasi. |
| Bukti transfer | Keputusan implementasi PIC Issue #12: warga wajib mengunggah bukti privat; bendahara tetap mencocokkan mutasi rekening. Bagaimana menangani transfer yang belum dapat dicocokkan? | Laporan tetap pending sampai diverifikasi atau ditolak; prosedur eskalasi transfer belum ditetapkan. |
| Kategori pemasukan | Keputusan implementasi PIC Issue #12: pencatatan kas opsional dan memakai kategori pemasukan aktif yang dipilih saat verifikasi. | Bila kategori dipilih, pengurus harus memiliki izin `transaksi.catat`; pemilihan kategori tetap sesuai pengaturan kas RT. |
| Waktu pengakuan sebagai kas RT | Keputusan implementasi PIC Issue #12: tanggal transaksi kas mengikuti tanggal pembayaran. Apakah tanggal pembukuan RT perlu mengikuti tanggal setoran/verifikasi? | Kode memakai tanggal pembayaran sesuai keputusan PIC; konvensi pembukuan RT perlu dikonfirmasi. |

**Sudah dikonfirmasi (tidak lagi terbuka):**

- *Unit tagihan dan penanggung jawab* — iuran ditagih **per properti/kavling**; pengurus memilih akun warga terkait sebagai penanggung jawab. Lihat "Keputusan implementasi Issue #11 dari PIC".
- *Pembayaran sebagian/cicilan* — **tidak diperbolehkan**. Bendahara mengonfirmasi satu tagihan hanya dapat dilunasi sekaligus senilai sisa tagihan secara penuh.

## Dampak terhadap skema dan fitur

Repo tujuan menyediakan API penerbitan dan pembacaan tagihan untuk Issue #11 serta pencatatan dan verifikasi pembayaran untuk Issue #12. Implementasi memakai keputusan tarif hasil wawancara, keputusan unit properti dari PIC, dan larangan cicilan yang dikonfirmasi bendahara, yang dicatat terpisah di atas; catatan ini bukan konfirmasi bahwa seluruh pertanyaan bisnis sudah diputuskan (lihat tabel pertanyaan terbuka di atas untuk sisanya).

- `DueRule` menyimpan nominal rumah dihuni, rumah kosong, dan tarif per 10 kamar kos. Nominal tagihan disimpan sebagai snapshot pada `Due`.
- `Due` tetap menyimpan `user_id` sebagai akun penanggung jawab, sementara batas unik penerbitan menggunakan `property_id + period`. Service hanya menerima akun warga aktif yang memang terhubung ke properti tersebut.
- `Property` menyimpan `room_count` dan riwayat status/jumlah kamar per periode. `room_count` kosong menandai tarif rumah non-kos; jumlah kamar kos bukan kelipatan 10 atau data periode yang belum tersedia dilewati, tidak dibulatkan.
- Route admin menyediakan pengelolaan aturan, opsi properti/akun, daftar dan penerbitan tagihan. Route warga hanya menampilkan tagihan properti akun tersebut dan memberi pesan bila belum tersedia. Status tagihan dihitung dari pembayaran terverifikasi; tidak ada status "dibayar sebagian" karena cicilan tidak diperbolehkan.
- `DuePayment` memiliki metode, path bukti privat, status, pengirim, verifier, waktu verifikasi, dan tautan transaksi opsional. Validasi nominal mewajibkan jumlah persis sama dengan sisa tagihan, baik saat warga melapor maupun saat bendahara verifikasi; hanya pembayaran terverifikasi yang mengurangi sisa tagihan, laporan pending dan pembayaran ditolak tidak mengubahnya. Struktur ini belum merepresentasikan secara khusus pencatatan buku/kartu, setoran tunai kolektif akhir bulan, atau rekonsiliasi setoran dengan catatan petugas.
- Transaksi kas memiliki kategori dan tanggal transaksi. Saat verifikasi, kategori pemasukan opsional; bila dipilih, satu transaksi ditautkan ke pembayaran dan memakai tanggal pembayaran.

Untuk Issue #11, route penerbitan tersedia setelah aturan dan akun penanggung jawab dipilih pengurus. Tenggat diisi manual atau dibiarkan kosong. Tagihan kos nonkelipatan 10 tidak diterbitkan sampai aturan pembulatan dikonfirmasi.

Untuk Issue #12, pencatatan/verifikasi menerapkan keputusan implementasi PIC di atas, termasuk larangan cicilan. Alokasi pembayaran di muka, penanganan selisih setoran, dan prosedur untuk transfer yang belum dapat dicocokkan tetap belum ditetapkan dan tidak diaktifkan oleh implementasi.

### Acuan untuk Issue #11 — Pembuatan tagihan

- Gunakan tarif bulanan yang telah dikonfirmasi sesuai kondisi properti.
- Untuk kos, gunakan jumlah kamar tersedia. Perhitungan otomatis bagi jumlah kamar di luar kelipatan 10 menunggu konfirmasi RT.
- Sebelum penerbitan otomatis, pastikan unit tagihan, penanggung jawab, dan tenggat telah disepakati.
- Untuk penagihan kembali, ikuti keputusan pengurus RT pada kasus terkait dan periksa terlebih dahulu tagihan yang sudah tercatat untuk periode tersebut.

### Acuan untuk Issue #12 — Pencatatan dan verifikasi pembayaran

- Gunakan alur tunai dan transfer sesuai hasil wawancara.
- Untuk tunai, bedakan waktu warga membayar kepada petugas, waktu petugas menyetor, dan waktu bendahara memeriksa catatan.
- Untuk transfer, catat hasil pencocokan mutasi rekening dengan tagihan warga.
- Tetapkan status akhir pembayaran dan pencatatan kas setelah ketentuan bukti, verifikasi, penanganan selisih, dan waktu pengakuan kas dikonfirmasi.
- Pembayaran sebagian/cicilan tidak diperbolehkan; terapkan pembayaran di muka setelah aturan alokasinya disepakati.
- Saat memasukkan riwayat pembayaran, gunakan rekap yang tersedia sampai Juli. Untuk periode setelahnya, tunggu data lanjutan atau konfirmasi bendahara sebelum menetapkan status historis warga.

## Referensi Web-RT yang ditinjau

Repo Web-RT digunakan sebagai referensi pola implementasi. Keputusan mengenai tarif, penanggung jawab, pembayaran, dan penagihan tetap mengacu pada hasil validasi dengan pengurus RT.

- Relasi akun, properti, dan penghuni mencakup `app/Models/User.php`, `app/Models/Property.php`, `app/Models/Resident.php`, serta migrasi terkait.
- Aturan, tagihan, dan pembayaran mencakup `app/Models/DueRule.php`, `app/Models/Due.php`, `app/Models/DuePayment.php`, `app/Services/IuranService.php`, serta controller iuran admin dan warga.
- Pencatatan dan rekonsiliasi kas mengacu pada migrasi kategori transaksi dan transaksi.

## Langkah lanjutan

1. Konfirmasikan pertanyaan terbuka yang tersisa kepada pengurus RT/bendahara dan perbarui dokumen tanpa mencantumkan data individu.
2. Tinjau keputusan implementasi Issue #12 dengan bendahara, terutama penanganan selisih setoran dan transfer yang belum dapat dicocokkan.
3. Uji kasus yang memengaruhi kewajiban warga, termasuk penagihan kembali untuk periode yang sama dan pembacaan status historis setelah batas rekap Juli — berlaku baik untuk transaksi kas umum maupun penagihan iuran.
4. Pertahankan kos nonkelipatan 10 dan pembayaran di muka yang belum disetujui dalam keadaan tidak aktif.
5. Aktifkan fitur terkait setelah seluruh aturan bisnisnya disetujui dan hasil pengujiannya diverifikasi.
