/* Tentang RT, profil, dan pengurus */
"use strict";

{
  function leaderPortrait(p, cls) {
    const ini = initialsOf(p.name);
    return '<div class="' + cls + '">' + (p.photo_url ? '<img src="' + esc(p.photo_url) + '" alt="' + esc(p.name) + '"' + (p.photo_position ? ' style="object-position:' + esc(p.photo_position) + '"' : "") + ' />' : esc(ini)) + "</div>";
  }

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
}
