/* Kelola agenda */
"use strict";

crudPage({
  id: "agenda", title: "Kelola Agenda", kicker: "KALENDER LINGKUNGAN", subtitle: "Jadwal rapat, pelayanan, dan kegiatan bersama warga yang tampil pada Agenda RT.",
  endpoint: "/admin/agenda", noun: "Agenda", addLabel: "Tambah agenda", icon: "calendar", write: ["agenda.kelola"], search: true, paged: true,
  columns: [
    { h: "Waktu", cell: (r) => "<strong>" + fmtTgl(r.starts_at) + "</strong><small>" + fmtJam(r.starts_at) + (r.ends_at ? "–" + fmtJam(r.ends_at) : "") + "</small>" },
    { h: "Kegiatan", cell: (r) => "<strong>" + esc(r.title) + "</strong><small>" + esc(r.description || "") + "</small>" },
    { h: "Lokasi", cell: (r) => esc(r.location || "—") },
  ],
  fields: () => [
    { name: "title", label: "Nama kegiatan", required: true, max: 200 },
    { name: "starts_at", label: "Mulai", type: "datetime-local", required: true },
    { name: "ends_at", label: "Selesai", type: "datetime-local", validate: (v) => (v.ends_at && v.starts_at && v.ends_at < v.starts_at ? "Waktu selesai tidak boleh sebelum waktu mulai." : "") },
    { name: "location", label: "Lokasi", max: 200 },
    { name: "description", label: "Deskripsi", type: "textarea", rows: 4, max: 5000 },
  ],
  toValue: (n, r) => (n === "starts_at" || n === "ends_at" ? toLocalInput(r[n]) : r[n]),
});
