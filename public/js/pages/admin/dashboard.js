/* Dashboard pengurus */
"use strict";

{
  Pages["a-dashboard"] = {
    title: "Dashboard Admin",
    load: async () => (await Api.get("/admin/dashboard")).data,
    view(d) {
      const u = Auth.user;
      const blocks = [];
      const link = (to, text) => '<button class="text-link" data-action="go" data-to="' + to + '">' + text + "</button>";

      if (d.keuangan) {
        const k = d.keuangan;
        blocks.push('<section class="dash-block"><h3 class="dash-title">Keuangan Kas</h3>' + (k.tersedia
          ? '<div class="metric-grid">' + metricCard("wallet", "Saldo Kas", k.saldo !== null ? rupiah(k.saldo) : "Belum tersedia", k.saldo !== null ? "saldo saat ini" : "saldo awal belum ditetapkan", 0) +
            metricCard("chart", "Total Pemasukan", rupiah(k.total_pemasukan), "seluruh periode", 1) + metricCard("receipt", "Total Pengeluaran", rupiah(k.total_pengeluaran), "seluruh periode", 2) + "</div>"
          : '<section class="panel">' + emptyInline("chart", k.pesan, "Catat transaksi pertama melalui menu Transaksi Kas.") + "</section>") + "</section>");
      }
      if (d.iuran) {
        const i = d.iuran;
        blocks.push('<section class="dash-block"><h3 class="dash-title">Iuran Periode ' + bulanPanjang(i.periode) + " " + link("/admin/iuran", "Kelola →") + '</h3><div class="metric-grid">' +
          metricCard("receipt", "Jumlah Tagihan", i.jumlah_tagihan, "periode ini", 0) + metricCard("check", "Lunas", i.lunas, "terverifikasi", 1) + metricCard("clock", "Menunggak", i.menunggak, "lewat tenggat", 2) +
          metricCard("shield", "Menunggu Verifikasi", i.pembayaran_menunggu_verifikasi, "laporan pembayaran", 3) + "</div></section>");
      }
      if (d.pengaduan) {
        const p = d.pengaduan.per_status || {};
        blocks.push('<section class="dash-block"><h3 class="dash-title">Pengaduan Warga ' + link("/admin/pengaduan", "Kelola →") + '</h3><div class="metric-grid">' +
          metricCard("message", "Diajukan", p.submitted || 0, "perlu ditinjau", 0) + metricCard("edit", "Diproses", p.in_review || 0, "sedang ditangani", 1) + metricCard("check", "Selesai", p.resolved || 0, "telah ditanggapi", 2) + "</div>" +
          '<section class="panel">' + (d.pengaduan.terbaru.length ? '<div class="list-plain">' + d.pengaduan.terbaru.map((c) =>
            '<div class="list-row"><span>' + icon("message", 18) + "</span><div><strong>" + esc(c.subjek) + "</strong><small>" + esc(c.pelapor ? c.pelapor.nama : "") + " • " + fmtTgl(c.dibuat_pada) + "</small></div>" + statusBadge("complaint", c.status) + "</div>").join("") + "</div>"
            : emptyInline("message", "Belum ada pengaduan.", "")) + "</section></section>");
      }
      if (d.konten) {
        const k = d.konten;
        blocks.push('<section class="dash-block"><h3 class="dash-title">Konten Publik</h3><div class="metric-grid">' +
          (k.berita ? metricCard("file", "Berita Tayang", k.berita.tayang, k.berita.draft + " draft", 0) : "") + (k.pengumuman ? metricCard("megaphone", "Pengumuman Tayang", k.pengumuman.tayang, k.pengumuman.draft + " draft", 1) : "") +
          (k.agenda_mendatang !== undefined ? metricCard("calendar", "Agenda Mendatang", k.agenda_mendatang, "kegiatan", 2) : "") + "</div></section>");
      }
      if (d.data) {
        const m = d.data;
        blocks.push('<section class="dash-block"><h3 class="dash-title">Data Sistem</h3><div class="metric-grid">' +
          (m.akun_warga !== undefined ? metricCard("users", "Akun Warga", m.akun_warga, "terdaftar", 0) + metricCard("user", "Akun Pengurus", m.akun_pengurus, "terdaftar", 1) : "") +
          (m.data_warga !== undefined ? metricCard("family", "Data Warga", m.data_warga, "tercatat", 2) : "") + (m.properti !== undefined ? metricCard("location", "Rumah/Kavling", m.properti, "tercatat", 3) : "") + "</div></section>");
      }
      return contentHeader("DASHBOARD PENGURUS", "Halo, " + esc(u.nama.split(" ")[0]), "Ringkasan sesuai izin akses akun Anda sebagai " + esc(u.peran_label) + ".") +
        (blocks.length ? blocks.join("") : emptyLarge("lock", "Belum ada izin pengelolaan", "Hubungi Ketua RT untuk mendapatkan izin sesuai tugas Anda."));
    },
  };
}
