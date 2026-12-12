/* Kelola profil dan kontak RT */
"use strict";

{
  const REP = {
    misi: { label: "Misi", add: "Tambah misi", max: 10, cols: [{ k: "judul", label: "Judul misi", max: 150, tag: "input" }, { k: "teks", label: "Uraian", max: 1000, tag: "textarea" }] },
    kategori: { label: "Kategori demografi", add: "Tambah kategori", max: 20, cols: [{ k: "label", label: "Label (mis. Anak 0–12 th)", max: 100, tag: "input" }, { k: "jumlah", label: "Jumlah", tag: "input", number: true }] },
  };
  const KT = {
    profil: { label: "Profil & Sambutan", group: "profil", fields: [
      { name: "sambutan_ketua", label: "Sambutan Ketua RT", type: "textarea", rows: 5, max: 5000 }, { name: "deskripsi", label: "Deskripsi lingkungan (Tentang Kami)", type: "textarea", rows: 6, max: 10000 },
      { name: "hero_judul", label: "Judul banner beranda (slide 1)", max: 150 }, { name: "hero_teks", label: "Teks banner beranda (slide 1)", type: "textarea", rows: 2, max: 500 },
      { name: "hero2_judul", label: "Judul banner beranda (slide 2)", max: 150 }, { name: "hero2_teks", label: "Teks banner beranda (slide 2)", type: "textarea", rows: 2, max: 500 },
      { name: "hero3_judul", label: "Judul banner beranda (slide 3)", max: 150 }, { name: "hero3_teks", label: "Teks banner beranda (slide 3)", type: "textarea", rows: 2, max: 500 } ] },
    visimisi: { label: "Visi & Misi", group: "profil", fields: [{ name: "visi", label: "Visi", type: "textarea", rows: 3, max: 1000 }], reps: ["misi"] },
    kontak: { label: "Kontak & Lokasi", group: "kontak", fields: [
      { name: "alamat", label: "Alamat resmi", type: "textarea", rows: 2, max: 500 }, { name: "telepon", label: "Telepon resmi", max: 30 }, { name: "email", label: "Email resmi", type: "email", max: 150 },
      { name: "maps_url", label: "Tautan Google Maps", max: 500, pattern: "^https?://", patternMsg: "Tautan harus diawali http:// atau https://.", help: "Dibuka pengunjung dengan satu klik dari halaman Tentang Kami dan footer." } ] },
    demografi: { label: "Demografi Agregat", group: "demografi", fields: [
      { name: "dipublikasikan", label: "Tampilkan demografi ke publik (sudah disetujui)", type: "checkbox", help: "Hanya centang bila angka telah divalidasi dan disetujui pengurus berwenang." },
      { name: "jumlah_kk", label: "Jumlah kepala keluarga (KK)", type: "number", min: 0 } ], reps: ["kategori"] },
    media: { label: "Logo & Banner" },
  };
  const kt = { tab: "profil" };
  function repRowHTML(name, row = {}) {
    const def = REP[name];
    return '<div class="rep-row">' + def.cols.map((c) => c.tag === "textarea"
      ? '<textarea data-k="' + c.k + '" rows="2" maxlength="' + c.max + '" placeholder="' + c.label + '">' + esc(row[c.k]) + "</textarea>"
      : '<input data-k="' + c.k + '" ' + (c.number ? 'type="number" min="0" inputmode="numeric"' : "") + (c.max ? ' maxlength="' + c.max + '"' : "") + ' placeholder="' + c.label + '" value="' + esc(row[c.k]) + '" />').join("") +
      '<button type="button" class="row-btn danger" data-action="rep-del" aria-label="Hapus baris">' + icon("trash", 15) + "</button></div>";
  }
  function repHTML(name, rows) {
    const def = REP[name];
    return '<div class="fld repeater" data-field="' + name + '" data-repeater="' + name + '"><span class="fld-label">' + def.label + '</span><div class="rep-rows">' + (rows || []).map((r) => repRowHTML(name, r)).join("") +
      '</div><button type="button" class="btn btn-white btn-sm" data-action="rep-add" data-name="' + name + '">' + icon("plus", 14) + " " + def.add + '</button><small class="fld-error" role="alert"></small></div>';
  }
  Actions["rep-add"] = (el) => {
    const box = el.closest(".repeater"); const def = REP[el.dataset.name];
    if (box.querySelectorAll(".rep-row").length >= def.max) { toast("Batas tercapai", "Maksimal " + def.max + " baris.", "error"); return; }
    box.querySelector(".rep-rows").insertAdjacentHTML("beforeend", repRowHTML(el.dataset.name));
  };
  Actions["rep-del"] = (el) => el.closest(".rep-row").remove();
  function readRep(form, name) {
    const def = REP[name]; const out = []; let error = "";
    form.querySelectorAll('[data-repeater="' + name + '"] .rep-row').forEach((row) => {
      const item = {}; let any = false;
      def.cols.forEach((c) => { const v = row.querySelector('[data-k="' + c.k + '"]').value.trim(); item[c.k] = c.number ? (v === "" ? "" : Number(v)) : v; if (v !== "") any = true; });
      if (!any) return;
      def.cols.forEach((c) => { if (item[c.k] === "" && !error) error = "Setiap baris " + def.label.toLowerCase() + " harus diisi lengkap."; if (c.number && item[c.k] !== "" && (!Number.isInteger(item[c.k]) || item[c.k] < 0) && !error) error = "Jumlah harus bilangan bulat ≥ 0."; });
      out.push(item);
    });
    return { rows: out, error };
  }
  Pages["a-konten"] = {
    title: "Profil & Kontak RT",
    load: async () => (await Api.get("/admin/pengaturan")).data,
    view(d) {
      const tab = KT[kt.tab];
      let body;
      if (kt.tab === "media") {
        const box = (jenis, label, url, posisi, posisiKey) => '<section class="panel pad"><h3>' + label + "</h3>" +
          (url && posisiKey
            ? '<form data-form="konten-posisi" data-posisi-key="' + posisiKey + '" novalidate>' + repositionerHTML(posisiKey, url, "2.4/1", posisi) +
              '<button class="btn btn-white" type="submit" style="margin-top:10px">Simpan posisi</button></form>'
            : (url ? '<img class="media-preview" src="' + esc(url) + '" alt="' + label + '" />' : '<p class="muted-note">Belum ada berkas diunggah.</p>')) +
          '<form data-form="konten-media" data-jenis="' + jenis + '" novalidate><div class="form-error" role="alert" hidden></div>' + formHTML([{ name: "berkas", label: "Pilih gambar baru", type: "file", required: true, accept: "image/jpeg,image/png,image/webp", mime: ["image/jpeg", "image/png", "image/webp"], maxSizeKb: 3072, help: "JPG/PNG/WEBP, maksimal 3 MB. Gunakan berkas resmi dari mitra." }]) +
          '<button class="btn btn-navy" type="submit" style="margin-top:14px">Unggah ' + label.toLowerCase() + "</button></form></section>";
        body = '<div class="two-col-form">' + box("logo", "Logo RT / Perumahan", d.profil.logo_url) +
          box("hero", "Gambar banner beranda (slide 1)", d.profil.hero_url, d.profil.hero_posisi, "hero_posisi") +
          box("hero2", "Gambar banner beranda (slide 2)", d.profil.hero2_url, d.profil.hero2_posisi, "hero2_posisi") +
          box("hero3", "Gambar banner beranda (slide 3)", d.profil.hero3_url, d.profil.hero3_posisi, "hero3_posisi") + "</div>";
      } else {
        const src = d[tab.group] || {};
        body = '<section class="panel pad"><form data-form="konten-form" data-tab="' + kt.tab + '" novalidate><div class="form-error" role="alert" hidden></div>' + formHTML(tab.fields, src) +
          (tab.reps || []).map((r) => repHTML(r, src[r])).join("") +
          '<button class="btn btn-coral" type="submit" style="margin-top:18px">Simpan perubahan</button></form></section>';
      }
      return contentHeader("PROFIL RT", "Profil & Kontak RT", "Konten halaman publik. Informasi hanya tampil setelah diisi dan disetujui pengurus berwenang.") +
        tabsHTML(Object.entries(KT).map(([key, t]) => ({ key, label: t.label })), kt.tab, "kt-tab") + body;
    },
  };
  Actions["kt-tab"] = (el) => { kt.tab = el.dataset.tab; App.redraw(); };
  Forms["konten-form"] = async (form) => {
    const tab = KT[form.dataset.tab];
    const values = readForm(form, tab.fields);
    const errors = validateFields(tab.fields, values);
    const reps = {};
    (tab.reps || []).forEach((n) => { const r = readRep(form, n); reps[n] = r.rows; if (r.error) errors[n] = r.error; });
    if (Object.keys(errors).length) { showErrors(form, errors); return; }
    const ok = await submitForm(form, tab.fields, async (v) => {
      const { body } = buildBody(tab.fields, v);
      App.data = (await Api.put("/admin/pengaturan", { [tab.group]: { ...body, ...reps } })).data;
    });
    if (ok) { toast("Perubahan disimpan", "Halaman publik diperbarui."); App.profil = null; loadProfil(); App.redraw(); }
  };
  Forms["konten-media"] = async (form) => {
    const fields = [{ name: "berkas", label: "Gambar", type: "file", required: true, accept: "image/*", mime: ["image/jpeg", "image/png", "image/webp"], maxSizeKb: 3072 }];
    const ok = await submitForm(form, fields, async (v) => {
      const fd = new FormData(); fd.append("jenis", form.dataset.jenis); fd.append("berkas", v.berkas);
      App.data = (await Api.post("/admin/pengaturan/media", fd)).data;
    });
    if (ok) { toast("Berkas diunggah", "Tampil pada halaman publik."); loadProfil(); App.redraw(); }
  };
  Forms["konten-posisi"] = async (form) => {
    const key = form.dataset.posisiKey;
    const val = form.querySelector('input[type="hidden"]').value;
    const btn = form.querySelector('[type="submit"]');
    if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = "Menyimpan…"; }
    try {
      App.data = (await Api.put("/admin/pengaturan", { profil: { [key]: val } })).data;
      toast("Posisi disimpan", "Banner beranda diperbarui.");
      App.profil = null; loadProfil(); App.redraw();
    } catch (e) { toastError(e); } finally { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; } }
  };
}
