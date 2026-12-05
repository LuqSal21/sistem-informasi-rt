/* =========================================================================
   Halaman publik (tanpa login): Beranda, Laporan Keuangan, Tentang Kami,
   Pengumuman & Berita, Fasilitas & Layanan. Dapat dilihat semua peran.
   Sesuai PRD §10 tidak ada data contoh: data kosong → empty state.
   ========================================================================= */
"use strict";

/* ------------------------------ GRAFIK -------------------------------- */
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
    '</div><div class="chart-caption chart-legend"><span class="legend income">Pemasukan</span><span class="legend expense">Pengeluaran</span></div></div>'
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

/* ----------------------------- HERO BANNER ---------------------------- */
function heroSlides(hero) {
  const slides = HERO_SLIDES.map((s) => ({ ...s }));
  if (hero) {
    if (hero.judul) slides[0].title = hero.judul;
    if (hero.teks) slides[0].text = hero.teks;
    if (hero.gambar_url) slides[0].image = hero.gambar_url;
  }
  return slides;
}
function heroCopyHTML(slide) {
  return '<div class="photo-hero-eyebrow"><span></span>' + esc(slide.eyebrow) + "</div><h1>" + esc(slide.title) + "</h1><p>" + esc(slide.text) + "</p>" +
    '<div class="hero-actions"><button class="btn btn-coral btn-large" data-action="hero-action">' + esc(slide.action) + " " + icon("arrow", 17) + "</button>" +
    '<button class="btn photo-hero-secondary btn-large" data-action="hero-secondary">' + esc(slide.secondary) + "</button></div>";
}
function heroSliderHTML(slides) {
  const slide = slides[App.heroSlide];
  return (
    '<section class="photo-hero" aria-label="Sorotan informasi ' + RT.name + '">' +
    slides.map((s, i) => '<div class="photo-hero-bg' + (i === App.heroSlide ? " active" : "") + '" style="background-image:url(&quot;' + esc(s.image) + '&quot;)"></div>').join("") +
    '<div class="photo-hero-shade"></div><div class="container photo-hero-inner"><div class="photo-hero-copy" data-hero-copy>' + heroCopyHTML(slide) + "</div>" +
    '<div class="photo-hero-side"><span>SOROTAN</span><strong data-hero-index>' + pad2(App.heroSlide + 1) + "</strong><small>/ " + pad2(slides.length) + "</small></div></div>" +
    '<div class="container photo-hero-controls"><div class="hero-dots">' +
    slides.map((s, i) => '<button class="' + (i === App.heroSlide ? "active" : "") + '" data-action="hero-dot" data-index="' + i + '" aria-label="Tampilkan ' + esc(s.eyebrow) + '"></button>').join("") +
    '</div><div class="hero-arrows"><button data-action="hero-prev" aria-label="Banner sebelumnya">&lsaquo;</button><button data-action="hero-next" aria-label="Banner berikutnya">&rsaquo;</button></div></div></section>'
  );
}
function setHeroSlide(n) {
  const slides = App.heroSlidesList;
  const hero = document.querySelector(".photo-hero");
  if (!slides || !hero) return;
  App.heroSlide = ((n % slides.length) + slides.length) % slides.length;
  hero.querySelectorAll(".photo-hero-bg").forEach((el, i) => el.classList.toggle("active", i === App.heroSlide));
  const copy = hero.querySelector("[data-hero-copy]");
  copy.innerHTML = heroCopyHTML(slides[App.heroSlide]);
  copy.style.animation = "none"; void copy.offsetWidth; copy.style.animation = "";
  hero.querySelectorAll(".hero-dots button").forEach((el, i) => el.classList.toggle("active", i === App.heroSlide));
  const idx = hero.querySelector("[data-hero-index]");
  if (idx) idx.textContent = pad2(App.heroSlide + 1);
}
Actions["hero-dot"] = (el) => setHeroSlide(+el.dataset.index || 0);
Actions["hero-prev"] = () => setHeroSlide(App.heroSlide - 1);
Actions["hero-next"] = () => setHeroSlide(App.heroSlide + 1);
Actions["hero-action"] = () => App.go(App.heroSlidesList[App.heroSlide].target);
Actions["hero-secondary"] = () => App.go(App.heroSlidesList[App.heroSlide].secondaryTarget);

