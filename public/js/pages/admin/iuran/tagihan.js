/* Daftar, filter, pembuatan, dan penghapusan tagihan iuran */
"use strict";

const TagihanAdmin = (() => {
  const iu = { periode: new Date().getFullYear() + "-" + pad2(new Date().getMonth() + 1), status: "", page: 1 };

  function load() {
    return Api.get("/admin/iuran/tagihan", { periode: iu.periode, status: iu.status, page: iu.page, per_page: 10 });
  }

  function view(tag) {
    const w = canIuran();
    return '<section class="panel">' + panelHead("Tagihan Iuran", "Status dihitung dari pembayaran terverifikasi") +
      '<div class="table-toolbar"><label class="inline-label">Periode <input type="month" data-change="iu-filter" name="periode" value="' + esc(iu.periode) + '" /></label>' +
      '<select data-change="iu-filter" name="status" aria-label="Status"><option value="">Semua status</option>' + Object.entries(STATUS.due).map(([k, v]) => '<option value="' + k + '"' + (iu.status === k ? " selected" : "") + ">" + v[0] + "</option>").join("") + "</select></div>" +
      table([
        { h: "Warga", cell: (t) => "<strong>" + esc(t.warga ? t.warga.nama : "—") + "</strong><small>" + esc(t.aturan ? t.aturan.nama : "") + "</small>" }, { h: "Periode", cell: (t) => bulanPanjang(t.periode) },
        { h: "Nominal", cls: "num", cell: (t) => rupiah(t.nominal) }, { h: "Dibayar", cls: "num", cell: (t) => rupiah(t.dibayar) }, { h: "Sisa", cls: "num", cell: (t) => rupiah(t.sisa) },
        { h: "Status", cell: (t) => statusBadge("due", t.status) },
        { h: "", cls: "act", cell: (t) => (w && t.sisa > 0 ? '<button class="btn btn-navy btn-sm" data-action="iu-pay-batch" data-id="' + t.id + '">Catat bayar</button> ' : "") + iconBtn("iu-hist", "list", "Riwayat", 'data-id="' + t.id + '"') + (w ? iconBtn("iu-deltag", "trash", "Hapus tagihan", 'data-id="' + t.id + '"', true) : "") },
      ], tag.data, emptyInline("receipt", tag.pesan || "Belum ada tagihan.", "Buat tagihan untuk periode ini dari tombol “Buat tagihan”.")) + pagination(tag.meta, "iu-page") + "</section>";
  }

  Actions["iu-filter"] = (el) => { iu[el.name] = el.value; iu.page = 1; App.reload(true); };
  Actions["iu-page"] = (el) => { iu.page = +el.dataset.page; App.reload(true); };
  const findDue = (id) => App.data.tag.data.find((x) => String(x.id) === String(id));

  Actions["iu-new"] = async () => {
    let aturan, opsi;
    try { [aturan, opsi] = await Promise.all([Api.get("/admin/iuran/aturan"), Api.get("/admin/iuran/tagihan/opsi")]); } catch (e) { toastError(e); return; }
    const aktif = aturan.data.data ? aturan.data.data : aturan.data;
    const fields = tagihanFields(aktif.filter((a) => a.aktif), opsi.data);
    if (!fields[0].options.length) { toast("Belum ada aturan iuran aktif", "Buat aturan iuran terlebih dahulu di menu Aturan Iuran.", "error"); return; }
    Modal.open(Modal.head("TAGIHAN BARU", "Buat tagihan iuran") +
      '<form data-form="iu-new" novalidate><div class="facility-form"><div class="form-error" role="alert" hidden></div>' + formHTML(fields, { periode: iu.periode }) +
      '<div class="complaint-privacy">' + icon("shield", 17) + " Tagihan yang sudah ada untuk kavling dan periode yang sama akan dilewati.</div></div>" +
      '<div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Batal</button><button class="btn btn-coral" type="submit">Buat tagihan</button></div></form>', "facility-modal rt-wide");
    App._tagihanFields = fields;
  };
  const tagihanFields = (aturan, properti) => {
    // Satu kavling bisa terhubung ke lebih dari satu akun warga (mis. pemilik dan penyewa saat
    // dikontrakkan), jadi setiap pasangan kavling-akun ditawarkan sebagai pilihan tersendiri.
    const pasangan = properti.flatMap((p) => p.warga.map((w) => ({
      value: p.id + ":" + w.id,
      label: p.kode + " — " + w.nama + (p.warga.length > 1 ? " (salah satu dari " + p.warga.length + " akun di kavling ini)" : ""),
    })));
    return [
      { name: "aturan_id", label: "Aturan iuran", type: "select", required: true, blank: "Pilih aturan", options: aturan.map((a) => ({ value: a.id, label: a.nama + " — " + rupiah(a.nominal) })) },
      { name: "periode", label: "Periode tagihan", type: "month", required: true, pattern: "^\\d{4}-(0[1-9]|1[0-2])$", patternMsg: "Format periode: TTTT-BB, mis. 2026-12." },
      { name: "tenggat", label: "Tenggat khusus", type: "date", help: "Opsional. Kosongkan untuk memakai tanggal jatuh tempo aturan." },
      { name: "properties", label: "Pilih kavling (dan akun penanggung jawab) yang ditagih", type: "checkgroup", required: true,
        options: pasangan,
        validate: (v) => (!(v.properties || []).length ? "Pilih minimal satu kavling." : ""),
        help: pasangan.length ? "Hanya pilih satu akun per kavling untuk periode yang sama; kavling dengan lebih dari satu akun akan ditampilkan lebih dari sekali." : "Belum ada kavling dengan akun warga aktif. Hubungkan akun warga ke kavling terlebih dahulu." },
    ];
  };
  Forms["iu-new"] = async (form) => {
    const fields = App._tagihanFields;
    let res;
    const ok = await submitForm(form, fields, async (v) => {
      const body = {
        aturan_id: +v.aturan_id,
        periode: v.periode,
        properties: v.properties.map((pasangan) => {
          const [propertyId, wargaId] = pasangan.split(":").map(Number);
          return { property_id: propertyId, warga_id: wargaId };
        }),
      };
      if (v.tenggat) body.tenggat = v.tenggat;
      res = await Api.post("/admin/iuran/tagihan", body);
    });
    if (ok) { Modal.close(); iu.periode = form.elements.periode.value; toast("Tagihan dibuat", res.message); App.reload(true); }
  };

  Actions["iu-deltag"] = async (el) => {
    const t = findDue(el.dataset.id);
    if (!(await confirmBox({ title: "Hapus tagihan?", text: "Tagihan " + bulanPanjang(t.periode) + " untuk " + (t.warga ? t.warga.nama : "warga") + " akan dihapus. Tagihan yang sudah memiliki pembayaran tidak dapat dihapus.", confirmLabel: "Ya, hapus", danger: true }))) return;
    try { await Api.del("/admin/iuran/tagihan/" + t.id); toast("Tagihan dihapus", ""); App.reload(true); } catch (e) { toastError(e, "Tidak dapat menghapus"); }
  };

  return { load, view, findDue };
})();
