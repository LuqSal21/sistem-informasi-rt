/* Fasilitas dan layanan publik */
"use strict";

{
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
                "<article>" + (f.photo_url ? '<div class="facility-photo" style="background-image:url(&quot;' + esc(f.photo_url) + '&quot;);background-position:' + esc(f.photo_position || "center") + '" role="img" aria-label="' + esc(f.name) + '"></div>' : "") +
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
}