/* ----------------------------- KOMPONEN ------------------------------- */
function sectionHeading(eyebrow, title, text, action, to) {
  return '<div class="section-heading"><div><div class="eyebrow"><span></span>' + eyebrow + "</div><h2>" + title + "</h2><p>" + text + "</p></div>" +
    (action ? '<button class="text-link" data-action="go" data-to="' + to + '">' + action + " " + icon("arrow", 15) + "</button>" : "") + "</div>";
}
const initialsOf = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
function leaderPortrait(p, cls) {
  const ini = initialsOf(p.name);
  return '<div class="' + cls + '">' + (p.photo_url ? '<img src="' + esc(p.photo_url) + '" alt="' + esc(p.name) + '" />' : esc(ini)) + "</div>";
}
const postType = (t) => (t === "berita" ? "Berita" : "Pengumuman");
function postCard(p, i) {
  return '<article class="post-card">' + (p.cover_url ? '<img class="post-cover" src="' + esc(p.cover_url) + '" alt="" loading="lazy" />' : "") +
    '<span class="news-index">' + pad2(i + 1) + '</span><div class="card-meta"><span>' + postType(p._type) + "</span><time>" + fmtTgl(p.published_at) + "</time></div>" +
    "<h3>" + esc(p.title) + "</h3>" + (p.excerpt ? "<p>" + esc(p.excerpt) + "</p>" : "") +
    '<button class="text-link" data-action="open-post" data-type="' + p._type + '" data-slug="' + esc(p.slug) + '">Baca selengkapnya ' + icon("arrow", 15) + "</button></article>";
}

Actions["open-post"] = async (el) => {
  Modal.open(Modal.head(postType(el.dataset.type).toUpperCase(), "Memuat…") + '<div class="facility-form">' + loadingBlock() + "</div>", "facility-modal rt-wide");
  try {
    const p = (await Api.get("/publik/" + el.dataset.type + "/" + encodeURIComponent(el.dataset.slug))).data;
    Modal.open(
      Modal.head(postType(el.dataset.type).toUpperCase() + " • " + fmtTglPanjang(p.published_at), p.title) +
      '<div class="facility-form post-body">' + (p.cover_url ? '<img class="post-cover large" src="' + esc(p.cover_url) + '" alt="" />' : "") + paragraphs(p.body) +
      (p.author ? '<p class="post-by">Ditulis oleh ' + esc(p.author.name) + "</p>" : "") + "</div>" +
      '<div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>', "facility-modal rt-wide");
  } catch (e) { Modal.close(); toastError(e, "Tidak dapat membuka"); }
};

