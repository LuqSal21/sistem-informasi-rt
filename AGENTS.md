# Cara tim RT 007 bekerja dengan AI

Berlaku untuk Luqman, Hanif, dan Safia serta semua asisten AI yang membantu di repo ini. Sesuai bagian I dan J template proposal, setiap kode dari AI dicatat di `AI-LOG.md` dan harus dapat dijelaskan oleh anggota tim saat ujian lisan. Tim juga mencatat **setiap prompt proyek**, termasuk pertanyaan, revisi, debugging, dan review yang hanya menghasilkan penjelasan.

## Mulai dari satu issue GitHub

Anggota cukup memulai chat dengan “Aku Hanif, sekarang mengerjakan issue #3. Baca AGENTS.md dan bantu aku mulai.” Gunakan nomor **issue GitHub** pada repo `LuqSal21/sistem-informasi-rt`. D22 adalah ID draf yang ditunda. GitHub #22 adalah uji penerimaan.

1. Catat nama anggota dan issue aktif untuk sesi ini. Baca judul, checklist, dependensi, serta kriteria selesai dari issue. Jika GitHub privat tidak bisa dibaca, minta anggota menempelkan isi issue. Bila identitas atau nomor belum jelas, tanyakan bagian yang kurang. Pekerjaan umum boleh diberi konteks “Umum”.
2. Untuk “bantu aku mulai”, jelaskan target dengan bahasa sederhana, tunjukkan file referensi dan tujuan yang relevan, lalu usulkan langkah pertama. Bila diminta mengimplementasikan, kerjakan hanya cakupan issue beserta dependensi teknis yang diperlukan. Pertahankan konteks issue untuk prompt lanjutan sampai anggota menyatakan pindah.
3. Di laptop tim, folder `FinalProject/Web-RT/` adalah **sumber baca** dan folder sejajar `FinalProject/sistem-informasi-rt/` adalah **repo tujuan**. Baca kembali versi di repo tujuan sebelum menyalin atau mengubah kode. Ambil bagian yang relevan, termasuk ketika satu file berisi beberapa fitur. Jaga perubahan rekan. Lewati `.git`, `.env` privat, data warga, `vendor`, `node_modules`, dan cache dari sumber. Jika sumber belum tersedia, minta path atau file terkait.
4. Untuk implementasi, pakai branch issue dari repo tujuan. Kerjakan tindakan GitHub seperti push, PR, atau merge sesuai permintaan anggota. Sebelum review, jelaskan perubahan, cara mengujinya, dan satu alur kode yang perlu dipahami PIC untuk presentasi.

## Catat setiap prompt ke AI-LOG.md

- Setiap pesan pengguna yang berkaitan dengan proyek mendapat **satu entri** di `AI-LOG.md` pada root repo tujuan, di branch kerja yang sama. Berlaku sejak prompt pembuka. Catat juga koreksi singkat, ide yang ditolak, dan bantuan tanpa perubahan kode. Pakai format pada file log.
- Simpan teks prompt asli. Samarkan kata sandi, token dan data pribadi warga memakai `[disamarkan]`. Catat tanggal aktual, PIC, issue atau “Umum”, serta alat AI. Tambahkan model hanya jika diketahui.
- Sebelum mengakhiri respons, baca log terbaru, tambahkan hasil aktual untuk prompt itu, lalu cek bahwa entri tersimpan. Sebut file/fungsi dan keputusan pemakaian kode bila diketahui. Bedakan kode hasil AI, adaptasi kode lama, dan saran. Cantumkan pengujian yang benar-benar dijalankan. Jika adopsi atau pemeriksaan manusia masih menunggu, tulis demikian. PIC melengkapi keputusan setelah review.
- Tambahkan di akhir dan pertahankan entri orang lain. Saat melanjutkan proses yang terputus, periksa apakah **giliran percakapan yang sama** sudah tercatat. Jika dua branch bentrok di log, pertahankan entri kedua branch. Sertakan perubahan log saat commit pekerjaan issue.
- Jika akses hanya baca, berikan blok entri siap tempel dan beri tahu bahwa penyimpanan perlu dilakukan PIC. Untuk kode yang diterima lewat autocomplete atau chat lain, PIC mencatat bagian kode dan asalnya pada log, secara manual atau dengan meminta asisten editor menambahkannya. Jika tidak ada prompt tertulis, nyatakan “autocomplete”. Riwayat lama hanya diisi dari bukti yang tersedia.

## Coba pada chat pertama

> Aku [nama], sekarang mengerjakan issue #[nomor]. Baca AGENTS.md di sistem-informasi-rt. Jelaskan target issue dan file dari Web-RT yang relevan. Catat prompt ini dan setiap prompt lanjutanku ke AI-LOG.md. Untuk langkah pertama, cukup jelaskan rencananya.

Cek perubahan `AI-LOG.md` di Source Control setelah respons pertama. Jika belum ada, periksa apakah asisten membuka repo tujuan, dapat mengedit file, dan telah membaca brief ini.
