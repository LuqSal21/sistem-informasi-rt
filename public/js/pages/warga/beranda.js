/* Beranda warga */
"use strict";

{
  function ringkasanIuranHTML(iuran) {
    if (!iuran.tersedia) return metricCard("wallet", "Status Iuran", "Belum tersedia", esc(iuran.pesan), 0);

    return metricCard("check", "Tagihan Lunas", iuran.lunas + " / " + iuran.jumlah_tagihan, "tagihan tercatat", 0) +
      metricCard("wallet", "Sisa Tagihan Tercatat", rupiah(iuran.total_sisa), "setelah pembayaran terverifikasi", 2);
  }

  Pages["w-iuran"] = {
    title: "Iuran Saya",
    load: async () => (await Api.get("/warga/iuran/ringkasan")).data,
    view: (iuran) => contentHeader("IURAN WARGA", "Iuran Saya", "Ringkasan tagihan dan pembayaran yang tercatat pada akun Anda.") +
      '<div class="metric-grid">' + ringkasanIuranHTML(iuran) + "</div>",
  };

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
          '<button class="btn btn-white" data-action="go" data-to="/warga/iuran">Iuran Saya</button>') +
        '<section class="panel profile-summary-card"><div class="avatar big">' + esc(Auth.initials()) + "</div><div><h3>" + esc(u.nama) + "</h3><p>" +
        [u.email, u.telepon].filter(Boolean).map(esc).join(" • ") + "</p></div><span class=\"badge success\"><i></i>" + esc(u.peran_label) + "</span></section>" +
        '<div class="metric-grid">' +
        ringkasanIuranHTML(iu) +
        metricCard("calendar", "Agenda Terdekat", nextAgenda ? fmtTgl(nextAgenda.starts_at) : "—", nextAgenda ? esc(nextAgenda.title) : "belum ada agenda", 3) + "</div>" +
        '<div class="dashboard-grid two-col">' +
        '<section class="panel">' + panelHead("Pengumuman Terbaru", "Informasi resmi dari pengurus") +
        (d.pengumuman_terbaru.length ? '<div class="list-plain">' + d.pengumuman_terbaru.map((p) =>
          '<button class="list-row" data-action="warga-open-pengumuman" data-slug="' + esc(p.slug) + '"><span>' + icon("megaphone", 18) + "</span><div><strong>" + esc(p.title) + "</strong><small>" + fmtTgl(p.published_at) + "</small></div>" + icon("arrow", 14) + "</button>").join("") + "</div>"
          : emptyInline("megaphone", res.pesan.pengumuman, "Pengumuman akan tampil di sini setelah dipublikasikan pengurus.")) + "</section>" +
        '<section class="panel">' + panelHead("Agenda Terdekat", "Kegiatan yang akan datang", '<button class="text-link" data-action="go" data-to="/warga/agenda">Kalender</button>') +
        (d.agenda_terdekat.length ? '<div class="list-plain">' + d.agenda_terdekat.map((a) =>
          '<div class="list-row"><span>' + icon("calendar", 18) + "</span><div><strong>" + esc(a.title) + "</strong><small>" + fmtWaktu(a.starts_at) + (a.location ? " • " + esc(a.location) : "") + "</small></div></div>").join("") + "</div>"
          : emptyInline("calendar", res.pesan.agenda, "Agenda akan tampil setelah pengurus menambahkan jadwal.")) + "</section></div>"
      );
    },
  };

  Actions["warga-open-pengumuman"] = async (el) => {
    try {
      const { data } = await Api.get("/publik/pengumuman/" + encodeURIComponent(el.dataset.slug));
      Modal.open(Modal.head("PENGUMUMAN", data.title) + '<div class="facility-form post-body">' + paragraphs(data.body) + "</div>", "facility-modal rt-wide");
    } catch (error) {
      toastError(error, "Pengumuman tidak dapat dibuka");
    }
  };
}
