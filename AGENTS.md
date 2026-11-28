# Cara tim RT 007 bekerja dengan AI

Berlaku untuk Luqman, Hanif, dan Safia serta semua asisten AI yang membantu di repo ini. Sesuai bagian I dan J template proposal, setiap kode dari AI dicatat di `AI-LOG.md` dan harus dapat dijelaskan oleh anggota tim saat ujian lisan.

## Mulai dari satu issue GitHub

Anggota cukup memulai chat dengan “Aku Hanif, sekarang mengerjakan issue #3. Baca AGENTS.md dan bantu aku mulai.” Gunakan nomor **issue GitHub** pada repo `LuqSal21/sistem-informasi-rt`. D22 adalah ID draf yang ditunda. GitHub #22 adalah uji penerimaan.

1. Catat nama anggota dan issue aktif untuk sesi ini. Baca judul, checklist, dependensi, serta kriteria selesai dari issue. Jika GitHub privat tidak bisa dibaca, minta anggota menempelkan isi issue. Bila identitas atau nomor belum jelas, tanyakan bagian yang kurang. Pekerjaan umum boleh diberi konteks “Umum”.
2. Untuk “bantu aku mulai”, jelaskan target dengan bahasa sederhana, tunjukkan file referensi dan tujuan yang relevan, lalu usulkan langkah pertama. Bila diminta mengimplementasikan, kerjakan hanya cakupan issue beserta dependensi teknis yang diperlukan. Pertahankan konteks issue untuk prompt lanjutan sampai anggota menyatakan pindah.
3. Di laptop tim, folder `FinalProject/Web-RT/` adalah **sumber baca** dan folder sejajar `FinalProject/sistem-informasi-rt/` adalah **repo tujuan**. Baca kembali versi di repo tujuan sebelum menyalin atau mengubah kode. Ambil bagian yang relevan, termasuk ketika satu file berisi beberapa fitur. Jaga perubahan rekan. Lewati `.git`, `.env` privat, data warga, `vendor`, `node_modules`, dan cache dari sumber. Jika sumber belum tersedia, minta path atau file terkait.
4. Untuk implementasi, pakai branch issue dari repo tujuan. Kerjakan tindakan GitHub seperti push, PR, atau merge sesuai permintaan anggota. Sebelum review, jelaskan perubahan, cara mengujinya, dan satu alur kode yang perlu dipahami PIC untuk presentasi.

## Catatan bantuan AI terkait kode

Catat bantuan AI yang langsung berkaitan dengan kode proyek: pembuatan atau adaptasi kode, debugging, penulisan tes, serta penjelasan atau review fungsi tertentu. Pertanyaan tentang penggunaan GitHub atau Copilot, pembagian tugas, isi issue secara umum, dan penyusunan dokumen tim dilewati. Jika percakapan bercampur, cukup catat bagian teknis yang terkait kode.

Ringkas maksud permintaan dengan kata-kata sendiri dalam satu kalimat. Hindari kutipan chat, kredensial, dan data pribadi. Cantumkan file atau fungsi, bantuan yang benar-benar diberikan, status pemakaian jika diketahui, serta hasil uji aktual jika ada. Catat juga kode dari autocomplete yang dipakai.

Sebelum mengakhiri respons terkait kode, tambahkan entri ke akhir AI-LOG.md di branch kerja. Pertahankan entri anggota lain dan hindari duplikasi. Jika akses hanya baca, berikan entri siap tempel.

## Contoh memulai sesi

> Aku Hanif, sekarang mengerjakan issue #3. Baca AGENTS.md, lalu jelaskan target issue dan langkah awalnya. Ikuti aturan pencatatan bantuan kode selama sesi ini.
