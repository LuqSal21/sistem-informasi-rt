/* Kelola data rumah/kavling */
"use strict";

const PROPERTI_STATUS = { occupied: "Berpenghuni", vacant: "Kosong" };

crudPage({
  id: "properti", title: "Data Rumah/Kavling", kicker: "DATA LINGKUNGAN", subtitle: "Kelola daftar kavling, status huni, dan jumlah kamar sebagai dasar penerbitan tagihan iuran per properti. Kavling yang belum punya akun warga tertaut tidak bisa diterbitkan tagihan iurannya — tautkan lewat menu Akun Pengguna.",
  endpoint: "/admin/properti", noun: "Rumah/kavling", addLabel: "Tambah kavling", icon: "location", write: ["properti.kelola"], search: true,
  filters: [
    { name: "status", label: "Semua status", options: Object.entries(PROPERTI_STATUS).map(([value, label]) => ({ value, label })) },
    { name: "akun", label: "Semua kavling", options: [{ value: "terkait", label: "Sudah terkait akun" }, { value: "belum", label: "Belum terkait akun" }] },
  ],
  columns: [
    { h: "Kode", cell: (r) => "<strong>" + esc(r.kode) + "</strong><small>" + esc(r.alamat || "") + "</small>" },
    { h: "Status", cell: (r) => PROPERTI_STATUS[r.status] || esc(r.status) },
    { h: "Jumlah kamar", cell: (r) => (r.jumlah_kamar ? r.jumlah_kamar : "—") },
    { h: "Akun warga", cell: (r) => (r.akun_tertaut > 0 ? badge(r.akun_tertaut + " akun tertaut", "success") : badge("Belum ada akun tertaut", "danger")) },
  ],
  fields: () => [
    { name: "kode", label: "Kode kavling", required: true, max: 50, placeholder: "Contoh: A-12" },
    { name: "alamat", label: "Alamat", max: 255 },
    { name: "status", label: "Status huni", type: "select", required: true, blank: false, options: Object.entries(PROPERTI_STATUS).map(([value, label]) => ({ value, label })), value: "occupied" },
    { name: "jumlah_kamar", label: "Jumlah kamar (khusus kos, kosongkan bila rumah/kavling kosong)", type: "number", min: 1, maxValue: 10000 },
    { name: "catatan", label: "Catatan", type: "textarea", rows: 3, max: 2000 },
  ],
  formNote: "Kosongkan jumlah kamar bila status kavling \"Kosong\" — tidak boleh diisi untuk status tersebut.",
});
