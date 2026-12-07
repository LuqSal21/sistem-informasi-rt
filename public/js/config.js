/* =========================================================================
   Konfigurasi frontend. Ubah apiBase bila frontend dan API berbeda alamat,
   mis. "http://localhost:8000/api/v1" (lalu aktifkan CORS di Laravel).
   ========================================================================= */
"use strict";

window.RT_CONFIG = Object.assign({ apiBase: "/api/v1" }, window.RT_CONFIG || {});

/* Fakta statis yang bersumber langsung dari PRD (bukan data dummy). */
const RT = {
  name: "RT 007 RW 002",
  short: "RT 07",
  perumahan: "Perumahan Sukolilo Park Regency",
  kelurahan: "Kelurahan Keputih",
  kecamatan: "Kecamatan Sukolilo",
  kota: "Kota Surabaya",
  /* Cadangan tautan peta bila Ketua RT belum mengisi tautan resmi di Pengaturan. */
  maps: "https://www.google.com/maps/search/?api=1&query=Perumahan+Sukolilo+Park+Regency+Keputih+Sukolilo+Surabaya",
};

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

/* Slide Hero Banner: foto dari folder asset. Judul/teks slide pertama dapat
   ditimpa dari Pengaturan Konten (hero_judul, hero_teks, gambar hero). */
const HERO_SLIDES = [
  {
    eyebrow: "RT 007 RW 002 • SURABAYA",
    title: "Kenali lingkungan RT 007 RW 002 lebih dekat.",
    text: "Lingkungan yang aman, terbuka, dan saling peduli di " + RT.perumahan + " — " + RT.kelurahan + ", Surabaya.",
    image: "asset/HeroBanner1_TentangKami.jpg",
    action: "Kenali RT 007 RW 002", target: "/tentang",
    secondary: "Lihat Laporan Keuangan", secondaryTarget: "/laporan-keuangan",
  },
  {
    eyebrow: "TRANSPARANSI KEUANGAN",
    title: "Laporan kas yang terbuka, kepercayaan yang terjaga.",
    text: "Pantau pemasukan, pengeluaran, dan saldo kas RT melalui laporan yang ringkas, jelas, dan mudah dipahami.",
    image: "asset/HeroBanner2_LaporanKeuangan.jfif",
    action: "Lihat Laporan Keuangan", target: "/laporan-keuangan",
    secondary: "Fasilitas & Layanan", secondaryTarget: "/fasilitas",
  },
  {
    eyebrow: "FASILITAS & LAYANAN",
    title: "Sarana dan layanan untuk seluruh warga.",
    text: "Informasi fasilitas bersama, layanan keamanan, kebersihan, Posyandu, dan layanan administrasi warga.",
    image: "asset/HeroBanner3_FasilitasLayanan.jpg",
    action: "Lihat Fasilitas & Layanan", target: "/fasilitas",
    secondary: "Kenali RT 007 RW 002", secondaryTarget: "/tentang",
  },
];
