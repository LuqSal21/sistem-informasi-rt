/* Kelola transaksi kas */
"use strict";

{
  const TRX_BUKTI = { name: "bukti", label: "Bukti transaksi", type: "file", accept: "image/jpeg,image/png,application/pdf", mime: ["image/jpeg", "image/png", "application/pdf"], maxSizeKb: 4096,
    help: "Opsional, lampirkan bila tersedia. Jangan mengunggah dokumen fiktif." };
  const JENIS_OPSI = [{ value: "income", label: "Pemasukan" }, { value: "expense", label: "Pengeluaran" }];

  const tx = { dari: "", sampai: "", jenis: "", kategori_id: "", q: "", page: 1 };
  const canTrx = () => Auth.can("transaksi.catat");
  function txResultsHTML(res) {
    res.data.forEach((t) => { trxRows[t.id] = t; });
    const k = res.ringkasan;
    const ubah = Auth.can("transaksi.ubah");
    return (k && k.tersedia
      ? '<div class="report-metrics fin-sum">' + reportMetric("chart", "Pemasukan", rupiah(k.total_pemasukan), "periode terpilih") + reportMetric("receipt", "Pengeluaran", rupiah(k.total_pengeluaran), "periode terpilih") +
        reportMetric("wallet", "Saldo Kas", k.saldo !== null ? rupiah(k.saldo) : "—", k.saldo !== null ? "per akhir periode" : "saldo awal belum ditetapkan") + "</div>" : "") +
      '<section class="panel transaction-panel">' + panelHead("Riwayat Transaksi", "Setiap perubahan tercatat pada jejak audit") +
      table([
        { h: "Tanggal", cell: (t) => "<strong>" + fmtTgl(t.tanggal) + "</strong>" },
        { h: "Deskripsi", cell: (t) => "<strong>" + esc(t.deskripsi) + "</strong><small>" + esc(t.kategori ? t.kategori.nama : "") + "</small>" },
        { h: "Jenis", cell: trxTypeBadge }, { h: "Nominal", cls: "num", cell: trxAmountCell },
        { h: "Dicatat oleh", cell: (t) => esc(t.dicatat_oleh || "—") },
        { h: "", cls: "act", cell: (t) => iconBtn("trx-detail", "eye", "Detail", 'data-id="' + t.id + '"') + (ubah ? iconBtn("trx-edit", "edit", "Ubah", 'data-id="' + t.id + '"') + iconBtn("trx-del", "trash", "Hapus", 'data-id="' + t.id + '"', true) : "") },
      ], res.data, emptyInline("receipt", res.pesan || "Belum ada data transaksi yang tersedia.", "Catat transaksi yang benar-benar telah terjadi.")) + pagination(res.meta, "tx-page") + "</section>";
  }
  Pages["a-transaksi"] = {
    title: "Transaksi Kas",
    async load() {
      const [res, kat] = await Promise.all([Api.get("/admin/keuangan/transaksi", { ...tx, per_page: 10 }), Api.get("/admin/keuangan/kategori")]);
      return { res, kategori: kat.data };
    },
    view({ res, kategori }) {
      return (
        contentHeader("KEUANGAN RT", "Transaksi Kas", "Catat pemasukan dan pengeluaran yang telah terjadi. Saldo dihitung otomatis dari transaksi.",
          canTrx() ? '<button class="btn btn-coral" data-action="tx-add">' + icon("plus", 16) + " Catat transaksi</button>" : "") +
        (!kategori.some((k) => k.aktif) ? '<div class="transparency-note warn">' + icon("shield", 22) + "<div><strong>Belum ada kategori transaksi</strong><p>Tambahkan kategori terlebih dahulu agar transaksi dapat dicatat.</p></div>" +
          (Auth.can("keuangan.atur") ? '<button class="btn btn-navy" data-action="go" data-to="/admin/kategori">Kelola kategori</button>' : "") + "</div>" : "") +
        '<form class="filter-bar fin-filter" data-form="tx-filter" novalidate>' +
        '<label>Dari<input type="date" name="dari" value="' + esc(tx.dari) + '" /></label><label>Sampai<input type="date" name="sampai" value="' + esc(tx.sampai) + '" /></label>' +
        '<label>Jenis<select name="jenis"><option value="">Semua</option>' + JENIS_OPSI.map((o) => '<option value="' + o.value + '"' + (tx.jenis === o.value ? " selected" : "") + ">" + o.label + "</option>").join("") + "</select></label>" +
        '<label>Kategori<select name="kategori_id"><option value="">Semua</option>' + kategori.map((c) => '<option value="' + c.id + '"' + (String(c.id) === String(tx.kategori_id) ? " selected" : "") + ">" + esc(c.nama) + "</option>").join("") + "</select></label>" +
        '<label>Cari<input name="q" value="' + esc(tx.q) + '" placeholder="Deskripsi…" /></label>' +
        '<button class="btn btn-navy" type="submit">Terapkan</button><button class="btn btn-white" type="button" data-action="tx-reset">Reset</button><p class="fld-error" id="tx-error" role="alert"></p></form>' +
        '<div id="tx-results">' + txResultsHTML(res) + "</div>"
      );
    },
  };
  async function refreshTx() {
    App.region("tx-results", loadingBlock());
    try { App.data.res = await Api.get("/admin/keuangan/transaksi", { ...tx, per_page: 10 }); App.region("tx-results", txResultsHTML(App.data.res)); }
    catch (e) { App.region("tx-results", errorBlock(e.message)); }
  }
  Forms["tx-filter"] = (form) => {
    const v = { dari: form.elements.dari.value, sampai: form.elements.sampai.value, jenis: form.elements.jenis.value, kategori_id: form.elements.kategori_id.value, q: form.elements.q.value.trim() };
    const err = document.getElementById("tx-error");
    if (v.dari && v.sampai && v.sampai < v.dari) { err.textContent = "Tanggal akhir tidak boleh sebelum tanggal awal."; return; }
    err.textContent = ""; Object.assign(tx, v, { page: 1 }); refreshTx();
  };
  Actions["tx-reset"] = () => { Object.assign(tx, { dari: "", sampai: "", jenis: "", kategori_id: "", q: "", page: 1 }); App.reload(); };
  Actions["tx-page"] = (el) => { tx.page = +el.dataset.page; refreshTx(); };

  const txFields = (mode, row, kategori) => {
    const jenis = row ? row.jenis : "";
    return [
      { name: "jenis", label: "Jenis transaksi", type: "select", required: true, options: JENIS_OPSI, blank: "Pilih jenis", change: "trx-jenis" },
      { name: "tanggal", label: "Tanggal terjadi", type: "date", required: true, maxValue: hariIni(), validate: (v) => (v.tanggal > hariIni() ? "Transaksi hanya boleh dicatat setelah benar-benar terjadi." : "") },
      { name: "kategori_id", label: "Kategori", type: "select", required: true, options: katOptions(kategori, jenis), blank: jenis ? "Pilih kategori" : "Pilih jenis terlebih dahulu" },
      { name: "nominal", label: "Nominal (Rp)", type: "number", required: true, min: 1, maxValue: 999999999999 },
      { name: "deskripsi", label: "Deskripsi", type: "textarea", rows: 3, required: true, max: 500 },
      { ...TRX_BUKTI, help: row && row.ada_bukti ? "Sudah ada bukti. Unggah berkas baru untuk menggantinya." : TRX_BUKTI.help },
      ...(row && row.ada_bukti ? [{ name: "hapus_bukti", label: "Hapus bukti yang terlampir", type: "checkbox" }] : []),
    ];
  };
  function txOpenForm(mode, row) {
    const kategori = App.data.kategori;
    const values = row ? { jenis: row.jenis, tanggal: row.tanggal, kategori_id: row.kategori ? row.kategori.id : "", nominal: row.nominal, deskripsi: row.deskripsi } : { tanggal: hariIni() };
    Modal.open(Modal.head(mode === "create" ? "INPUT TRANSAKSI" : "UBAH TRANSAKSI", mode === "create" ? "Catat pemasukan / pengeluaran" : "Ubah transaksi") +
      '<form data-form="tx-form" data-mode="' + mode + '" data-id="' + (row ? row.id : "") + '" novalidate><div class="facility-form"><div class="form-error" role="alert" hidden></div>' + formHTML(txFields(mode, row, kategori), values) +
      '<div class="complaint-privacy">' + icon("shield", 17) + " Hanya mencatat transaksi yang benar-benar telah terjadi dan disetujui bendahara.</div></div>" +
      '<div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Batal</button><button class="btn btn-coral" type="submit">Simpan transaksi</button></div></form>', "facility-modal rt-wide");
  }
  Actions["tx-add"] = () => txOpenForm("create", null);
  Actions["trx-edit"] = (el) => txOpenForm("edit", trxRows[el.dataset.id]);
  Actions["trx-jenis"] = (el) => {
    const sel = el.closest("form").querySelector('[name="kategori_id"]');
    const opts = katOptions(App.data.kategori, el.value);
    sel.innerHTML = '<option value="">' + (el.value ? (opts.length ? "Pilih kategori" : "Belum ada kategori aktif") : "Pilih jenis terlebih dahulu") + "</option>" + opts.map((o) => '<option value="' + o.value + '">' + esc(o.label) + "</option>").join("");
  };
  Forms["tx-form"] = async (form) => {
    const mode = form.dataset.mode;
    const row = mode === "edit" ? trxRows[form.dataset.id] : null;
    const fields = txFields(mode, row, App.data.kategori);
    let res;
    const ok = await submitForm(form, fields, async (v) => {
      const { body } = buildBody(fields, v);
      res = mode === "create" ? await Api.post("/admin/keuangan/transaksi", body) : await Api.request("PUT", "/admin/keuangan/transaksi/" + form.dataset.id, { body });
    });
    if (ok) { Modal.close(); toast("Transaksi disimpan", res.ringkasan && res.ringkasan.saldo !== null ? "Saldo kas sekarang " + rupiah(res.ringkasan.saldo) : "Ringkasan keuangan diperbarui."); App.reload(true); }
  };
  Actions["trx-del"] = async (el) => {
    const t = trxRows[el.dataset.id];
    if (!(await confirmBox({ title: "Hapus transaksi?", text: "“" + t.deskripsi + "” (" + rupiah(t.nominal) + ") akan dihapus dari ringkasan. Riwayatnya tetap tersimpan pada jejak audit.", confirmLabel: "Ya, hapus", danger: true }))) return;
    try { await Api.del("/admin/keuangan/transaksi/" + t.id); toast("Transaksi dihapus", "Saldo dihitung ulang otomatis."); App.reload(true); }
    catch (e) { toastError(e, "Tidak dapat menghapus"); }
  };
}
