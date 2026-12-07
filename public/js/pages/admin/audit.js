/* Jejak audit */
"use strict";

{
  const au = { jenis: "", aksi: "", dari: "", sampai: "", page: 1 };
  const AUDIT_JENIS = { transaksi: "Transaksi", kategori: "Kategori", tagihan: "Tagihan iuran", pembayaran: "Pembayaran iuran", aturan_iuran: "Aturan iuran", pengaturan: "Pengaturan", pengguna: "Akun pengguna" };
  const AUDIT_AKSI = { created: ["Dibuat", "success"], updated: ["Diubah", "info"], deleted: ["Dihapus", "danger"], restored: ["Dipulihkan", "pending"] };
  const short = (v) => { const s = typeof v === "object" ? JSON.stringify(v) : String(v === null ? "kosong" : v); return s.length > 60 ? s.slice(0, 60) + "…" : s; };
  function auditDiff(l) {
    if (l.aksi === "updated" && l.nilai_baru) return Object.keys(l.nilai_baru).map((k) => "<div><b>" + esc(k) + "</b>: " + esc(short((l.nilai_lama || {})[k])) + " → " + esc(short(l.nilai_baru[k])) + "</div>").join("");
    return l.aksi === "created" ? "Data dibuat" : l.aksi === "deleted" ? "Data dihapus" : "—";
  }
  const auFetch = () => Api.get("/admin/audit", { ...au, per_page: 20 });
  function auListHTML(res) {
    return table([
      { h: "Waktu", cell: (l) => fmtWaktu(l.waktu) }, { h: "Pengguna", cell: (l) => esc(l.pengguna || "Sistem") }, { h: "Aksi", cell: (l) => badge(AUDIT_AKSI[l.aksi][0], AUDIT_AKSI[l.aksi][1]) },
      { h: "Objek", cell: (l) => esc(AUDIT_JENIS[l.jenis] || l.jenis) + " #" + l.objek_id }, { h: "Perubahan", cls: "diff", cell: auditDiff },
    ], res.data, emptyInline("eye", "Belum ada catatan audit.", "Perubahan data penting akan tercatat di sini.")) + pagination(res.meta, "au-page");
  }
  Pages["a-audit"] = {
    title: "Jejak Audit",
    load: auFetch,
    view(res) {
      return contentHeader("SISTEM", "Jejak Audit", "Riwayat perubahan transaksi, iuran, pengaturan, dan akun untuk menjaga integritas data.") +
        '<form class="filter-bar fin-filter" data-form="au-filter" novalidate><label>Objek<select name="jenis"><option value="">Semua</option>' + Object.entries(AUDIT_JENIS).map(([k, v]) => '<option value="' + k + '"' + (au.jenis === k ? " selected" : "") + ">" + v + "</option>").join("") + "</select></label>" +
        '<label>Aksi<select name="aksi"><option value="">Semua</option>' + Object.entries(AUDIT_AKSI).map(([k, v]) => '<option value="' + k + '"' + (au.aksi === k ? " selected" : "") + ">" + v[0] + "</option>").join("") + "</select></label>" +
        '<label>Dari<input type="date" name="dari" value="' + esc(au.dari) + '" /></label><label>Sampai<input type="date" name="sampai" value="' + esc(au.sampai) + '" /></label>' +
        '<button class="btn btn-navy" type="submit">Terapkan</button><button class="btn btn-white" type="button" data-action="au-reset">Reset</button><p class="fld-error" id="au-error" role="alert"></p></form>' +
        '<section class="panel transaction-panel"><div id="au-list">' + auListHTML(res) + "</div></section>";
    },
  };
  async function refreshAu() { App.region("au-list", loadingBlock()); try { App.data = await auFetch(); App.region("au-list", auListHTML(App.data)); } catch (e) { App.region("au-list", errorBlock(e.message)); } }
  Forms["au-filter"] = (form) => {
    const v = { jenis: form.elements.jenis.value, aksi: form.elements.aksi.value, dari: form.elements.dari.value, sampai: form.elements.sampai.value };
    if (v.dari && v.sampai && v.sampai < v.dari) { document.getElementById("au-error").textContent = "Tanggal akhir tidak boleh sebelum tanggal awal."; return; }
    document.getElementById("au-error").textContent = ""; Object.assign(au, v, { page: 1 }); refreshAu();
  };
  Actions["au-reset"] = () => { Object.assign(au, { jenis: "", aksi: "", dari: "", sampai: "", page: 1 }); App.reload(); };
  Actions["au-page"] = (el) => { au.page = +el.dataset.page; refreshAu(); };
}
