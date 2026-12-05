/* =========================================================================
   Area warga (login sebagai warga): Beranda Warga, Detail Keuangan,
   Agenda RT, Iuran Saya, Pengaduan Saya.
   ========================================================================= */
"use strict";

const hariIni = () => isoDate(new Date());
const todayStamp = () => new Date();

/* ------------------------- DETAIL TRANSAKSI (bersama) ----------------- */
function trxAmountCell(t) {
  return '<span class="' + (t.jenis === "income" ? "amount-in" : "amount-out") + '">' + (t.jenis === "income" ? "+" : "−") + rupiah(t.nominal) + "</span>";
}
const trxTypeBadge = (t) => badge(t.jenis_label, t.jenis === "income" ? "income" : "expense");

function trxDetailModal(t) {
  Modal.open(
    Modal.head("DETAIL TRANSAKSI", t.deskripsi) +
    '<div class="detail-amount ' + (t.jenis === "income" ? "is-income" : "") + '"><span>' + icon(t.jenis === "income" ? "download" : "receipt", 20) + "</span><div><small>" + t.jenis_label + "</small><strong>" + (t.jenis === "income" ? "+" : "−") + rupiah(t.nominal) + "</strong></div></div>" +
    '<dl class="detail-list"><div><dt>Tanggal</dt><dd>' + fmtTglPanjang(t.tanggal) + "</dd></div><div><dt>Kategori</dt><dd>" + esc(t.kategori ? t.kategori.nama : "—") + "</dd></div>" +
    "<div><dt>Deskripsi</dt><dd>" + esc(t.deskripsi) + "</dd></div>" + (t.dicatat_oleh ? "<div><dt>Dicatat oleh</dt><dd>" + esc(t.dicatat_oleh) + "</dd></div>" : "") +
    "<div><dt>Bukti</dt><dd>" + (t.bukti_url ? '<button class="text-link" data-action="open-file" data-url="' + esc(t.bukti_url) + '">Lihat bukti</button>' : t.ada_bukti ? "Tersedia (khusus pengurus)" : "Tidak dilampirkan") + "</dd></div></dl>" +
    '<div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>',
    "detail-modal"
  );
}
const trxRows = {};

/* ------------------------------ BERANDA ------------------------------- */
Pages["w-beranda"] = {
  title: "Beranda Warga",
  load: async () => ({ ...(await Api.get("/warga/beranda")) }),
  view(res) {
    const d = res.data;
    const u = Auth.user;
    const iu = d.iuran;
    const nextAgenda = d.agenda_terdekat[0];
    return (
      contentHeader("BERANDA WARGA", "Selamat datang, " + esc(u.nama.split(" ")[0]), "Ringkasan informasi lingkungan dan status layanan akun Anda.",
        '<button class="btn btn-coral" data-action="go" data-to="/warga/pengaduan">' + icon("plus", 16) + " Buat pengaduan</button>") +
      '<section class="panel profile-summary-card"><div class="avatar big">' + esc(Auth.initials()) + "</div><div><h3>" + esc(u.nama) + "</h3><p>" +
      [u.email, u.telepon].filter(Boolean).map(esc).join(" • ") + "</p></div><span class=\"badge success\"><i></i>" + esc(u.peran_label) + "</span></section>" +
      '<div class="metric-grid">' +
      (iu.tersedia
        ? metricCard("check", "Tagihan Lunas", iu.lunas + " / " + iu.jumlah_tagihan, "periode iuran", 0) + metricCard("clock", "Menunggak", iu.menunggak, iu.menunggak ? "perlu dibayarkan" : "tidak ada", 1) +
          metricCard("wallet", "Sisa Tagihan", rupiah(iu.total_sisa), "belum terbayar", 2)
        : metricCard("wallet", "Status Iuran", "Belum tersedia", esc(iu.pesan), 0)) +
      metricCard("calendar", "Agenda Terdekat", nextAgenda ? fmtTgl(nextAgenda.starts_at) : "—", nextAgenda ? esc(nextAgenda.title) : "belum ada agenda", 3) + "</div>" +
      '<div class="dashboard-grid two-col">' +
      '<section class="panel">' + panelHead("Pengumuman Terbaru", "Informasi resmi dari pengurus", '<button class="text-link" data-action="go" data-to="/pengumuman">Semua</button>') +
      (d.pengumuman_terbaru.length ? '<div class="list-plain">' + d.pengumuman_terbaru.map((p) =>
        '<button class="list-row" data-action="open-post" data-type="pengumuman" data-slug="' + esc(p.slug) + '"><span>' + icon("megaphone", 18) + "</span><div><strong>" + esc(p.title) + "</strong><small>" + fmtTgl(p.published_at) + "</small></div>" + icon("arrow", 14) + "</button>").join("") + "</div>"
        : emptyInline("megaphone", res.pesan.pengumuman, "Pengumuman akan tampil di sini setelah dipublikasikan pengurus.")) + "</section>" +
      '<section class="panel">' + panelHead("Agenda Terdekat", "Kegiatan yang akan datang", '<button class="text-link" data-action="go" data-to="/warga/agenda">Kalender</button>') +
      (d.agenda_terdekat.length ? '<div class="list-plain">' + d.agenda_terdekat.map((a) =>
        '<div class="list-row"><span>' + icon("calendar", 18) + "</span><div><strong>" + esc(a.title) + "</strong><small>" + fmtWaktu(a.starts_at) + (a.location ? " • " + esc(a.location) : "") + "</small></div></div>").join("") + "</div>"
        : emptyInline("calendar", res.pesan.agenda, "Agenda akan tampil setelah pengurus menambahkan jadwal.")) + "</section></div>"
    );
  },
};