/* ------------------------------- HOME --------------------------------- */
Pages.home = {
  title: "Beranda",
  async load() {
    const [res, profil, warga] = await Promise.all([
      Api.get("/publik/beranda"),
      App.profil ? Promise.resolve(App.profil) : Api.get("/publik/profil").then((r) => r.data).catch(() => null),
      Auth.isWarga() ? Api.get("/warga/beranda").then((r) => r.data.agenda_terdekat).catch(() => []) : Promise.resolve([]),
    ]);
    if (profil && !App.profil) App.profil = profil;
    return { ...res.data, pesan: res.pesan, profil, agenda: warga };
  },
  view(d) {
    App.heroSlidesList = heroSlides(d.hero);
    const dem = d.profil && d.profil.demografi;
    const posts = [...d.berita_terbaru.map((p) => ({ ...p, _type: "berita" })), ...d.pengumuman_terbaru.map((p) => ({ ...p, _type: "pengumuman" }))]
      .sort((a, b) => new Date(b.published_at) - new Date(a.published_at)).slice(0, 3);
    const k = d.keuangan;

    const stats = dem && dem.tersedia
      ? '<div class="public-stats">' + [{ v: dem.jumlah_kk, l: "Kepala Keluarga" }, ...(dem.kategori || []).map((c) => ({ v: c.jumlah, l: c.label }))]
          .filter((s) => s.v !== null && s.v !== undefined).slice(0, 4).map((s) => '<div class="public-stat"><strong>' + esc(s.v) + "</strong><p>" + esc(s.l) + "</p></div>").join("") + "</div>"
      : '<p class="stats-note">' + esc((dem && dem.pesan) || "Data demografi agregat akan tampil setelah pengurus melakukan input dan memperoleh persetujuan publikasi.") + "</p>";

    return (
      heroSliderHTML(App.heroSlidesList) +
      '<section class="stats-strip" aria-label="Ringkasan lingkungan"><div class="container">' + stats + "</div></section>" +
      '<section class="home-about container" id="tentang"><div class="home-about-copy"><div class="eyebrow"><span></span>Tentang Kami</div>' +
      "<h2>Lingkungan yang tumbuh dari kepedulian bersama.</h2>" +
      "<p>" + (d.sambutan_ketua ? esc(d.sambutan_ketua).slice(0, 420) + (d.sambutan_ketua.length > 420 ? "…" : "") : RT.name + " (" + RT.perumahan + ") hadir untuk memusatkan informasi lingkungan, layanan warga, dan transparansi keuangan RT dalam satu media yang mudah diakses.") + "</p>" +
      (d.sambutan_ketua ? '<p class="greeting-label">Sambutan Ketua RT</p>' : "") +
      '<button class="btn btn-navy" data-action="go" data-to="/tentang">Kenali ' + RT.name + " lebih dekat " + icon("arrow", 16) + "</button></div>" +
      '<div class="home-leaders"><div class="home-leaders-head"><div><span>PERANGKAT ' + RT.name.toUpperCase() + "</span><strong>Siap melayani warga</strong></div></div>" +
      (d.pengurus.length
        ? '<div class="home-leader-grid">' + d.pengurus.map((p) => '<article class="leader-tile">' + (p.photo_url ? '<img src="' + esc(p.photo_url) + '" alt="' + esc(p.name) + '" />' : '<div class="leader-initials">' + esc(initialsOf(p.name)) + "</div>") + "<div><strong>" + esc(p.name) + "</strong><span>" + esc(p.position) + "</span></div></article>").join("") + "</div>"
        : '<p class="muted-note">Struktur pengurus belum tersedia.</p>') +
      "</div></section>" +
      '<section class="section container" id="pengumuman">' +
      sectionHeading("Kabar Lingkungan", "Berita & pengumuman terbaru", "Informasi penting dan perkembangan terkini dari pengurus " + RT.name + ".", "Lihat semua", "/pengumuman") +
      (posts.length ? '<div class="news-list-grid">' + posts.map(postCard).join("") + "</div>"
        : emptyLarge("megaphone", "Belum ada berita atau pengumuman.", "Konten akan tampil setelah pengurus memublikasikan berita atau pengumuman resmi.")) +
      "</section>" +
      (Auth.isWarga()
        ? '<section class="agenda-section" id="agenda"><div class="container agenda-layout"><div class="agenda-intro"><div class="eyebrow light"><span></span>Agenda Warga</div>' +
          "<h2>Mari bertemu dan bertumbuh sebagai lingkungan.</h2><p>Kegiatan rutin mempererat kebersamaan dan membantu kita membangun lingkungan yang lebih nyaman.</p>" +
          '<button class="btn btn-outline-light" data-action="go" data-to="/warga/agenda">Lihat kalender kegiatan</button></div><div class="agenda-list">' +
          (d.agenda.length ? d.agenda.map((a) => {
            const t = parseDate(a.starts_at);
            return '<div class="agenda-row"><div class="date-block"><strong>' + pad2(t.getDate()) + "</strong><span>" + MONTHS[t.getMonth()].slice(0, 3).toUpperCase() + '</span></div><div class="agenda-info"><h3>' +
              esc(a.title) + "</h3><p>" + fmtJam(a.starts_at) + (a.location ? " • " + esc(a.location) : "") + "</p></div></div>";
          }).join("") : '<div class="agenda-row" style="grid-template-columns:1fr"><div class="agenda-info"><h3>Belum ada agenda terjadwal</h3><p>Agenda kegiatan akan tampil setelah pengurus menambahkan jadwal.</p></div></div>') +
          "</div></div></section>" : "") +
      '<section class="section container finance-public"><div class="finance-copy"><div class="eyebrow"><span></span>Transparansi Keuangan</div>' +
      "<h2>Kas lingkungan yang terbuka, kepercayaan yang terjaga.</h2><p>Setiap warga dapat memantau ringkasan pemasukan dan penggunaan dana RT tanpa menampilkan data pribadi.</p>" +
      '<button class="btn btn-navy" data-action="go" data-to="/laporan-keuangan">Lihat laporan lengkap ' + icon("arrow", 16) + "</button></div>" +
      '<div class="public-chart-card">' +
      (k && k.tersedia
        ? '<div class="chart-head"><div><small>Saldo kas saat ini</small><strong>' + (k.saldo !== null ? rupiah(k.saldo) : "Belum tersedia") + "</strong></div></div>" +
          '<div class="mini-summary"><div><span>Total pemasukan</span><strong class="amount-in">' + rupiah(k.total_pemasukan) + "</strong></div><div><span>Total pengeluaran</span><strong class=\"amount-out\">" + rupiah(k.total_pengeluaran) + "</strong></div></div>" +
          (k.catatan ? '<p class="muted-note">' + esc(k.catatan) + "</p>" : "")
        : '<div class="chart-head"><div><small>Saldo kas saat ini</small><strong>Belum tersedia</strong></div><span>Menunggu transaksi</span></div>' +
          emptyInline("chart", "Belum ada data transaksi yang tersedia.", "Saldo dan grafik akan ditampilkan setelah transaksi sah dicatat pengurus.")) +
      "</div></section>"
    );
  },
};

