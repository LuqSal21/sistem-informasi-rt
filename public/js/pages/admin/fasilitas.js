/* Kelola fasilitas dan layanan */
"use strict";

crudPage({
  id: "fasilitas", title: "Fasilitas & Layanan", kicker: "SARANA LINGKUNGAN", subtitle: "Fasilitas lingkungan, layanan keamanan/kebersihan, Posyandu, kegiatan hari besar, dan prosedur layanan administrasi.",
  endpoint: "/admin/fasilitas", noun: "Fasilitas/layanan", addLabel: "Tambah fasilitas", icon: "home", write: ["konten.kelola"],
  columns: [
    { h: "Nama", cell: (r) => "<strong>" + esc(r.name) + "</strong><small>" + esc((r.description || "").slice(0, 80)) + "</small>" }, { h: "Jenis", cell: (r) => esc(FASILITAS_TIPE[r.type]) },
    { h: "Foto", cell: (r) => (r.photo_url ? '<img class="thumb" src="' + esc(r.photo_url) + '" alt="" />' : "—") }, { h: "Status", cell: (r) => yesNo(r.is_published, "Tampil", "Disembunyikan") },
  ],
  fields: () => [
    { name: "name", label: "Nama", required: true, max: 150, placeholder: "Contoh: Balai Warga" },
    { name: "type", label: "Jenis", type: "select", required: true, blank: "Pilih jenis", options: Object.entries(FASILITAS_TIPE).map(([value, label]) => ({ value, label })) },
    { name: "description", label: "Deskripsi", type: "textarea", rows: 4, max: 5000 },
    { name: "sort_order", label: "Urutan tampil", type: "number", required: true, min: 0, maxValue: 65000, value: 0 },
    { name: "is_published", label: "Tampilkan ke publik", type: "checkbox" }, imgField("Foto fasilitas"),
    imgPositionField("photo_position", "3/4", "photo_url"),
  ],
  formNote: "Gunakan foto asli dari lingkungan RT yang telah mendapat izin penggunaan.",
});
