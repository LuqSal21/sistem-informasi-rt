/* Beranda warga */
"use strict";

{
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
}
