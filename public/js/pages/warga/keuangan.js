/* Detail keuangan warga */
"use strict";

{
  const finState = { dari: "", sampai: "", jenis: "", kategori_id: "", page: 1 };
  function finQuery() { return { ...finState, per_page: 10 }; }
  function finResultsHTML(res) {
    res.data.forEach((t) => { trxRows[t.id] = t; });
    const k = res.ringkasan;
    const sum = k && k.tersedia
      ? '<div class="report-metrics fin-sum">' + reportMetric("chart", "Pemasukan", rupiah(k.total_pemasukan), "periode terpilih") + reportMetric("receipt", "Pengeluaran", rupiah(k.total_pengeluaran), "periode terpilih") +
        reportMetric("wallet", "Saldo Kas", k.saldo !== null ? rupiah(k.saldo) : "—", k.saldo !== null ? "per akhir periode" : "saldo awal belum ditetapkan") + "</div>" : "";
    return sum +
      '<section class="panel transaction-panel">' + panelHead("Riwayat Transaksi", "Pemasukan dan pengeluaran yang telah tercatat resmi") +
      table([
        { h: "Tanggal", cell: (t) => "<strong>" + fmtTgl(t.tanggal) + "</strong>" },
        { h: "Deskripsi", cell: (t) => "<strong>" + esc(t.deskripsi) + "</strong><small>" + esc(t.kategori ? t.kategori.nama : "") + "</small>" },
        { h: "Jenis", cell: trxTypeBadge },
        { h: "Nominal", cls: "num", cell: trxAmountCell },
        { h: "", cls: "act", cell: (t) => iconBtn("trx-detail", "eye", "Lihat detail", 'data-id="' + t.id + '"') },
      ], res.data, emptyInline("receipt", res.pesan || "Tidak ada transaksi pada filter ini.", res.pesan ? "Saldo dan grafik tidak ditampilkan sebelum ada transaksi yang sah." : "Ubah rentang tanggal atau filter lain.")) +
      pagination(res.meta, "fin-page") + "</section>";
  }
  Pages["w-keuangan"] = {
    title: "Detail Keuangan",
    async load() {
      const [res, kat] = await Promise.all([Api.get("/warga/keuangan/transaksi", finQuery()), Api.get("/warga/keuangan/kategori")]);
      return { res, kategori: kat.data };
    },
    view({ res, kategori }) {
      return (
        contentHeader("TRANSPARANSI KAS", "Detail Keuangan", "Riwayat pemasukan dan pengeluaran kas RT. Hanya transaksi yang benar-benar terjadi yang ditampilkan.",
          Pages.laporan ? '<button class="btn btn-white" data-action="go" data-to="/laporan-keuangan">Lihat ringkasan & grafik</button>' : "") +
        '<form class="filter-bar fin-filter" data-form="fin-filter" novalidate>' +
        '<label>Dari tanggal<input type="date" name="dari" value="' + esc(finState.dari) + '" max="' + hariIni() + '" /></label>' +
        '<label>Sampai tanggal<input type="date" name="sampai" value="' + esc(finState.sampai) + '" max="' + hariIni() + '" /></label>' +
        '<label>Jenis<select name="jenis"><option value="">Semua</option><option value="income"' + (finState.jenis === "income" ? " selected" : "") + '>Pemasukan</option><option value="expense"' + (finState.jenis === "expense" ? " selected" : "") + ">Pengeluaran</option></select></label>" +
        '<label>Kategori<select name="kategori_id"><option value="">Semua</option>' + kategori.map((c) => '<option value="' + c.id + '"' + (String(c.id) === String(finState.kategori_id) ? " selected" : "") + ">" + esc(c.nama) + "</option>").join("") + "</select></label>" +
        '<button class="btn btn-navy" type="submit">Terapkan</button><button class="btn btn-white" type="button" data-action="fin-reset">Reset</button><p class="fld-error" id="fin-error" role="alert"></p></form>' +
        '<div id="fin-results">' + finResultsHTML(res) + "</div>"
      );
    },
  };
  async function refreshFin() {
    App.region("fin-results", loadingBlock());
    try { App.data.res = await Api.get("/warga/keuangan/transaksi", finQuery()); App.region("fin-results", finResultsHTML(App.data.res)); }
    catch (e) { App.region("fin-results", errorBlock(e.message)); }
  }
  Forms["fin-filter"] = (form) => {
    const v = { dari: form.elements.dari.value, sampai: form.elements.sampai.value, jenis: form.elements.jenis.value, kategori_id: form.elements.kategori_id.value };
    const err = document.getElementById("fin-error");
    if (v.dari && v.sampai && v.sampai < v.dari) { err.textContent = "Tanggal akhir tidak boleh sebelum tanggal awal."; return; }
    err.textContent = "";
    Object.assign(finState, v, { page: 1 });
    refreshFin();
  };
  Actions["fin-reset"] = () => { Object.assign(finState, { dari: "", sampai: "", jenis: "", kategori_id: "", page: 1 }); App.reload(); };
  Actions["fin-page"] = (el) => { finState.page = +el.dataset.page; refreshFin(); };
}
