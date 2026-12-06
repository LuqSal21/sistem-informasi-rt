/* Kelola pengumuman */
"use strict";

crudPage(postCfg({
  id: "pengumuman", title: "Kelola Pengumuman",
  subtitle: "Kelola pengumuman resmi RT yang tampil bagi warga dan pengunjung.",
  endpoint: "/admin/pengumuman", noun: "Pengumuman", addLabel: "Buat pengumuman",
  columns: [{ h: "Berakhir", cell: (r) => fmtTgl(r.expires_at) }],
  fields: [
    { name: "expires_at", label: "Berlaku sampai", type: "datetime-local", help: "Opsional. Setelah lewat, pengumuman tidak ditampilkan lagi.", validate: (v) => (v.expires_at && new Date(v.expires_at) <= new Date() ? "Harus di masa depan." : "") },
    { name: "is_pinned", label: "Sematkan di urutan teratas", type: "checkbox" },
  ],
  toValue: (name, r) => (name === "expires_at" ? toLocalInput(r.expires_at) : r[name]),
}));
