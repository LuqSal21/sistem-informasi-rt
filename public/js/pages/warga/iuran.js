/* Tagihan, pelaporan pembayaran, dan riwayat iuran warga */
"use strict";

{
  const ringkasanIuran = Pages["w-iuran"];
  Pages["w-iuran"] = {
    title: "Iuran Saya",
    async load() {
      try {
        return await Api.get("/warga/iuran");
      } catch (error) {
        if (error.status !== 404) throw error;
        return { ringkasanSaja: await ringkasanIuran.load() };
      }
    },
    view(res) {
      if (res.ringkasanSaja) return ringkasanIuran.view(res.ringkasanSaja);

      const d = res.data;
      const iu = d.ringkasan;
      return (
        contentHeader("IURAN WARGA", "Iuran Saya", "Pantau status dan riwayat pembayaran iuran keluarga Anda. Status hanya berasal dari pembayaran yang telah diverifikasi bendahara.") +
        '<div class="dues-overview"><article class="dues-primary"><div><span>Status iuran</span><strong>' + (iu.tersedia ? (iu.total_sisa ? rupiah(iu.total_sisa) : "Semua lunas") : "Belum tersedia") + "</strong><p>" +
        (iu.tersedia ? (iu.total_sisa ? "sisa tagihan yang belum terbayar" : "tidak ada tagihan tertunggak") : esc(iu.pesan)) + "</p></div>" +
        '<div class="progress-ring"><strong>' + (iu.tersedia ? iu.lunas + "/" + iu.jumlah_tagihan : "—") + "</strong><span>lunas</span></div></article>" +
        duesStat("check", "Periode lunas", iu.tersedia ? iu.lunas : "—") + duesStat("clock", "Menunggak", iu.tersedia ? iu.menunggak : "—") + duesStat("wallet", "Jumlah tagihan", iu.tersedia ? iu.jumlah_tagihan : "—") + "</div>" +
        (d.aturan.length ? '<section class="panel rule-panel">' + panelHead("Aturan Iuran Berlaku", "Ditetapkan pengurus bersama bendahara") + '<div class="rule-list">' + d.aturan.map((r) =>
          "<article><strong>" + esc(r.nama) + "</strong><b>Rumah dihuni: " + rupiah(r.nominal_dihuni) + "</b><small>Kosong: " + rupiah(r.nominal_kosong) + " · Kos: " + rupiah(r.nominal_per_10_kamar) + " per 10 kamar</small>" + (r.keterangan ? "<p>" + esc(r.keterangan) + "</p>" : "") + "</article>").join("") + "</div></section>" : "") +
        (d.arsip ? '<section class="panel dues-table-panel">' + panelHead("Arsip iuran per Oktober 2025", "Data historis Excel; belum mencakup pembayaran dan tagihan setelah Oktober 2025.") + '<p>Saldo akhir: <strong>' + (d.arsip.saldo > 0 ? 'Tunggakan ' + rupiah(d.arsip.saldo) : d.arsip.saldo < 0 ? 'Bayar di muka ' + rupiah(-d.arsip.saldo) : 'Lunas') + '</strong></p>' + (d.arsip.saldo > 0 ? '<p>Pastikan saldo terbaru kepada bendahara sebelum membayar. <button class="btn btn-navy btn-sm" data-action="iuran-arsip-transfer">Informasi pembayaran</button></p>' : '') + table([
          { h: "Periode", cell: (b) => bulanPanjang(b.periode) },
          { h: "Tagihan", cls: "num", cell: (b) => b.tagihan == null ? "—" : rupiah(b.tagihan) },
          { h: "Tunai", cls: "num", cell: (b) => b.tunai == null ? "—" : rupiah(b.tunai) },
          { h: "Transfer", cls: "num", cell: (b) => b.transfer == null ? "—" : rupiah(b.transfer) },
          { h: "Saldo berjalan", cls: "num", cell: (b) => b.saldo == null ? "—" : (b.saldo < 0 ? "Bayar di muka " + rupiah(-b.saldo) : rupiah(b.saldo)) },
          { h: "Catatan", cell: (b) => esc(b.catatan || "") },
        ], d.arsip.data.bulan) + '</section>' : '') +
        '<section class="panel dues-table-panel">' + panelHead("Tagihan & Riwayat Pembayaran", "Setiap bulan dibayar lunas; bendahara mencatat pembayaran setelah pemeriksaan.") +
        table([
          { h: "Periode", cell: (t) => "<strong>" + bulanPanjang(t.periode) + "</strong><small>" + esc(t.aturan ? t.aturan.nama : "") + "</small>" },
          { h: "Nominal", cls: "num", cell: (t) => rupiah(t.nominal) },
          { h: "Dibayar", cls: "num", cell: (t) => rupiah(t.dibayar) },
          { h: "Sisa", cls: "num", cell: (t) => rupiah(t.sisa) },
          { h: "Tenggat", cell: (t) => fmtTgl(t.tenggat) },
          { h: "Status", cell: (t) => statusBadge("due", t.status) + (t.ada_pembayaran_menunggu ? "<small>Ada pembayaran menunggu verifikasi</small>" : "") },
          { h: "", cls: "act", cell: (t) => (t.sisa > 0 ? '<button class="btn btn-navy btn-sm" data-action="iuran-transfer" data-id="' + t.id + '">Bayar transfer</button> <button class="btn btn-white btn-sm" data-action="iuran-lapor" data-id="' + t.id + '">Lapor pembayaran</button> ' : "") + iconBtn("iuran-riwayat", "list", "Riwayat pembayaran", 'data-id="' + t.id + '"') },
        ], d.tagihan, emptyInline("wallet", res.pesan || "Belum ada data iuran.", "Tagihan akan tampil setelah bendahara membuat tagihan untuk akun Anda.")) + "</section>"
      );
    },
  };

  function duesStat(ic, label, value) { return '<article class="dues-stat">' + icon(ic, 21) + "<span>" + label + "</span><strong>" + value + "</strong></article>"; }

  Actions["iuran-transfer"] = (el) => {
    const t = App.data.data.tagihan.find((x) => String(x.id) === el.dataset.id);
    tampilPembayaran(t);
  };
  Actions["iuran-arsip-transfer"] = () => {
    const arsip = App.data.data.arsip;
    tampilPembayaran({ periode: arsip.sampai, sisa: arsip.saldo, arsip: true });
  };
  function tampilPembayaran(t) {
    const p = App.data.data.pembayaran || {};
    const pesan = t.arsip ? "Halo Bendahara RT, saya ingin memastikan saldo iuran terbaru.\nBlok: " + (p.blok || "-") + "\nSaldo arsip per Oktober 2025: " + rupiah(t.sisa) : "Halo Bendahara RT, saya ingin menginformasikan pembayaran iuran.\nBlok: " + (p.blok || "-") + "\nPeriode: " + t.periode + "\nNominal: " + rupiah(t.sisa) + "\nTanggal transfer: \nNama pengirim: ";
    const nomor = String(p.whatsapp || "").replace(/\D/g, "");
    Modal.open(Modal.head("PEMBAYARAN IURAN", t.arsip ? "Saldo arsip Oktober 2025" : bulanPanjang(t.periode)) + '<div class="facility-form"><p>' + (t.arsip ? 'Pastikan saldo terkini kepada bendahara sebelum melakukan pembayaran.' : 'Bayar lunas ' + rupiah(t.sisa) + ' melalui rekening berikut, lalu informasikan kepada bendahara.') + '</p><p><strong>Bank:</strong> ' + esc(p.bank || "Belum tersedia") + '<br><strong>Nomor rekening:</strong> ' + esc(p.rekening || "Belum tersedia") + '<br><strong>Atas nama:</strong> ' + esc(p.atas_nama || "Belum tersedia") + '</p>' + (nomor ? '<p><a class="btn btn-navy" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + nomor + '?text=' + encodeURIComponent(pesan) + '">Chat bendahara</a></p>' : '<p>Nomor bendahara belum tersedia.</p>') + '</div><div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>');
  }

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
      return Api.post("/warga/iuran/" + t.id + "/pembayaran", body);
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
}
