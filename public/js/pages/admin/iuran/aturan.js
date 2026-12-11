/* Kelola aturan iuran */
"use strict";

crudPage({
  id: "aturan", title: "Aturan Iuran", kicker: "IURAN WARGA", subtitle: "Nominal dan tenggat iuran. Isi hanya setelah dikonfirmasi bendahara/Ketua RT; sistem tidak menebak nilai iuran.",
  endpoint: "/admin/iuran/aturan", noun: "Aturan iuran", addLabel: "Tambah aturan", icon: "wallet", write: ["iuran.kelola"],
  columns: [{ h: "Nama", cell: (r) => "<strong>" + esc(r.nama) + "</strong><small>" + esc(r.keterangan || "") + "</small>" }, { h: "Nominal", cls: "num", cell: (r) => rupiah(r.nominal) },
    { h: "Tenggat", cell: (r) => (r.tanggal_tenggat ? "Tanggal " + r.tanggal_tenggat : "—") }, { h: "Status", cell: (r) => yesNo(r.aktif, "Aktif", "Nonaktif") }],
  fields: () => [
    { name: "nama", label: "Nama iuran", required: true, max: 150, placeholder: "Contoh: Iuran bulanan" },
    { name: "nominal", label: "Nominal per periode (Rp)", type: "number", required: true, min: 1, maxValue: 999999999999 },
    { name: "tanggal_tenggat", label: "Tanggal jatuh tempo tiap bulan", type: "number", min: 1, maxValue: 31, help: "Opsional (1–31)." },
    { name: "keterangan", label: "Aturan / keterangan", type: "textarea", rows: 4, max: 5000, help: "Tampil kepada warga: perlakuan kavling kosong, pembayaran di muka, tunggakan, dll." },
    { name: "aktif", label: "Aktif (dapat dipakai membuat tagihan)", type: "checkbox", value: true },
  ],
  deleteText: () => "Aturan yang sudah dipakai tagihan tidak dapat dihapus; nonaktifkan saja.",
});
