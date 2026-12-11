/* Halaman Tagihan & Pembayaran pengurus */
"use strict";

const canIuran = () => Auth.can("iuran.kelola");

let tabIuranAdmin = "tagihan";

Pages["a-iuran"] = {
  title: "Tagihan & Pembayaran",
  load() {
    return Promise.all([TagihanAdmin.load(), PembayaranAdmin.load()]).then(([tag, pend]) => ({ tag, pend }));
  },
  view(d) {
    return contentHeader("IURAN WARGA", "Tagihan & Pembayaran", "Pembayaran dicatat dan diverifikasi manual oleh pengurus. Status tidak pernah ditebak.",
      canIuran() ? '<button class="btn btn-coral" data-action="iu-new">' + icon("plus", 16) + " Buat tagihan</button>" : "") +
      tabsHTML([{ key: "tagihan", label: "Tagihan" }, { key: "verifikasi", label: "Menunggu verifikasi", count: d.pend.data.length || "" }], tabIuranAdmin, "iu-tab") + '<div id="iu-body">' + (tabIuranAdmin === "verifikasi" ? PembayaranAdmin.view(d.pend) : TagihanAdmin.view(d.tag)) + "</div>";
  },
};
Actions["iu-tab"] = (el) => { tabIuranAdmin = el.dataset.tab; App.redraw(); };
