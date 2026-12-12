/* Beranda publik dan slider hero */
"use strict";

function heroSlides(hero, hero2, hero3) {
  const slides = HERO_SLIDES.map((s) => ({ ...s }));
  [hero, hero2, hero3].forEach((h, i) => {
    if (!h) return;
    if (h.judul) slides[i].title = h.judul;
    if (h.teks) slides[i].text = h.teks;
    if (h.gambar_url) slides[i].image = h.gambar_url;
    if (h.posisi) slides[i].position = h.posisi;
  });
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
    slides.map((s, i) => '<div class="photo-hero-bg' + (i === App.heroSlide ? " active" : "") + '"' + (s.image ? ' style="background-image:url(&quot;' + esc(s.image) + '&quot;);background-position:' + esc(s.position || "center") + '"' : '') + '></div>').join("") +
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

function sectionHeading(eyebrow, title, text, action, to) {
  return '<div class="section-heading"><div><div class="eyebrow"><span></span>' + eyebrow + "</div><h2>" + title + "</h2><p>" + text + "</p></div>" +
    (action ? '<button class="text-link" data-action="go" data-to="' + to + '">' + action + " " + icon("arrow", 15) + "</button>" : "") + "</div>";
}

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
    App.heroSlidesList = heroSlides(d.hero, d.hero2, d.hero3);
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
        ? '<div class="home-leader-grid">' + d.pengurus.map((p) => '<article class="leader-tile">' + (p.photo_url ? '<img src="' + esc(p.photo_url) + '" alt="' + esc(p.name) + '"' + (p.photo_position ? ' style="object-position:' + esc(p.photo_position) + '"' : "") + ' />' : '<div class="leader-initials">' + esc(initialsOf(p.name)) + "</div>") + "<div><strong>" + esc(p.name) + "</strong><span>" + esc(p.position) + "</span></div></article>").join("") + "</div>"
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
