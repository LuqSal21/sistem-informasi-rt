/* Daftar, detail, dan formulir pengaduan warga */
"use strict";

{
  const pgState = { status: "", q: "" };
  function pgRowsFiltered(list) {
    return list.filter((c) => (!pgState.status || c.status === pgState.status) && (!pgState.q || (c.subjek + " " + c.isi).toLowerCase().includes(pgState.q.toLowerCase())));
  }
  function pgListHTML(list) {
    const rows = pgRowsFiltered(list);
    return table([
      { h: "Tanggal", cell: (c) => fmtTgl(c.dibuat_pada) },
      { h: "Pengaduan", cell: (c) => "<strong>" + esc(c.subjek) + "</strong><small>" + esc(c.kategori) + "</small>" },
      { h: "Status", cell: (c) => statusBadge("complaint", c.status) },
      { h: "", cls: "act", cell: (c) => iconBtn("pg-detail", "eye", "Lihat detail", 'data-id="' + c.id + '"') },
    ], rows, emptyInline("message", list.length ? "Tidak ada pengaduan pada filter ini." : "Belum ada pengaduan.", list.length ? "" : "Pengaduan yang Anda kirim akan tampil di sini beserta status tindak lanjutnya."));
  }
  Pages["w-pengaduan"] = {
    title: "Pengaduan Saya",
    load: async () => ({ ...(await Api.get("/warga/pengaduan", { per_page: 100 })) }),
    view(res) {
      const list = res.data;
      const n = (s) => list.filter((c) => c.status === s).length;
      return (
        contentHeader("LAYANAN WARGA", "Pengaduan Saya", "Sampaikan kendala lingkungan dan pantau proses tindak lanjutnya.",
          '<button class="btn btn-coral" data-action="pg-new">' + icon("plus", 16) + " Buat pengaduan</button>") +
        '<div class="complaint-metrics citizen">' +
        ["message|Total Pengaduan|" + list.length + "|dikirim", "clock|Menunggu|" + n("submitted") + "|perlu ditinjau", "edit|Diproses|" + n("in_review") + "|sedang ditangani"].map((s) => {
          const [ic, l, v, note] = s.split("|");
          return "<article><span>" + icon(ic, 19) + "</span><div><p>" + l + "</p><strong>" + v + "</strong><small>" + note + "</small></div></article>";
        }).join("") + "</div>" +
        '<section class="panel complaint-panel"><div class="transaction-heading"><div><h3>Riwayat Pengaduan</h3><p>Status diperbarui oleh pengurus RT</p></div><div class="table-filters">' +
        '<label class="search-box">' + icon("search", 16) + '<input data-input="pg-search" placeholder="Cari pengaduan..." value="' + esc(pgState.q) + '" aria-label="Cari pengaduan" /></label>' +
        '<select data-change="pg-status" aria-label="Filter status"><option value="">Semua status</option>' + Object.entries(STATUS.complaint).map(([k, v]) => '<option value="' + k + '"' + (pgState.status === k ? " selected" : "") + ">" + v[0] + "</option>").join("") + "</select></div></div>" +
        '<div id="pg-list">' + pgListHTML(list) + "</div>" +
        '<div class="complaint-help">' + icon("shield", 18) + "<p>Identitas pelapor hanya dapat dilihat oleh pengurus dan tidak ditampilkan kepada warga lain.</p></div></section>"
      );
    },
  };
  Actions["pg-search"] = debounce((el) => { pgState.q = el.value.trim(); App.region("pg-list", pgListHTML(App.data.data)); }, 250);
  Actions["pg-status"] = (el) => { pgState.status = el.value; App.region("pg-list", pgListHTML(App.data.data)); };
  Actions["pg-detail"] = async (el) => {
    const route = App.route;
    try {
      const { data: c } = await Api.get("/warga/pengaduan/" + encodeURIComponent(el.dataset.id));
      if (App.route !== route) return;
      Modal.open(Modal.head("PENGADUAN • " + c.kategori.toUpperCase(), c.subjek) +
        '<div class="facility-form"><div class="pg-status-row">' + statusBadge("complaint", c.status) + "<small>Dikirim " + fmtWaktu(c.dibuat_pada) + "</small></div>" +
        '<div class="pg-text">' + paragraphs(c.isi) + "</div>" +
        (c.tanggapan ? '<div class="pg-response"><strong>Tanggapan pengurus' + (c.ditanggapi_oleh ? " (" + esc(c.ditanggapi_oleh) + ")" : "") + "</strong>" + paragraphs(c.tanggapan) + "<small>" + fmtWaktu(c.ditanggapi_pada) + "</small></div>"
          : '<div class="pg-response empty"><strong>Belum ada tanggapan</strong><p>Pengurus akan segera meninjau laporan Anda.</p></div>') + "</div>" +
        '<div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>', "facility-modal");
    } catch (error) {
      if (App.route === route) toastError(error, "Pengaduan tidak dapat dibuka");
    }
  };
  const pgFields = (kategori) => [
    { name: "subjek", label: "Judul pengaduan", required: true, max: 200, placeholder: "Contoh: Lampu jalan tidak menyala" },
    { name: "kategori", label: "Kategori", type: "select", required: true, options: kategori.map((k) => ({ value: k, label: k.charAt(0).toUpperCase() + k.slice(1) })), blank: "Pilih kategori" },
    { name: "lokasi", label: "Lokasi kejadian", max: 150, placeholder: "Blok atau titik lokasi", noSend: true },
    { name: "isi", label: "Detail pengaduan", type: "textarea", required: true, max: 4800, rows: 5, placeholder: "Jelaskan kondisi yang ingin dilaporkan..." },
  ];
  Actions["pg-new"] = () => {
    Modal.open(Modal.head("PENGADUAN LINGKUNGAN", "Buat pengaduan baru") +
      '<form data-form="pg-new" novalidate><div class="facility-form"><div class="form-error" role="alert" hidden></div>' + formHTML(pgFields(App.data.kategori)) +
      '<div class="complaint-privacy">' + icon("shield", 17) + " Identitas pelapor akan dijaga dan hanya dapat diakses pengurus.</div></div>" +
      '<div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Batal</button><button class="btn btn-coral" type="submit">Kirim pengaduan</button></div></form>');
  };
  Forms["pg-new"] = async (form) => {
    const fields = pgFields(App.data.kategori);
    const ok = await submitForm(form, fields, (v) => Api.post("/warga/pengaduan", {
      kategori: v.kategori, subjek: v.subjek, isi: (v.lokasi ? "Lokasi: " + v.lokasi + "\n\n" : "") + v.isi,
    }));
    if (ok) { Modal.close(); toast("Pengaduan berhasil dikirim", "Pengurus akan meninjau laporan Anda."); App.reload(true); }
  };
}