/* --------------------------- LAPORAN KEUANGAN ------------------------- */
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
function reportMetric(ic, label, value, note) {
  return "<article><div><span>" + label + "</span>" + icon(ic, 20) + "</div><strong>" + value + "</strong><p>" + note + "</p></article>";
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

/* ------------------------------- TENTANG ------------------------------ */
let visionIndex = 0;
function visionItems(p) {
  const items = [];
  if (p.visi) items.push({ type: "VISI", title: p.visi, text: "" });
  (p.misi || []).forEach((m, i) => items.push({ type: "MISI " + pad2(i + 1), title: m.judul, text: m.teks }));
  return items;
}
Pages.tentang = {
  title: "Tentang Kami",
  async load() { const p = (await Api.get("/publik/profil")).data; App.profil = p; return p; },
  view(p) {
    const k = p.kontak || {};
    const dem = p.demografi;
    const vis = visionItems(p);
    const a = vis[visionIndex % Math.max(vis.length, 1)];
    const b = vis[(visionIndex + 1) % Math.max(vis.length, 1)];
    const kontakRows = [["Alamat", k.alamat], ["Telepon", k.telepon], ["Email", k.email]].filter((r) => r[1]);
    return (
      '<div class="public-inner"><div class="public-content-page">' +
      contentHeader("MENGENAL " + RT.name.toUpperCase(), "Tentang " + RT.perumahan, "Lingkungan yang aman, terbuka, dan saling peduli dimulai dari pengelolaan yang dekat dengan warga.") +
      '<section class="about-hero"><div class="about-number"><span>Lokasi</span><strong>RT 07</strong><p>' + RT.kelurahan + ", " + RT.kecamatan + ", " + RT.kota + "</p></div>" +
      '<div class="about-story"><div class="page-kicker">CERITA KAMI</div><h2>Lebih dari sekadar wilayah administratif.</h2>' +
      (p.deskripsi ? paragraphs(p.deskripsi) : "<p>Deskripsi lingkungan akan tampil setelah pengurus mengisinya.</p>") +
      (dem && dem.tersedia
        ? "<dl>" + (dem.jumlah_kk !== null ? "<div><dt>" + esc(dem.jumlah_kk) + "</dt><dd>Kepala keluarga</dd></div>" : "") + (dem.kategori || []).slice(0, 3).map((c) => "<div><dt>" + esc(c.jumlah) + "</dt><dd>" + esc(c.label) + "</dd></div>").join("") + "</dl>"
        : '<p class="muted-note">' + esc(dem ? dem.pesan : "") + "</p>") +
      "</div></section>" +
      (p.sambutan_ketua ? '<section class="panel greeting-panel"><div class="page-kicker">SAMBUTAN KETUA RT</div>' + paragraphs(p.sambutan_ketua) + "</section>" : "") +
      '<section class="vision-carousel" aria-label="Visi dan misi"><div class="vision-carousel-head"><div><div class="page-kicker">ARAH BERSAMA</div><h2>Visi & Misi ' + RT.short + "</h2></div>" +
      (vis.length > 1 ? '<div class="vision-controls"><button data-action="vision-prev" aria-label="Sebelumnya">&lsaquo;</button><span>' + pad2((visionIndex % vis.length) + 1) + " / " + pad2(vis.length) + '</span><button data-action="vision-next" aria-label="Berikutnya">&rsaquo;</button></div>' : "") + "</div>" +
      (vis.length
        ? '<div class="vision-grid">' + [a, vis.length > 1 ? b : null].filter(Boolean).map((it, i) =>
            "<article><span>" + pad2(((visionIndex + i) % vis.length) + 1) + "</span><div><small>" + esc(it.type) + "</small><h3>" + esc(it.title) + "</h3>" + (it.text ? "<p>" + esc(it.text) + "</p>" : "") + "</div></article>").join("") + "</div>"
        : emptyInline("megaphone", "Visi dan misi belum tersedia.", "Akan tampil setelah pengurus mengisinya.")) +
      "</section>" +
      '<section class="leaders-section"><div class="section-title-row"><div><div class="page-kicker">PENGURUS RT</div><h2>Pengurus yang siap melayani</h2></div></div>' +
      (p.pengurus.length ? '<div class="leaders-grid">' + p.pengurus.map((l) => "<article>" + leaderPortrait(l, "leader-portrait") + "<small>" + esc(l.position) + "</small><h3>" + esc(l.name) + "</h3></article>").join("") + "</div>"
        : emptyInline("users", "Struktur pengurus belum tersedia.", "Akan tampil setelah pengurus menginput data kepengurusan.")) + "</section>" +
      '<section class="panel contact-panel"><div><div class="page-kicker">KONTAK & LOKASI</div><h3>Hubungi pengurus</h3>' +
      (kontakRows.length ? "<dl>" + kontakRows.map((r) => "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>").join("") + "</dl>" : '<p class="muted-note">Kontak resmi belum tersedia.</p>') + "</div>" +
      '<button class="btn btn-navy" data-action="open-maps">' + icon("location", 17) + " Buka lokasi di Google Maps</button></section>" +
      "</div></div>"
    );
  },
};
Actions["vision-prev"] = () => { visionIndex = Math.max(0, visionIndex - 1 + (visionIndex === 0 ? visionItems(App.data).length : 0)); App.redraw(); };
Actions["vision-next"] = () => { visionIndex = (visionIndex + 1) % Math.max(visionItems(App.data).length, 1); App.redraw(); };

/* ---------------------- PENGUMUMAN & BERITA --------------------------- */
const postState = { tab: "semua", q: "", page: 1 };
async function fetchPosts() {
  const base = { q: postState.q };
  if (postState.tab === "semua") {
    const [b, p] = await Promise.all([
      Api.get("/publik/berita", { ...base, per_page: 6 }),
      Api.get("/publik/pengumuman", { ...base, per_page: 6 }),
    ]);
    const items = [...b.data.map((x) => ({ ...x, _type: "berita" })), ...p.data.map((x) => ({ ...x, _type: "pengumuman" }))]
      .sort((x, y) => new Date(y.published_at) - new Date(x.published_at));
    return { items, meta: null };
  }
  const res = await Api.get("/publik/" + postState.tab, { ...base, per_page: 9, page: postState.page });
  return { items: res.data.map((x) => ({ ...x, _type: postState.tab })), meta: res.meta };
}
function postsHTML(r) {
  if (!r.items.length) return emptyLarge("megaphone", "Belum ada berita atau pengumuman.", postState.q ? "Tidak ada hasil untuk pencarian Anda." : "Konten resmi akan tampil setelah pengurus memublikasikan berita atau pengumuman yang telah disetujui mitra.");
  return '<div class="news-list-grid">' + r.items.map(postCard).join("") + "</div>" + (r.meta ? pagination(r.meta, "post-page") : "");
}
Pages.pengumuman = {
  title: "Pengumuman & Berita",
  load: fetchPosts,
  view(r) {
    return (
      '<div class="public-inner"><div class="public-content-page">' +
      contentHeader("PUSAT INFORMASI", "Pengumuman & Berita", "Ikuti informasi resmi, kabar lingkungan, dan pembaruan layanan " + RT.name + ".") +
      '<div class="news-toolbar">' + tabsHTML([{ key: "semua", label: "Semua" }, { key: "berita", label: "Berita" }, { key: "pengumuman", label: "Pengumuman" }], postState.tab, "post-tab") +
      '<label class="search-box">' + icon("search", 17) + '<input data-input="post-search" placeholder="Cari berita..." value="' + esc(postState.q) + '" aria-label="Cari" /></label></div>' +
      '<div id="post-results">' + postsHTML(r) + "</div></div></div>"
    );
  },
};
async function refreshPosts() {
  App.region("post-results", loadingBlock());
  try { App.data = await fetchPosts(); App.region("post-results", postsHTML(App.data)); }
  catch (e) { App.region("post-results", errorBlock(e.message)); }
}
Actions["post-tab"] = (el) => {
  postState.tab = el.dataset.tab; postState.page = 1;
  document.querySelectorAll(".rt-tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === postState.tab));
  refreshPosts();
};
Actions["post-search"] = debounce((el) => { postState.q = el.value.trim(); postState.page = 1; refreshPosts(); });
Actions["post-page"] = (el) => { postState.page = +el.dataset.page; refreshPosts(); };

/* --------------------------- FASILITAS & LAYANAN ---------------------- */
const FASILITAS_TIPE = { facility: "Fasilitas Lingkungan", service: "Layanan Lingkungan", procedure: "Prosedur Layanan Administrasi", event: "Kegiatan Hari Besar" };
Pages.fasilitas = {
  title: "Fasilitas & Layanan",
  load: async () => (await Api.get("/publik/fasilitas")).data,
  view(items) {
    const k = (App.profil && App.profil.kontak) || {};
    const grup = Object.keys(FASILITAS_TIPE).map((t) => ({ t, list: items.filter((i) => i.type === t) })).filter((g) => g.list.length);
    return (
      '<div class="public-inner"><div class="public-content-page">' +
      contentHeader("SARANA LINGKUNGAN", "Fasilitas & Layanan", "Informasi fasilitas bersama dan layanan lingkungan yang tersedia untuk warga " + RT.name + ".") +
      (grup.length
        ? '<div class="facility-stats">' + grup.map((g) => "<article>" + icon("home", 20) + "<div><span>" + FASILITAS_TIPE[g.t] + "</span><strong>" + g.list.length + "</strong></div></article>").join("") + "</div>" +
          grup.map((g) => '<section class="panel facility-group"><h3>' + FASILITAS_TIPE[g.t] + "</h3>" +
            '<div class="facility-grid">' + g.list.map((f) =>
              "<article>" + (f.photo_url ? '<div class="facility-photo" style="background-image:url(&quot;' + esc(f.photo_url) + '&quot;)" role="img" aria-label="' + esc(f.name) + '"></div>' : "") +
              '<div class="facility-info"><small>' + FASILITAS_TIPE[f.type].toUpperCase() + "</small><h3>" + esc(f.name) + "</h3>" + (f.description ? "<p>" + esc(f.description) + "</p>" : "") + "</div></article>").join("") + "</div></section>").join("")
        : emptyLarge("home", "Data fasilitas belum tersedia.", "Daftar fasilitas dan layanan akan tampil setelah pengurus melakukan input dan foto resmi disetujui.")) +
      (k.telepon || k.email
        ? '<section class="facility-contact"><div><span>LAYANAN CEPAT</span><h2>Butuh bantuan lingkungan?</h2><p>Hubungi pengurus ' + RT.name + ".</p></div><div>" +
          (k.telepon ? "<article>" + icon("message", 18) + "<p><span>Telepon</span><strong>" + esc(k.telepon) + "</strong></p></article>" : "") +
          (k.email ? "<article>" + icon("message", 18) + "<p><span>Email</span><strong>" + esc(k.email) + "</strong></p></article>" : "") + "</div></section>" : "") +
      "</div></div>"
    );
  },
};
