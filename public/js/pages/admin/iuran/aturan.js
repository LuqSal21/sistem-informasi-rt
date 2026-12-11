/* Kelola aturan iuran */
"use strict";

crudPage({
  id: "aturan", title: "Aturan Iuran", kicker: "IURAN WARGA", subtitle: "Nominal iuran per kondisi kavling. Isi hanya setelah dikonfirmasi bendahara/Ketua RT; sistem tidak menebak nilai iuran.",
  endpoint: "/admin/iuran/aturan", noun: "Aturan iuran", addLabel: "Tambah aturan", icon: "wallet", write: ["iuran.kelola"],
  columns: [{ h: "Nama", cell: (r) => "<strong>" + esc(r.nama) + "</strong><small>" + esc(r.keterangan || "") + "</small>" },
    { h: "Dihuni", cls: "num", cell: (r) => rupiah(r.nominal_dihuni) }, { h: "Kosong", cls: "num", cell: (r) => rupiah(r.nominal_kosong) },
    { h: "Per 10 kamar", cls: "num", cell: (r) => rupiah(r.nominal_per_10_kamar) }, { h: "Status", cell: (r) => yesNo(r.aktif, "Aktif", "Nonaktif") }],
  fields: () => [
    { name: "nama", label: "Nama iuran", required: true, max: 150, placeholder: "Contoh: Iuran bulanan" },
    { name: "nominal_dihuni", label: "Nominal rumah dihuni (Rp)", type: "number", required: true, min: 1, maxValue: 999999999999 },
    { name: "nominal_kosong", label: "Nominal kavling kosong (Rp)", type: "number", required: true, min: 1, maxValue: 999999999999 },
    { name: "nominal_per_10_kamar", label: "Nominal kos per 10 kamar (Rp)", type: "number", required: true, min: 1, maxValue: 999999999999 },
    { name: "keterangan", label: "Aturan / keterangan", type: "textarea", rows: 4, max: 5000, help: "Tampil kepada warga: perlakuan kavling kosong, pembayaran di muka, tunggakan, dll." },
    { name: "aktif", label: "Aktif (dapat dipakai membuat tagihan)", type: "checkbox", value: true },
  ],
  deleteText: () => "Aturan yang sudah dipakai tagihan tidak dapat dihapus; nonaktifkan saja.",
});
