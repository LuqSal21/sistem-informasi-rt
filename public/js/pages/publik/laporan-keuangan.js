/* Laporan keuangan publik dan grafik */
"use strict";

{
  const PALETTE = ["#172554", "#ff6b61", "#d9a441", "#668e7a", "#a9b1c6", "#7c5cbf", "#3b82a0", "#c0617a"];
  const bulanPendek = (ym) => { const [y, m] = ym.split("-"); return MONTHS[+m - 1].slice(0, 3) + " " + y.slice(2); };

  function barChartHTML(seri) {
    if (!seri || !seri.length) return emptyInline("chart", "Belum ada data transaksi yang tersedia.", "Grafik tidak menampilkan angka rekaan sesuai kebijakan data.");
    const max = Math.max(1, ...seri.flatMap((s) => [s.pemasukan, s.pengeluaran]));
    const ticks = [max, (max * 2) / 3, max / 3, 0].map((v) => compact(Math.round(v)));
    const h = (v) => Math.max(v ? 2 : 0, (v / max) * 100);
    return (
      '<div class="bar-chart"><div class="y-labels">' + ticks.map((t) => "<span>" + t + "</span>").join("") + "</div>" +
      '<div class="bars-area">' + [0, 33, 66].map((t) => '<div class="bar-grid" style="top:' + t + '%"></div>').join("") +
      seri.map((s) =>
        '<div class="bar-group"><div class="bars">' +
        '<div class="bar income-bar" style="height:' + h(s.pemasukan) + '%"><span>Pemasukan ' + rupiah(s.pemasukan) + "</span></div>" +
        '<div class="bar expense-bar" style="height:' + h(s.pengeluaran) + '%"><span>Pengeluaran ' + rupiah(s.pengeluaran) + "</span></div></div>" +
        "<label>" + bulanPendek(s.bulan) + "</label></div>").join("") +
      '</div><div class="chart-caption chart-legend"><span><i class="legend income"></i>Pemasukan</span><span><i class="legend expense"></i>Pengeluaran</span></div></div>'
    );
  }

  function donutHTML(items, label = "Total") {
    const total = items.reduce((a, b) => a + b.total, 0);
    if (!total) return emptyInline("more", "Belum ada data pengeluaran", "Distribusi akan tampil setelah ada transaksi pengeluaran.");
    let acc = 0;
    const stops = items.map((it, i) => {
      const from = acc; acc += (it.total / total) * 100;
      return PALETTE[i % PALETTE.length] + " " + from.toFixed(2) + "% " + acc.toFixed(2) + "%";
    }).join(", ");
    return (
      '<div class="donut-content"><div class="donut" style="background:conic-gradient(' + stops + ')"><div><span>' + label + "</span><strong>" + compact(total) + "</strong></div></div>" +
      '<div class="donut-legend">' + items.map((it, i) =>
        '<div><i style="background:' + PALETTE[i % PALETTE.length] + '"></i><span>' + esc(it.kategori) + "</span><strong>" + rupiah(it.total) + "</strong><b>" + Math.round((it.total / total) * 100) + "%</b></div>").join("") + "</div></div>"
    );
  }

  const lapFilter = { tahun: "", bulan: "" };
  function lapRange() {
    if (!lapFilter.tahun) return {};
    const y = +lapFilter.tahun;
    if (!lapFilter.bulan) return { dari: y + "-01-01", sampai: y + "-12-31" };
    const m = +lapFilter.bulan;
    return { dari: y + "-" + pad2(m) + "-01", sampai: isoDate(new Date(y, m, 0)) };
  }
  function periodLabel() {
    if (!lapFilter.tahun) return "Semua periode";
    return (lapFilter.bulan ? MONTHS[+lapFilter.bulan - 1] + " " : "Tahun ") + lapFilter.tahun;
  }
  function financeFilterBar(prefix) {
    const y = new Date().getFullYear();
    return '<div class="filter-bar"><div class="filter-period">' + icon("calendar", 18) + "<span>Periode laporan</span><strong>" + periodLabel() + "</strong></div>" +
      '<label>Tahun<select name="tahun"><option value="">Semua tahun</option>' + [0, 1, 2, 3].map((i) => '<option value="' + (y - i) + '"' + (String(y - i) === lapFilter.tahun ? " selected" : "") + ">" + (y - i) + "</option>").join("") + "</select></label>" +
      '<label>Bulan<select name="bulan"><option value="">Semua bulan</option>' + MONTHS.map((m, i) => '<option value="' + (i + 1) + '"' + (String(i + 1) === lapFilter.bulan ? " selected" : "") + ">" + m + "</option>").join("") + "</select></label>" +
      '<button class="btn btn-navy" data-action="' + prefix + '-filter">Terapkan filter</button></div>';
  }
  function financeSummaryHTML(k) {
    if (!k.tersedia) {
      return '<div class="report-metrics">' + reportMetric("chart", "Total Pemasukan", "—", "belum ada transaksi") + reportMetric("receipt", "Total Pengeluaran", "—", "belum ada transaksi") +
        reportMetric("wallet", "Saldo Kas", "—", "menunggu data") + reportMetric("more", "Saldo Awal", "—", "belum ditetapkan") + "</div>" +
        '<section class="panel" style="padding:0 22px 22px">' + emptyInline("chart", k.pesan, "Saldo dan grafik tidak ditampilkan sebelum ada transaksi yang sah.") + "</section>";
    }
    const pengeluaran = (k.per_kategori || []).filter((c) => c.jenis === "expense");
    return (
      '<div class="report-metrics">' +
      reportMetric("chart", "Total Pemasukan", rupiah(k.total_pemasukan), periodLabel()) +
      reportMetric("receipt", "Total Pengeluaran", rupiah(k.total_pengeluaran), periodLabel()) +
      reportMetric("wallet", "Saldo Kas", k.saldo !== null ? rupiah(k.saldo) : "—", k.saldo !== null ? "per akhir periode" : "saldo awal belum ditetapkan") +
      reportMetric("more", "Saldo Awal", k.saldo_awal !== null ? rupiah(k.saldo_awal) : "—", k.saldo_awal !== null ? "disepakati bendahara" : "belum ditetapkan") + "</div>" +
      (k.catatan ? '<p class="muted-note note-box">' + esc(k.catatan) + "</p>" : "") +
      '<div class="report-chart-grid"><section class="panel main-chart">' + panelHead("Perbandingan Arus Kas", "Pemasukan & pengeluaran per bulan") + '<div style="padding:0 22px 22px">' + barChartHTML(k.seri_bulanan) + "</div></section>" +
      '<section class="panel distribution">' + panelHead("Distribusi Pengeluaran", "Menurut kategori") + donutHTML(pengeluaran, "Total") + "</section></div>"
    );
  }

  Pages.laporan = {
    title: "Laporan Keuangan",
    load: async () => (await Api.get("/publik/keuangan/ringkasan", lapRange())).data,
    view(k) {
      const detail = Auth.isWarga() ? ["/warga/keuangan", "Lihat rincian transaksi"] : Auth.isAdmin() ? ["/admin/keuangan", "Buka transaksi kas"] : null;
      return (
        '<div class="public-report-shell"><div class="public-report-banner"><div><span>LAPORAN PUBLIK</span><h1>Transparansi Keuangan RT</h1><p>Ringkasan yang dapat diakses tanpa menampilkan informasi pribadi warga.</p></div>' +
        '<div class="public-access-badge">' + icon("eye", 17) + "<div><strong>Akses publik</strong><span>Tanpa login</span></div></div></div>" +
        '<div class="dashboard-content" id="lap-body">' + financeFilterBar("lap") + financeSummaryHTML(k) +
        '<div class="transparency-note">' + icon("shield", 24) + "<div><strong>Transparansi yang aman untuk seluruh warga</strong><p>Laporan ini hanya menampilkan ringkasan kas RT. Rincian transaksi tersedia bagi warga yang telah masuk; informasi pribadi tidak ditampilkan.</p></div>" +
        (detail ? '<button class="btn btn-navy" data-action="go" data-to="' + detail[0] + '">' + detail[1] + "</button>" : '<span>Rincian untuk warga terdaftar</span>') + "</div></div></div>"
      );
    },
  };
  Actions["lap-filter"] = () => {
    const body = document.getElementById("lap-body");
    lapFilter.tahun = body.querySelector('[name="tahun"]').value;
    lapFilter.bulan = lapFilter.tahun ? body.querySelector('[name="bulan"]').value : "";
    App.reload();
  };
}