/* Kelola data warga */
"use strict";

{
  const RE_NIK = "^[0-9]{16}$";
  crudPage({
    id: "warga", title: "Data Warga", kicker: "DATA ADMINISTRASI", subtitle: "Data administrasi warga untuk keperluan pengurus. NIK dan nomor KK tersimpan terenkripsi dan tidak pernah tampil ke publik.",
    endpoint: "/admin/warga", noun: "Data warga", addLabel: "Tambah data warga", icon: "family", write: ["warga.kelola"], search: true, paged: true,
    formNote: "Kumpulkan data seminimal mungkin. Pastikan pengelolaan data pribadi telah disetujui Ketua RT.",
    async prepare() {
      if (!(Auth.modul.properti && Auth.can("properti.kelola"))) return { properti: [] };
      try { return { properti: (await Api.get("/admin/properti", { per_page: 100 })).data }; } catch (e) { return { properti: [] }; }
    },
    beforeEdit: async (r) => (await Api.get("/admin/warga/" + r.id)).data,
    columns: [
      { h: "Nama", cell: (r) => "<strong>" + esc(r.nama_lengkap) + "</strong><small>" + esc(r.properti || "") + "</small>" }, { h: "NIK", cell: (r) => esc(r.nik || "—") },
      { h: "Tgl. lahir", cell: (r) => fmtTgl(r.tanggal_lahir) }, { h: "JK", cell: (r) => esc(r.jenis_kelamin || "—") },
      { h: "Hunian", cell: (r) => ({ owner: "Pemilik", tenant: "Penyewa", other: "Lainnya" }[r.status_hunian] || "—") }, { h: "Status", cell: (r) => yesNo(r.aktif, "Aktif", "Nonaktif") },
    ],
    fields: (mode, row, ctx) => [
      { name: "nama_lengkap", label: "Nama lengkap", required: true, max: 150 },
      { name: "nik", label: "NIK", max: 16, pattern: RE_NIK, patternMsg: "NIK harus 16 digit angka.", placeholder: "16 digit" },
      { name: "nomor_kk", label: "Nomor KK", max: 16, pattern: RE_NIK, patternMsg: "Nomor KK harus 16 digit angka.", placeholder: "16 digit" },
      { name: "tanggal_lahir", label: "Tanggal lahir", type: "date", maxValue: hariIni() },
      { name: "jenis_kelamin", label: "Jenis kelamin", type: "select", blank: "Pilih", options: [{ value: "L", label: "Laki-laki" }, { value: "P", label: "Perempuan" }] },
      { name: "hubungan_keluarga", label: "Hubungan keluarga", max: 30, placeholder: "Contoh: kepala keluarga" },
      { name: "status_hunian", label: "Status hunian", type: "select", blank: "Pilih", options: [{ value: "owner", label: "Pemilik" }, { value: "tenant", label: "Penyewa" }, { value: "other", label: "Lainnya" }] },
      { name: "property_id", label: "Rumah/kavling", type: "select", blank: "Tidak dikaitkan", hidden: !(ctx.properti && ctx.properti.length), options: (ctx.properti || []).map((p) => ({ value: p.id, label: p.kode })) },
      { name: "aktif", label: "Berdomisili aktif", type: "checkbox", value: true },
      { name: "catatan", label: "Catatan", type: "textarea", rows: 3, max: 2000 },
    ],
  });
}
