/* Kelola rumah dan kavling */
"use strict";

crudPage({
  id: "properti", title: "Data Rumah/Kavling", kicker: "DATA ADMINISTRASI", subtitle: "Daftar rumah/kavling beserta status terisi atau kosong. Hanya dapat dilihat pengurus berwenang.",
  endpoint: "/admin/properti", noun: "Rumah/kavling", addLabel: "Tambah rumah/kavling", icon: "location", write: ["properti.kelola"], search: true, paged: true,
  columns: [{ h: "Kode", cell: (r) => "<strong>" + esc(r.kode) + "</strong>" }, { h: "Alamat", cell: (r) => esc(r.alamat || "—") },
    { h: "Status", cell: (r) => badge(r.status === "occupied" ? "Terisi" : "Kosong", r.status === "occupied" ? "success" : "neutral") }, { h: "Catatan", cell: (r) => esc(r.catatan || "") }],
  fields: () => [
    { name: "kode", label: "Kode rumah/kavling", required: true, max: 50, placeholder: "Sesuai penomoran RT" }, { name: "alamat", label: "Alamat", max: 255 },
    { name: "status", label: "Status hunian", type: "select", required: true, blank: "Pilih status", options: [{ value: "occupied", label: "Terisi" }, { value: "vacant", label: "Kosong" }] },
    { name: "jumlah_kamar", label: "Jumlah seluruh kamar kos", type: "number", min: 1, help: "Isi untuk kos; kosongkan untuk rumah biasa atau kavling. Perubahan tarif berlaku bulan berikutnya." },
    { name: "catatan", label: "Catatan", type: "textarea", rows: 3, max: 2000 },
  ],
});
