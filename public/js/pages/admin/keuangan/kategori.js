/* Kelola kategori transaksi */
"use strict";

crudPage({
  id: "kategori", title: "Kategori Transaksi", kicker: "KEUANGAN RT", subtitle: "Kategori pemasukan dan pengeluaran. Kategori yang sudah dipakai transaksi tidak dihapus, cukup dinonaktifkan.",
  endpoint: "/admin/keuangan/kategori", noun: "Kategori", addLabel: "Tambah kategori", icon: "list", write: ["keuangan.atur"],
  emptyHint: "Tambahkan kategori sebelum mencatat transaksi. Nama kategori dikonfirmasi bersama bendahara.",
  columns: [{ h: "Nama", cell: (r) => "<strong>" + esc(r.nama) + "</strong>" }, { h: "Jenis", cell: (r) => badge(r.jenis === "income" ? "Pemasukan" : "Pengeluaran", r.jenis) }, { h: "Status", cell: (r) => yesNo(r.aktif, "Aktif", "Nonaktif") }],
  fields: (mode) => [
    { name: "nama", label: "Nama kategori", required: true, max: 100 },
    { name: "jenis", label: "Jenis", type: "select", required: true, blank: "Pilih jenis", disabled: mode === "edit", options: [{ value: "income", label: "Pemasukan" }, { value: "expense", label: "Pengeluaran" }], help: mode === "edit" ? "Jenis tidak dapat diubah setelah dibuat." : "" },
    { name: "aktif", label: "Aktif (dapat dipilih pada transaksi baru)", type: "checkbox", value: true },
  ],
  extra: (v, mode) => (mode === "create" ? {} : {}),
});
