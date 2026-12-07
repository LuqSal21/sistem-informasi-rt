/* Kelola akun pengguna */
"use strict";

{
  crudPage({
    id: "pengguna", title: "Akun Pengguna", kicker: "SISTEM", subtitle: "Akun dibuat oleh pengurus (tanpa pendaftaran mandiri). Akun tidak dihapus, hanya dinonaktifkan agar riwayat tetap utuh.",
    endpoint: "/admin/pengguna", noun: "Akun", addLabel: "Tambah akun", icon: "user", write: ["pengguna.kelola"], search: true, paged: true, noDelete: true,
    filter: { name: "peran", label: "Semua peran", options: [{ value: "warga", label: "Warga" }, { value: "ketua_rt", label: "Ketua RT" }, { value: "bendahara", label: "Bendahara" }, { value: "sekretaris", label: "Sekretaris" }, { value: "petugas", label: "Petugas" }] },
    async prepare() { return { opsi: (await Api.get("/admin/pengguna/opsi")).data }; },
    columns: [
      { h: "Nama", cell: (r) => "<strong>" + esc(r.nama) + "</strong><small>" + esc(r.email) + (r.telepon ? " • " + esc(r.telepon) : "") + "</small>" },
      { h: "Peran", cell: (r) => badge(r.peran_label, r.peran === "warga" ? "neutral" : "info") + (r.izin_tambahan.length ? "<small>+" + r.izin_tambahan.length + " izin tambahan</small>" : "") },
      { h: "Status", cell: (r) => yesNo(r.aktif, "Aktif", "Nonaktif") }, { h: "Login terakhir", cell: (r) => (r.login_terakhir ? fmtWaktu(r.login_terakhir) : "Belum pernah") },
    ],
    rowActions: (r, w) => (w ? iconBtn("pengguna-reset", "key", "Atur ulang kata sandi", 'data-id="' + r.id + '"') : ""),
    fields: (mode, row, ctx) => [
      { name: "nama", label: "Nama lengkap", required: true, max: 150 },
      { name: "email", label: "Email (wajib untuk pengurus)", type: "email", max: 150 },
      { name: "telepon", label: "Nomor telepon / HP", max: 16, pattern: "^[0-9+]{8,16}$", patternMsg: "Hanya angka (8–16 digit).", help: "Dapat dipakai untuk login." },
      { name: "peran", label: "Peran", type: "select", required: true, blank: "Pilih peran", options: ctx.opsi.peran.map((p) => ({ value: p.kode, label: p.label })), help: "Warga hanya mengakses area warga; peran lain hanya area pengurus." },
      { name: "izin_tambahan", label: "Izin tambahan (khusus pengurus)", type: "checkgroup", options: ctx.opsi.izin.map((i) => ({ value: i.kode, label: i.label })), help: "Izin dasar mengikuti peran (config/rt.php). Tambahkan izin lain bila diperlukan." },
      ...(mode === "create" ? [{ name: "password", label: "Kata sandi awal", type: "password", required: true, minLength: 8, max: 255, help: "Minimal 8 karakter. Sampaikan ke pemilik akun secara langsung." }] : []),
      { name: "aktif", label: "Akun aktif", type: "checkbox", value: true },
      { name: "property_id", label: "Rumah/kavling (wajib untuk warga)", type: "select", blank: "Pilih rumah/kavling", options: (ctx.opsi.properti || []).map((p) => ({ value: p.id, label: p.code })), hidden: !Auth.modul.properti },
    ],
  });
  Actions["pengguna-reset"] = (el) => {
    const u = App.data.res.data.find((x) => String(x.id) === el.dataset.id);
    const fields = [{ name: "password", label: "Kata sandi baru", type: "password", required: true, minLength: 8, max: 255 }];
    Modal.open(Modal.head("ATUR ULANG KATA SANDI", u.nama) + '<form data-form="pengguna-reset" data-id="' + u.id + '" novalidate><div class="facility-form"><div class="form-error" role="alert" hidden></div>' + formHTML(fields) +
      '<div class="complaint-privacy">' + icon("shield", 17) + " Semua sesi login akun ini akan diakhiri.</div></div>" +
      '<div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Batal</button><button class="btn btn-coral" type="submit">Atur ulang</button></div></form>', "complaint-modal");
  };
  Forms["pengguna-reset"] = async (form) => {
    const fields = [{ name: "password", label: "Kata sandi baru", type: "password", required: true, minLength: 8, max: 255 }];
    const ok = await submitForm(form, fields, (v) => Api.post("/admin/pengguna/" + form.dataset.id + "/reset-password", { password: v.password }));
    if (ok) { Modal.close(); toast("Kata sandi diatur ulang", "Sampaikan kata sandi baru kepada pemilik akun."); }
  };
}