/* ---------------------------- DETAIL KEUANGAN ------------------------- */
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
        '<button class="btn btn-white" data-action="go" data-to="/laporan-keuangan">Lihat ringkasan & grafik</button>') +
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
Actions["trx-detail"] = (el) => trxDetailModal(trxRows[el.dataset.id]);

/* ------------------------------ AGENDA RT ----------------------------- */
const cal = { y: new Date().getFullYear(), m: new Date().getMonth(), day: null };
const ymKey = () => cal.y + "-" + pad2(cal.m + 1);
function agendaItemHTML(a) {
  const t = parseDate(a.starts_at);
  return '<button class="agenda-item" data-action="agenda-detail" data-id="' + a.id + '"><div class="date-chip"><strong>' + pad2(t.getDate()) + "</strong><span>" + MONTHS[t.getMonth()].slice(0, 3).toUpperCase() + "</span></div><div><h4>" + esc(a.title) +
    "</h4><p>" + fmtJam(a.starts_at) + (a.ends_at ? "–" + fmtJam(a.ends_at) : "") + (a.location ? " • " + esc(a.location) : "") + "</p></div></button>";
}
Pages["w-agenda"] = {
  title: "Agenda RT",
  load: async () => (await Api.get("/warga/agenda", { bulan: ymKey(), per_page: 100 })).data,
  view(events) {
    const now = todayStamp();
    const byDay = {};
    events.forEach((e) => { const d = parseDate(e.starts_at).getDate(); byDay[d] = (byDay[d] || 0) + 1; });
    const daysInMonth = new Date(cal.y, cal.m + 1, 0).getDate();
    const prevDays = new Date(cal.y, cal.m, 0).getDate();
    const first = (new Date(cal.y, cal.m, 1).getDay() + 6) % 7;
    const isCurrent = cal.m === now.getMonth() && cal.y === now.getFullYear();
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const day = i - first + 1;
      if (day < 1) cells.push({ v: prevDays + day, cur: false });
      else if (day > daysInMonth) cells.push({ v: day - daysInMonth, cur: false });
      else cells.push({ v: day, cur: true });
    }
    const shown = cal.day ? events.filter((e) => parseDate(e.starts_at).getDate() === cal.day) : events;
    return (
      contentHeader("KALENDER LINGKUNGAN", "Agenda RT", "Jadwal rapat, pelayanan, dan kegiatan bersama warga " + RT.name + ".") +
      '<div class="calendar-layout"><section class="panel calendar-panel"><div class="calendar-head"><button data-action="cal-prev" aria-label="Bulan sebelumnya">&lsaquo;</button>' +
      "<div><h3>" + MONTHS[cal.m] + " " + cal.y + "</h3><p>" + (events.length ? events.length + " kegiatan terjadwal" : "Belum ada kegiatan terjadwal") + '</p></div><button data-action="cal-next" aria-label="Bulan berikutnya">&rsaquo;</button></div>' +
      '<div class="calendar-grid calendar-labels">' + ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => "<span>" + d + "</span>").join("") + "</div>" +
      '<div class="calendar-grid calendar-days">' + cells.map((c) => {
        const cls = (!c.cur ? "muted " : "") + (isCurrent && c.cur && c.v === now.getDate() ? "today-day " : "") + (c.cur && byDay[c.v] ? "has-event " : "") + (c.cur && cal.day === c.v ? "selected-day" : "");
        return '<button class="' + cls + '"' + (c.cur ? ' data-action="cal-day" data-day="' + c.v + '"' : " disabled") + "><span>" + c.v + "</span></button>";
      }).join("") + "</div></section>" +
      '<aside class="panel agenda-side">' + panelHead(cal.day ? "Agenda tanggal " + cal.day + " " + MONTHS[cal.m] : "Agenda " + MONTHS[cal.m], events.length ? shown.length + " kegiatan" : "Belum ada agenda",
        cal.day ? '<button class="text-link" data-action="cal-day" data-day="0">Semua</button>' : "") +
      '<div class="agenda-timeline">' + (shown.length ? shown.map(agendaItemHTML).join("") : emptyInline("calendar", "Belum ada agenda.", "Agenda akan tampil setelah pengurus menambahkan jadwal.")) + "</div></aside></div>"
    );
  },
};
Actions["cal-prev"] = () => { cal.m -= 1; if (cal.m < 0) { cal.m = 11; cal.y -= 1; } cal.day = null; App.reload(); };
Actions["cal-next"] = () => { cal.m += 1; if (cal.m > 11) { cal.m = 0; cal.y += 1; } cal.day = null; App.reload(); };
Actions["cal-day"] = (el) => { const d = +el.dataset.day; cal.day = d && cal.day !== d ? d : null; App.redraw(); };
Actions["agenda-detail"] = (el) => {
  const a = App.data.find((x) => String(x.id) === el.dataset.id);
  if (!a) return;
  Modal.open(Modal.head("AGENDA RT", a.title) + '<dl class="detail-list"><div><dt>Waktu</dt><dd>' + fmtTglPanjang(a.starts_at) + ", " + fmtJam(a.starts_at) + (a.ends_at ? " – " + fmtJam(a.ends_at) : "") + "</dd></div>" +
    "<div><dt>Lokasi</dt><dd>" + esc(a.location || "—") + "</dd></div><div><dt>Keterangan</dt><dd>" + esc(a.description || "—") + "</dd></div></dl>" +
    '<div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>', "detail-modal");
};

