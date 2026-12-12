/* Kelola struktur pengurus */
"use strict";

crudPage({
  id: "pengurus", title: "Struktur Pengurus", kicker: "PROFIL RT", subtitle: "Susunan pengurus yang tampil pada beranda dan halaman Tentang Kami. Hanya yang berstatus “Tampil” yang dipublikasikan.",
  endpoint: "/admin/pengurus", noun: "Pengurus", addLabel: "Tambah pengurus", icon: "users", write: ["konten.kelola"],
  columns: [
    { h: "Urutan", cell: (r) => r.sort_order }, { h: "Nama", cell: (r) => "<strong>" + esc(r.name) + "</strong>" }, { h: "Jabatan", cell: (r) => esc(r.position) },
    { h: "Foto", cell: (r) => (r.photo_url ? '<img class="thumb" src="' + esc(r.photo_url) + '" alt="" />' : "—") }, { h: "Status", cell: (r) => yesNo(r.is_published, "Tampil", "Disembunyikan") },
  ],
  fields: () => [
    { name: "name", label: "Nama lengkap", required: true, max: 150 }, { name: "position", label: "Jabatan", required: true, max: 100, placeholder: "Contoh: Ketua RT" },
    { name: "sort_order", label: "Urutan tampil", type: "number", required: true, min: 0, maxValue: 65000, value: 0, help: "Angka lebih kecil tampil lebih dulu." },
    { name: "is_published", label: "Tampilkan ke publik", type: "checkbox" }, imgField("Foto pengurus"),
    imgPositionField("photo_position", "4/3", "photo_url"),
  ],
  formNote: "Nama dan foto pengurus hanya dipublikasikan atas persetujuan yang bersangkutan.",
});
