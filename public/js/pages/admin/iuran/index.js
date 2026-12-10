/* Halaman Tagihan & Pembayaran pengurus */
"use strict";

const canIuran = () => Auth.can("iuran.kelola");

let tabIuranAdmin = "tagihan";

Pages["a-iuran"] = {
  title: "Tagihan & Pembayaran",
  load() {
    return Promise.all([TagihanAdmin.load(), PembayaranAdmin.load(), Api.get('/admin/iuran/arsip')]).then(([tag, pend, arsip]) => ({ tag, pend, arsip }));
  },
  view(d) {
    return contentHeader("IURAN WARGA", "Tagihan & Pembayaran", "Pembayaran dicatat dan diverifikasi manual oleh pengurus. Status tidak pernah ditebak.",
      canIuran() ? '<button class="btn btn-coral" data-action="iu-new">' + icon("plus", 16) + " Buat tagihan</button>" : "") +
      tabsHTML([{ key: "tagihan", label: "Tagihan" }, { key: "verifikasi", label: "Menunggu verifikasi", count: d.pend.data.length || "" }, { key: "arsip", label: "Arsip Oktober 2025" }], tabIuranAdmin, "iu-tab") + '<div id="iu-body">' + (tabIuranAdmin === "verifikasi" ? PembayaranAdmin.view(d.pend) : tabIuranAdmin === "arsip" ? arsipIuranView(d.arsip.data) : TagihanAdmin.view(d.tag)) + "</div>";
  },
};
Actions["iu-tab"] = (el) => { tabIuranAdmin = el.dataset.tab; App.redraw(); };
function arsipIuranView(data) {
  return '<section class="panel">' + panelHead('Arsip iuran per Oktober 2025', 'Data historis Excel; saldo belum mencakup periode setelah Oktober 2025.') + table([
    { h: 'Kavling', cell: (r) => '<strong>' + esc(r.kode) + '</strong>' },
    { h: 'Nama', cell: (r) => esc(r.data.nama || '—') },
    { h: 'Status tercatat', cell: (r) => esc(r.data.status || '—') },
    { h: 'Saldo', cell: (r) => r.saldo > 0 ? 'Tunggakan ' + rupiah(r.saldo) : r.saldo < 0 ? 'Bayar di muka ' + rupiah(-r.saldo) : 'Lunas' },
    { h: '', cell: (r) => '<button class="btn btn-white btn-sm" data-action="iu-arsip" data-kode="' + esc(r.kode) + '">Riwayat</button>' },
  ], data, emptyInline('wallet', 'Belum ada arsip iuran.', '')) + '</section>';
}
Actions['iu-arsip'] = (el) => {
  const r = App.data.arsip.data.find((item) => item.kode === el.dataset.kode);
  Modal.open(Modal.head('ARSIP IURAN', r.kode + ' • per Oktober 2025') + '<div class="facility-form">' + table([
    { h: 'Periode', cell: (b) => bulanPanjang(b.periode) },
    { h: 'Tagihan', cell: (b) => b.tagihan == null ? '—' : rupiah(b.tagihan) },
    { h: 'Tunai', cell: (b) => b.tunai == null ? '—' : rupiah(b.tunai) },
    { h: 'Transfer', cell: (b) => b.transfer == null ? '—' : rupiah(b.transfer) },
    { h: 'Saldo', cell: (b) => b.saldo == null ? '—' : b.saldo < 0 ? 'Bayar di muka ' + rupiah(-b.saldo) : rupiah(b.saldo) },
    { h: 'Catatan', cell: (b) => esc(b.catatan || '') },
  ], r.data.bulan) + '</div><div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>', 'facility-modal rt-wide');
};