/* ------------------------------ IURAN SAYA ---------------------------- */
const METODE = [{ value: "tunai", label: "Tunai" }, { value: "transfer", label: "Transfer bank" }, { value: "qris", label: "QRIS" }, { value: "lainnya", label: "Lainnya" }];
Pages["w-iuran"] = {
  title: "Iuran Saya",
  load: async () => ({ ...(await Api.get("/warga/iuran")) }),
  view(res) {
    const d = res.data;
    const iu = d.ringkasan;
    return (
      contentHeader("IURAN WARGA", "Iuran Saya", "Pantau status dan riwayat pembayaran iuran keluarga Anda. Status hanya berasal dari pembayaran yang telah diverifikasi bendahara.") +
      '<div class="dues-overview"><article class="dues-primary"><div><span>Status iuran</span><strong>' + (iu.tersedia ? (iu.total_sisa ? rupiah(iu.total_sisa) : "Semua lunas") : "Belum tersedia") + "</strong><p>" +
      (iu.tersedia ? (iu.total_sisa ? "sisa tagihan yang belum terbayar" : "tidak ada tagihan tertunggak") : esc(iu.pesan)) + "</p></div>" +
      '<div class="progress-ring"><strong>' + (iu.tersedia ? iu.lunas + "/" + iu.jumlah_tagihan : "—") + "</strong><span>lunas</span></div></article>" +
      duesStat("check", "Periode lunas", iu.tersedia ? iu.lunas : "—") + duesStat("clock", "Menunggak", iu.tersedia ? iu.menunggak : "—") + duesStat("wallet", "Jumlah tagihan", iu.tersedia ? iu.jumlah_tagihan : "—") + "</div>" +
      (d.aturan.length ? '<section class="panel rule-panel">' + panelHead("Aturan Iuran Berlaku", "Ditetapkan pengurus bersama bendahara") + '<div class="rule-list">' + d.aturan.map((r) =>
        "<article><strong>" + esc(r.nama) + "</strong><b>" + rupiah(r.nominal) + "</b><small>" + (r.tanggal_tenggat ? "Jatuh tempo tanggal " + r.tanggal_tenggat + " setiap bulan" : "Tanpa tenggat tetap") + "</small>" + (r.keterangan ? "<p>" + esc(r.keterangan) + "</p>" : "") + "</article>").join("") + "</div></section>" : "") +
      '<section class="panel dues-table-panel">' + panelHead("Tagihan & Riwayat Pembayaran", "Pembayaran mengikuti ketentuan bendahara; laporkan pembayaran agar diverifikasi pengurus") +
      table([
        { h: "Periode", cell: (t) => "<strong>" + bulanPanjang(t.periode) + "</strong><small>" + esc(t.aturan ? t.aturan.nama : "") + "</small>" },
        { h: "Nominal", cls: "num", cell: (t) => rupiah(t.nominal) },
        { h: "Dibayar", cls: "num", cell: (t) => rupiah(t.dibayar) },
        { h: "Sisa", cls: "num", cell: (t) => rupiah(t.sisa) },
        { h: "Tenggat", cell: (t) => fmtTgl(t.tenggat) },
        { h: "Status", cell: (t) => statusBadge("due", t.status) + (t.ada_pembayaran_menunggu ? "<small>Ada pembayaran menunggu verifikasi</small>" : "") },
        { h: "", cls: "act", cell: (t) => (t.sisa > 0 ? '<button class="btn btn-navy btn-sm" data-action="iuran-lapor" data-id="' + t.id + '">Lapor bayar</button> ' : "") + iconBtn("iuran-riwayat", "list", "Riwayat pembayaran", 'data-id="' + t.id + '"') },
      ], d.tagihan, emptyInline("wallet", res.pesan || "Belum ada data iuran.", "Tagihan akan tampil setelah bendahara membuat tagihan untuk akun Anda.")) + "</section>"
    );
  },
};
const bulanPanjang = (ym) => { const [y, m] = ym.split("-"); return MONTHS[+m - 1] + " " + y; };
function duesStat(ic, label, value) { return '<article class="dues-stat">' + icon(ic, 21) + "<span>" + label + "</span><strong>" + value + "</strong></article>"; }

