/* Pencatatan, riwayat, verifikasi, dan penolakan pembayaran iuran */
"use strict";

const PembayaranAdmin = (() => {
  const fileUrl = (path) => window.RT_CONFIG.apiBase + path;

  function load() {
    return Api.get("/admin/iuran/pembayaran", { status: "pending", per_page: 50 });
  }

  function view(pend) {
    const w = canIuran();
    return '<section class="panel">' + panelHead("Pembayaran Menunggu Verifikasi", "Konfirmasi setelah menerima/memeriksa pembayaran dari warga") +
      table([
        { h: "Warga", cell: (p) => "<strong>" + esc(p.warga) + "</strong><small>" + bulanPanjang(p.periode) + "</small>" }, { h: "Nominal", cls: "num", cell: (p) => rupiah(p.nominal) },
        { h: "Tgl. bayar", cell: (p) => fmtTgl(p.tanggal_bayar) }, { h: "Metode", cell: (p) => esc(p.metode) + (p.referensi ? "<small>" + esc(p.referensi) + "</small>" : "") },
        { h: "Bukti", cell: (p) => (p.ada_bukti ? '<button class="text-link" data-action="open-file" data-url="' + esc(fileUrl("/admin/iuran/pembayaran/" + p.id + "/bukti")) + '">Lihat</button>' : "—") },
        { h: "", cls: "act", cell: (p) => (w ? '<button class="btn btn-navy btn-sm" data-action="iu-verif" data-id="' + p.id + '">Verifikasi</button> <button class="btn btn-white btn-sm" data-action="iu-tolak" data-id="' + p.id + '">Tolak</button>' : "") },
      ], pend.data, emptyInline("check", "Tidak ada pembayaran yang menunggu verifikasi.", "Laporan pembayaran dari warga akan muncul di sini.")) + "</section>";
  }

  const bayarFields = (t, kategori) => [
    { name: "nominal", label: "Nominal diterima (Rp)", type: "number", required: true, min: t.sisa, maxValue: t.sisa, value: t.sisa, help: "Pembayaran harus lunas: " + rupiah(t.sisa) + "." },
    { name: "tanggal_bayar", label: "Tanggal pembayaran", type: "date", required: true, maxValue: hariIni(), value: hariIni() },
    { name: "metode", label: "Metode", type: "select", options: METODE, blank: false, value: "tunai" },
    { name: "referensi", label: "Catatan / referensi", max: 150 },
    { name: "bukti", label: "Bukti pembayaran", type: "file", accept: "image/jpeg,image/png,application/pdf", mime: ["image/jpeg", "image/png", "application/pdf"], maxSizeKb: 4096, help: "Opsional." },
    { name: "langsung_verifikasi", label: "Langsung terverifikasi (pembayaran sudah Anda terima)", type: "checkbox", value: true },
    ...(Auth.can("transaksi.catat") ? [{ name: "kategori_id", label: "Catat juga sebagai pemasukan kas, kategori", type: "select", options: katOptions(kategori, "income"), blank: "Tidak dicatat ke kas",
      help: "Opsional. Hindari mencatat dua kali bila pemasukan ini sudah Anda input manual.",
      validate: (v) => (v.kategori_id && !v.langsung_verifikasi ? "Pencatatan ke kas hanya untuk pembayaran yang langsung terverifikasi." : "") }] : []),
  ];
  async function incomeCategories() {
    if (!Auth.can("transaksi.catat")) return [];
    try { return (await Api.get("/admin/keuangan/kategori")).data; } catch (e) { return []; }
  }
  Actions["iu-pay-batch"] = async (el) => {
    const t = TagihanAdmin.findDue(el.dataset.id);
    const kat = await incomeCategories();
    const fields = [
      { name: "nominal", label: "Total diterima (Rp)", type: "number", required: true, min: 1, value: t.sisa, help: "Melunasi periode terlama lebih dahulu. Setiap periode harus lunas." },
      { name: "tanggal_bayar", label: "Tanggal pembayaran", type: "date", required: true, maxValue: hariIni(), value: hariIni() },
      { name: "metode", label: "Metode", type: "select", options: [{ value: "tunai", label: "Tunai" }, { value: "transfer", label: "Transfer" }], blank: false, value: "tunai" },
      { name: "referensi", label: "Catatan / referensi", max: 150 },
      { name: "kategori_id", label: "Kategori pemasukan", type: "select", options: katOptions(kat, "income"), required: true, blank: "Pilih kategori" },
    ];
    App._batchIuran = { t, fields };
    Modal.open(Modal.head("CATAT PEMBAYARAN", t.warga ? t.warga.nama : "Iuran") + '<form data-form="iu-pay-batch" novalidate><div class="facility-form"><div class="form-error" role="alert" hidden></div>' + formHTML(fields) + '</div><div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Batal</button><button class="btn btn-coral" type="submit">Simpan pembayaran</button></div></form>', "facility-modal rt-wide");
  };
  Forms["iu-pay-batch"] = async (form) => {
    const { t, fields } = App._batchIuran;
    const ok = await submitForm(form, fields, (v) => Api.post("/admin/iuran/tagihan/" + t.id + "/pembayaran-beberapa", v));
    if (ok) { Modal.close(); toast("Pembayaran dicatat", "Periode terlama telah dilunasi."); App.reload(true); }
  };
  Actions["iu-pay"] = async (el) => {
    const t = TagihanAdmin.findDue(el.dataset.id);
    const kat = await incomeCategories();
    App._bayar = { t, kat };
    Modal.open(Modal.head("CATAT PEMBAYARAN", (t.warga ? t.warga.nama : "") + " • " + bulanPanjang(t.periode)) +
      '<form data-form="iu-pay" novalidate><div class="facility-form"><div class="form-error" role="alert" hidden></div>' + formHTML(bayarFields(t, kat)) + "</div>" +
      '<div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Batal</button><button class="btn btn-coral" type="submit">Simpan pembayaran</button></div></form>', "facility-modal rt-wide");
  };
  Forms["iu-pay"] = async (form) => {
    const { t, kat } = App._bayar;
    const fields = bayarFields(t, kat);
    const ok = await submitForm(form, fields, (v) => { const { body } = buildBody(fields, v); return Api.post("/admin/iuran/tagihan/" + t.id + "/pembayaran", body); });
    if (ok) { Modal.close(); toast("Pembayaran dicatat", "Status tagihan diperbarui."); App.reload(true); }
  };
  Actions["iu-hist"] = (el) => {
    const t = TagihanAdmin.findDue(el.dataset.id);
    Modal.open(Modal.head("RIWAYAT PEMBAYARAN", (t.warga ? t.warga.nama : "") + " • " + bulanPanjang(t.periode)) + '<div class="facility-form">' + table([
      { h: "Tanggal", cell: (p) => fmtTgl(p.tanggal_bayar) }, { h: "Nominal", cls: "num", cell: (p) => rupiah(p.nominal) }, { h: "Metode", cell: (p) => esc(p.metode) },
      { h: "Status", cell: (p) => statusBadge("payment", p.status) + (p.alasan_penolakan ? "<small>" + esc(p.alasan_penolakan) + "</small>" : "") },
      { h: "", cls: "act", cell: (p) => (canIuran() && p.status !== "rejected" ? '<button class="btn btn-white btn-sm" data-action="iu-tolak" data-id="' + p.id + '">' + (p.status === "verified" ? "Batalkan" : "Tolak") + "</button>" : "") },
    ], t.pembayaran, emptyInline("wallet", "Belum ada pembayaran tercatat.", "")) + '</div><div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>', "facility-modal rt-wide");
  };

  Actions["iu-verif"] = async (el) => {
    const p = App.data.pend.data.find((x) => String(x.id) === el.dataset.id);
    const kat = await incomeCategories();
    const fields = kat.length ? [{ name: "kategori_id", label: "Catat sebagai pemasukan kas, kategori", type: "select", options: katOptions(kat, "income"), blank: "Tidak dicatat ke kas", help: "Opsional." }] : [];
    App._verif = { p, fields };
    Modal.open(Modal.head("VERIFIKASI PEMBAYARAN", p.warga + " • " + bulanPanjang(p.periode)) + '<form data-form="iu-verif" novalidate><div class="facility-form"><p class="confirm-text">Konfirmasi bahwa pembayaran ' + rupiah(p.nominal) + " tanggal " + fmtTgl(p.tanggal_bayar) + " telah diterima.</p>" + formHTML(fields) + "</div>" +
      '<div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Batal</button><button class="btn btn-coral" type="submit">Verifikasi</button></div></form>', "complaint-modal");
  };
  Forms["iu-verif"] = async (form) => {
    const { p, fields } = App._verif;
    const ok = await submitForm(form, fields, (v) => Api.post("/admin/iuran/pembayaran/" + p.id + "/verifikasi", v.kategori_id ? { kategori_id: +v.kategori_id } : {}));
    if (ok) { Modal.close(); toast("Pembayaran diverifikasi", "Status tagihan diperbarui."); App.reload(true); }
  };
  const tolakFields = [{ name: "alasan", label: "Alasan", type: "textarea", rows: 3, required: true, max: 500, placeholder: "Contoh: nominal tidak sesuai bukti" }];
  Actions["iu-tolak"] = (el) => {
    App._tolakId = el.dataset.id;
    Modal.open(Modal.head("TOLAK / BATALKAN PEMBAYARAN", "Masukkan alasan") + '<form data-form="iu-tolak" novalidate><div class="facility-form"><div class="form-error" role="alert" hidden></div>' + formHTML(tolakFields) +
      '<div class="complaint-privacy">' + icon("shield", 17) + " Bila pembayaran sudah tercatat sebagai pemasukan kas, transaksinya ikut dibatalkan.</div></div>" +
      '<div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Batal</button><button class="btn btn-danger" type="submit">Tolak pembayaran</button></div></form>', "complaint-modal");
  };
  Forms["iu-tolak"] = async (form) => {
    const ok = await submitForm(form, tolakFields, (v) => Api.post("/admin/iuran/pembayaran/" + App._tolakId + "/tolak", { alasan: v.alasan }));
    if (ok) { Modal.close(); toast("Pembayaran ditolak", "Status tagihan dihitung ulang."); App.reload(true); }
  };

  return { load, view };
})();
