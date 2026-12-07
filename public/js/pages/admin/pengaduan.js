/* Kelola pengaduan */
"use strict";

{
  const ag = { status: "", kategori: "", q: "", page: 1 };
  function agListHTML(res) {
    return table([
      { h: "Tanggal", cell: (c) => fmtTgl(c.dibuat_pada) },
      { h: "Pelapor", cell: (c) => "<strong>" + esc(c.pelapor ? c.pelapor.nama : "—") + "</strong><small>" + esc(c.pelapor && c.pelapor.telepon ? c.pelapor.telepon : "") + "</small>" },
      { h: "Pengaduan", cell: (c) => "<strong>" + esc(c.subjek) + "</strong><small>" + esc(c.kategori) + "</small>" }, { h: "Status", cell: (c) => statusBadge("complaint", c.status) },
      { h: "", cls: "act", cell: (c) => '<button class="btn btn-navy btn-sm" data-action="ag-open" data-id="' + c.id + '">Tinjau</button>' },
    ], res.data, emptyInline("message", res.pesan || "Belum ada pengaduan.", "Pengaduan dari warga akan tampil di sini.")) + pagination(res.meta, "ag-page");
  }
  const agFetch = () => Api.get("/admin/pengaduan", { ...ag, per_page: 10 });
  Pages["a-pengaduan"] = {
    title: "Data Pengaduan",
    load: async () => ({ ...(await agFetch()) }),
    view(res) {
      return contentHeader("LAYANAN WARGA", "Data Pengaduan", "Pantau, tanggapi, dan tindak lanjuti laporan warga. Pastikan setiap laporan mendapat pembaruan status.") +
        '<div class="table-toolbar"><label class="search-box">' + icon("search", 16) + '<input data-input="ag-search" placeholder="Cari subjek…" value="' + esc(ag.q) + '" aria-label="Cari" /></label>' +
        '<select data-change="ag-status" aria-label="Status"><option value="">Semua status</option>' + Object.entries(STATUS.complaint).map(([k, v]) => '<option value="' + k + '"' + (ag.status === k ? " selected" : "") + ">" + v[0] + "</option>").join("") + "</select>" +
        '<select data-change="ag-kategori" aria-label="Kategori"><option value="">Semua kategori</option>' + res.kategori.map((k) => '<option value="' + k + '"' + (ag.kategori === k ? " selected" : "") + ">" + esc(k) + "</option>").join("") + "</select></div>" +
        '<section class="panel transaction-panel"><div id="ag-list">' + agListHTML(res) + "</div></section>";
    },
  };
  async function refreshAg() {
    App.region("ag-list", loadingBlock());
    try { const r = await agFetch(); App.data = { ...App.data, ...r }; App.region("ag-list", agListHTML(r)); } catch (e) { App.region("ag-list", errorBlock(e.message)); }
  }
  Actions["ag-search"] = debounce((el) => { ag.q = el.value.trim(); ag.page = 1; refreshAg(); });
  Actions["ag-status"] = (el) => { ag.status = el.value; ag.page = 1; refreshAg(); };
  Actions["ag-kategori"] = (el) => { ag.kategori = el.value; ag.page = 1; refreshAg(); };
  Actions["ag-page"] = (el) => { ag.page = +el.dataset.page; refreshAg(); };
  const agFields = [
    { name: "status", label: "Status penanganan", type: "select", required: true, blank: false, options: Object.entries(STATUS.complaint).map(([value, v]) => ({ value, label: v[0] })) },
    { name: "tanggapan", label: "Tanggapan untuk warga", type: "textarea", rows: 4, max: 5000, always: true, help: "Wajib diisi bila status Selesai atau Ditolak.",
      validate: (v) => ((v.status === "resolved" || v.status === "rejected") && !v.tanggapan ? "Tanggapan wajib diisi untuk status Selesai/Ditolak." : "") },
  ];
  Actions["ag-open"] = async (el) => {
    const route = App.route;
    try {
      const { data: c } = await Api.get("/admin/pengaduan/" + encodeURIComponent(el.dataset.id));
      if (App.route !== route) return;
      Modal.open(Modal.head("PENGADUAN • " + c.kategori.toUpperCase(), c.subjek) +
        '<form data-form="ag-form" data-id="' + c.id + '" novalidate><div class="facility-form"><div class="form-error" role="alert" hidden></div>' +
        '<dl class="detail-list"><div><dt>Pelapor</dt><dd>' + esc(c.pelapor ? c.pelapor.nama : "—") + (c.pelapor && c.pelapor.telepon ? " • " + esc(c.pelapor.telepon) : "") + "</dd></div><div><dt>Dikirim</dt><dd>" + fmtWaktu(c.dibuat_pada) + "</dd></div></dl>" +
        '<div class="pg-text">' + paragraphs(c.isi) + "</div>" + formHTML(agFields, { status: c.status, tanggapan: c.tanggapan || "" }) + "</div>" +
        '<div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Tutup</button><button class="btn btn-coral" type="submit">Simpan tanggapan</button></div></form>', "facility-modal rt-wide");
    } catch (error) {
      if (App.route === route) toastError(error, "Pengaduan tidak dapat dibuka");
    }
  };
  Forms["ag-form"] = async (form) => {
    const ok = await submitForm(form, agFields, (v) => Api.put("/admin/pengaduan/" + form.dataset.id, { status: v.status, tanggapan: v.tanggapan || null }));
    if (ok) { Modal.close(); toast("Tanggapan disimpan", "Warga dapat melihat status terbaru."); App.reload(true); }
  };
}