const laporFields = (sisa) => [
  { name: "nominal", label: "Nominal dibayar (Rp)", type: "number", required: true, min: 1, maxValue: sisa, value: sisa, help: "Maksimal sisa tagihan: " + rupiah(sisa) + "." },
  { name: "tanggal_bayar", label: "Tanggal pembayaran", type: "date", required: true, value: hariIni(), maxValue: hariIni(), validate: (v) => (v.tanggal_bayar > hariIni() ? "Tanggal tidak boleh di masa depan." : "") },
  { name: "metode", label: "Metode pembayaran", type: "select", options: METODE, blank: false, value: "tunai" },
  { name: "referensi", label: "Catatan / nomor referensi", max: 150, help: "Opsional, mis. nomor transfer." },
  { name: "bukti", label: "Bukti pembayaran", type: "file", accept: "image/jpeg,image/png,application/pdf", mime: ["image/jpeg", "image/png", "application/pdf"], maxSizeKb: 4096, help: "Opsional. JPG, PNG, atau PDF, maksimal 4 MB." },
];
Actions["iuran-lapor"] = (el) => {
  const t = App.data.data.tagihan.find((x) => String(x.id) === el.dataset.id);
  Modal.open(Modal.head("LAPOR PEMBAYARAN", "Iuran " + bulanPanjang(t.periode)) +
    '<form data-form="iuran-lapor" data-id="' + t.id + '" novalidate><div class="facility-form"><div class="form-error" role="alert" hidden></div>' + formHTML(laporFields(t.sisa)) +
    '<div class="complaint-privacy">' + icon("shield", 17) + " Pembayaran akan berstatus “Menunggu verifikasi” sampai dikonfirmasi bendahara.</div></div>" +
    '<div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Batal</button><button class="btn btn-coral" type="submit">Kirim laporan</button></div></form>');
};
Forms["iuran-lapor"] = async (form) => {
  const t = App.data.data.tagihan.find((x) => String(x.id) === form.dataset.id);
  const fields = laporFields(t.sisa);
  const ok = await submitForm(form, fields, (v) => {
    const { body } = buildBody(fields, v);
    return Api.post("/warga/iuran/" + t.id + "/pembayaran", body.append ? body : { nominal: body.nominal, tanggal_bayar: body.tanggal_bayar, metode: body.metode, referensi: body.referensi });
  });
  if (ok) { Modal.close(); toast("Pembayaran dilaporkan", "Menunggu verifikasi bendahara."); App.reload(true); }
};
Actions["iuran-riwayat"] = (el) => {
  const t = App.data.data.tagihan.find((x) => String(x.id) === el.dataset.id);
  Modal.open(Modal.head("RIWAYAT PEMBAYARAN", "Iuran " + bulanPanjang(t.periode)) +
    (t.pembayaran.length ? '<div class="facility-form">' + table([
      { h: "Tanggal", cell: (p) => fmtTgl(p.tanggal_bayar) }, { h: "Nominal", cls: "num", cell: (p) => rupiah(p.nominal) },
      { h: "Metode", cell: (p) => esc(p.metode) }, { h: "Status", cell: (p) => statusBadge("payment", p.status) + (p.alasan_penolakan ? "<small>" + esc(p.alasan_penolakan) + "</small>" : "") },
    ], t.pembayaran) + "</div>" : '<div class="facility-form">' + emptyInline("wallet", "Belum ada pembayaran tercatat.", "") + "</div>") +
    '<div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>', "facility-modal rt-wide");
};

/* ---------------------------- PENGADUAN SAYA -------------------------- */
const pgState = { status: "", q: "" };
function pgRowsFiltered(list) {
  return list.filter((c) => (!pgState.status || c.status === pgState.status) && (!pgState.q || (c.subjek + " " + c.isi).toLowerCase().includes(pgState.q.toLowerCase())));
}
function pgListHTML(list) {
  const rows = pgRowsFiltered(list);
  return table([
    { h: "Tanggal", cell: (c) => fmtTgl(c.dibuat_pada) },
    { h: "Pengaduan", cell: (c) => "<strong>" + esc(c.subjek) + "</strong><small>" + esc(c.kategori) + "</small>" },
    { h: "Status", cell: (c) => statusBadge("complaint", c.status) },
    { h: "", cls: "act", cell: (c) => iconBtn("pg-detail", "eye", "Lihat detail", 'data-id="' + c.id + '"') },
  ], rows, emptyInline("message", list.length ? "Tidak ada pengaduan pada filter ini." : "Belum ada pengaduan.", list.length ? "" : "Pengaduan yang Anda kirim akan tampil di sini beserta status tindak lanjutnya."));
}
Pages["w-pengaduan"] = {
  title: "Pengaduan Saya",
  load: async () => ({ ...(await Api.get("/warga/pengaduan", { per_page: 100 })) }),
  view(res) {
    const list = res.data;
    const n = (s) => list.filter((c) => c.status === s).length;
    return (
      contentHeader("LAYANAN WARGA", "Pengaduan Saya", "Sampaikan kendala lingkungan dan pantau proses tindak lanjutnya.",
        '<button class="btn btn-coral" data-action="pg-new">' + icon("plus", 16) + " Buat pengaduan</button>") +
      '<div class="complaint-metrics citizen">' +
      ["message|Total Pengaduan|" + list.length + "|dikirim", "clock|Menunggu|" + n("submitted") + "|perlu ditinjau", "edit|Diproses|" + n("in_review") + "|sedang ditangani"].map((s) => {
        const [ic, l, v, note] = s.split("|");
        return "<article><span>" + icon(ic, 19) + "</span><div><p>" + l + "</p><strong>" + v + "</strong><small>" + note + "</small></div></article>";
      }).join("") + "</div>" +
      '<section class="panel complaint-panel"><div class="transaction-heading"><div><h3>Riwayat Pengaduan</h3><p>Status diperbarui oleh pengurus RT</p></div><div class="table-filters">' +
      '<label class="search-box">' + icon("search", 16) + '<input data-input="pg-search" placeholder="Cari pengaduan..." value="' + esc(pgState.q) + '" aria-label="Cari pengaduan" /></label>' +
      '<select data-change="pg-status" aria-label="Filter status"><option value="">Semua status</option>' + Object.entries(STATUS.complaint).map(([k, v]) => '<option value="' + k + '"' + (pgState.status === k ? " selected" : "") + ">" + v[0] + "</option>").join("") + "</select></div></div>" +
      '<div id="pg-list">' + pgListHTML(list) + "</div>" +
      '<div class="complaint-help">' + icon("shield", 18) + "<p>Identitas pelapor hanya dapat dilihat oleh pengurus dan tidak ditampilkan kepada warga lain.</p></div></section>"
    );
  },
};
Actions["pg-search"] = debounce((el) => { pgState.q = el.value.trim(); App.region("pg-list", pgListHTML(App.data.data)); }, 250);
Actions["pg-status"] = (el) => { pgState.status = el.value; App.region("pg-list", pgListHTML(App.data.data)); };
Actions["pg-detail"] = (el) => {
  const c = App.data.data.find((x) => String(x.id) === el.dataset.id);
  Modal.open(Modal.head("PENGADUAN • " + c.kategori.toUpperCase(), c.subjek) +
    '<div class="facility-form"><div class="pg-status-row">' + statusBadge("complaint", c.status) + "<small>Dikirim " + fmtWaktu(c.dibuat_pada) + "</small></div>" +
    '<div class="pg-text">' + paragraphs(c.isi) + "</div>" +
    (c.tanggapan ? '<div class="pg-response"><strong>Tanggapan pengurus' + (c.ditanggapi_oleh ? " (" + esc(c.ditanggapi_oleh) + ")" : "") + "</strong>" + paragraphs(c.tanggapan) + "<small>" + fmtWaktu(c.ditanggapi_pada) + "</small></div>"
      : '<div class="pg-response empty"><strong>Belum ada tanggapan</strong><p>Pengurus akan segera meninjau laporan Anda.</p></div>') + "</div>" +
    '<div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>', "facility-modal");
};
const pgFields = (kategori) => [
  { name: "subjek", label: "Judul pengaduan", required: true, max: 200, placeholder: "Contoh: Lampu jalan tidak menyala" },
  { name: "kategori", label: "Kategori", type: "select", required: true, options: kategori.map((k) => ({ value: k, label: k.charAt(0).toUpperCase() + k.slice(1) })), blank: "Pilih kategori" },
  { name: "lokasi", label: "Lokasi kejadian", max: 150, placeholder: "Blok atau titik lokasi", noSend: true },
  { name: "isi", label: "Detail pengaduan", type: "textarea", required: true, max: 4800, rows: 5, placeholder: "Jelaskan kondisi yang ingin dilaporkan..." },
];
Actions["pg-new"] = () => {
  Modal.open(Modal.head("PENGADUAN LINGKUNGAN", "Buat pengaduan baru") +
    '<form data-form="pg-new" novalidate><div class="facility-form"><div class="form-error" role="alert" hidden></div>' + formHTML(pgFields(App.data.kategori)) +
    '<div class="complaint-privacy">' + icon("shield", 17) + " Identitas pelapor akan dijaga dan hanya dapat diakses pengurus.</div></div>" +
    '<div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Batal</button><button class="btn btn-coral" type="submit">Kirim pengaduan</button></div></form>');
};
Forms["pg-new"] = async (form) => {
  const fields = pgFields(App.data.kategori);
  const ok = await submitForm(form, fields, (v) => Api.post("/warga/pengaduan", {
    kategori: v.kategori, subjek: v.subjek, isi: (v.lokasi ? "Lokasi: " + v.lokasi + "\n\n" : "") + v.isi,
  }));
  if (ok) { Modal.close(); toast("Pengaduan berhasil dikirim", "Pengurus akan meninjau laporan Anda."); App.reload(true); }
};
