/* =========================================================================
   Utilitas tampilan: format, ikon, modal, toast, formulir, validasi.
   Semua teks dari API melewati esc() untuk mencegah XSS.
   ========================================================================= */
"use strict";

/* Registri global; diisi oleh berkas di js/pages/ dan dipakai router di app.js. */
const Pages = {};   // nama halaman → { title, load(ctx), view(data, ctx), after(root, data, ctx) }
const Actions = {}; // data-action → fn(el, event)
const Forms = {};   // data-form → fn(form, event)

/* ------------------------------ FORMAT -------------------------------- */
const esc = (v) =>
  String(v === null || v === undefined ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const rupiah = (n) => "Rp" + new Intl.NumberFormat("id-ID").format(n || 0);
const pad2 = (n) => String(n).padStart(2, "0");

function parseDate(v) {
  if (!v) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(v);
}
const fmtTgl = (v) => {
  const d = parseDate(v);
  return d ? d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "—";
};
const fmtTglPanjang = (v) => {
  const d = parseDate(v);
  return d ? d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "—";
};
const fmtJam = (v) => {
  const d = parseDate(v);
  return d ? pad2(d.getHours()) + "." + pad2(d.getMinutes()) : "";
};
const fmtWaktu = (v) => (v ? fmtTgl(v) + ", " + fmtJam(v) : "—");
const isoDate = (d) => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
const toLocalInput = (v) => {
  const d = parseDate(v);
  return d ? isoDate(d) + "T" + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) : "";
};
const compact = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + " jt" : n >= 1e3 ? Math.round(n / 1e3) + " rb" : String(n));
const paragraphs = (text) =>
  esc(text).split(/\n{2,}/).map((p) => "<p>" + p.replace(/\n/g, "<br>") + "</p>").join("");
const debounce = (fn, ms = 350) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

/* -------------------------------- IKON -------------------------------- */
const ICONS = {
  home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  family: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M15 15.3a4.5 4.5 0 0 1 6 4.2v.5"/>',
  megaphone: '<path d="m3 11 15-5v12L3 14z"/><path d="M11.6 16.9 13 21H7l-1.8-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
  wallet: '<path d="M20 7V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h16v11H5a3 3 0 0 1-3-3V6"/><path d="M16 14h2"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 16 4-5 4 3 5-7"/>',
  message: '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 9h8M8 13h5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  logout: '<path d="M10 17l5-5-5-5M15 12H3"/><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  arrow: '<path d="m9 18 6-6-6-6"/>',
  arrowDown: '<path d="m6 9 6 6 6-6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  location: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A9.9 9.9 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6A17 17 0 0 0 2 12s4 7 10 7a9.7 9.7 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  receipt: '<path d="M6 3h12v19l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  shield: '<path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z"/><path d="m9 12 2 2 4-5"/>',
  edit: '<path d="M12 20h9"/><path d="m16.5 3.5 4 4L9 19l-5 1 1-5z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
};
function icon(name, size = 20) {
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
}

/* ---------------------------- EMPTY / STATE --------------------------- */
const emptyLarge = (ic, title, text) =>
  '<div class="empty-large"><span>' + icon(ic, 26) + "</span><h3>" + esc(title) + "</h3><p>" + esc(text) + "</p></div>";
const emptyInline = (ic, title, text) =>
  '<div class="empty-state">' + icon(ic, 28) + "<h4>" + esc(title) + "</h4><p>" + esc(text) + "</p></div>";
const loadingBlock = (label = "Memuat data…") =>
  '<div class="loading-block" role="status" aria-live="polite"><i class="spinner"></i><span>' + esc(label) + "</span></div>";
const errorBlock = (message, retryAction = "reload-view") =>
  '<div class="error-block" role="alert">' + icon("shield", 26) + "<h4>Data tidak dapat dimuat</h4><p>" + esc(message) +
  '</p><button class="btn btn-navy" data-action="' + retryAction + '">Coba lagi</button></div>';

function brand(compact = false, light = false, logoUrl = null) {
  const mark = logoUrl ? '<div class="brand-mark brand-logo"><img src="' + esc(logoUrl) + '" alt="Logo RT" /></div>' : '<div class="brand-mark"><span>07</span></div>';
  return '<div class="brand' + (light ? " brand-light" : "") + '">' + mark +
    (!compact ? "<div><strong>" + RT.name + "</strong><small>" + RT.perumahan + "</small></div>" : "") + "</div>";
}

/* ------------------------------- BADGES ------------------------------- */
const badge = (text, kind = "neutral") => '<span class="badge ' + kind + '"><i></i>' + esc(text) + "</span>";
const STATUS = {
  due: { paid: ["Lunas", "success"], overdue: ["Menunggak", "danger"], unpaid: ["Belum dibayar", "neutral"] },
  payment: { pending: ["Menunggu verifikasi", "pending"], verified: ["Terverifikasi", "success"], rejected: ["Ditolak", "danger"] },
  complaint: { submitted: ["Diajukan", "neutral"], in_review: ["Sedang diproses", "info"], resolved: ["Selesai", "success"], rejected: ["Ditolak", "danger"] },
  post: { published: ["Tayang", "success"], draft: ["Draft", "neutral"] },
};
const statusBadge = (group, key) => { const s = (STATUS[group] || {})[key] || [key, "neutral"]; return badge(s[0], s[1]); };

/* ------------------------------ TOAST --------------------------------- */
let toastTimer = null;
function toast(title, text, type = "success") {
  let root = document.getElementById("toast-root");
  if (!root) { root = document.createElement("div"); root.id = "toast-root"; document.body.appendChild(root); }
  root.innerHTML =
    '<div class="toast toast-' + type + '" role="status"><span>' + icon(type === "error" ? "close" : "check", 16) + "</span>" +
    "<div><strong>" + esc(title) + "</strong>" + (text ? "<p>" + esc(text) + "</p>" : "") + "</div>" +
    '<button data-action="toast-close" aria-label="Tutup">' + icon("close", 16) + "</button></div>";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { root.innerHTML = ""; }, type === "error" ? 6000 : 3500);
}
const toastError = (e, title = "Gagal") => toast(title, e && e.message ? e.message : String(e), "error");

/* ------------------------------- MODAL -------------------------------- */
const Modal = {
  resolver: null,
  open(html, cls = "facility-modal") {
    let root = document.getElementById("modal-root");
    if (!root) { root = document.createElement("div"); root.id = "modal-root"; document.body.appendChild(root); }
    root.innerHTML = '<div class="modal-backdrop" data-modal-backdrop><div class="' + cls + ' rt-modal" role="dialog" aria-modal="true">' + html + "</div></div>";
    document.body.classList.add("modal-open");
    const first = root.querySelector("input:not([type=hidden]):not([type=checkbox]), select, textarea");
    if (first) setTimeout(() => first.focus(), 30);
  },
  close() {
    const root = document.getElementById("modal-root");
    if (root) root.innerHTML = "";
    document.body.classList.remove("modal-open");
    if (this.resolver) { this.resolver(false); this.resolver = null; }
  },
  isOpen() { const r = document.getElementById("modal-root"); return !!(r && r.firstChild); },
  head(kicker, title) {
    return '<div class="detail-head"><div><span>' + esc(kicker) + "</span><h2>" + esc(title) + "</h2></div>" +
      '<button class="icon-btn" data-action="modal-close" aria-label="Tutup">' + icon("close") + "</button></div>";
  },
};
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && Modal.isOpen()) Modal.close(); });

function confirmBox({ title, text, confirmLabel = "Ya, lanjutkan", danger = false }) {
  return new Promise((resolve) => {
    Modal.open(
      Modal.head("KONFIRMASI", title) +
      '<div class="facility-form"><p class="confirm-text">' + esc(text) + "</p></div>" +
      '<div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Batal</button>' +
      '<button class="btn ' + (danger ? "btn-danger" : "btn-coral") + '" data-action="confirm-yes">' + esc(confirmLabel) + "</button></div>",
      "complaint-modal"
    );
    Modal.resolver = resolve;
  });
}

/* ------------------------------ FORMULIR ------------------------------ */
/* Skema field: { name, label, type, required, options, help, max, min, step,
   pattern, patternMsg, rows, accept, value, disabled, hidden, validate(values) } */
function fieldHTML(f, value, all) {
  const id = "f_" + f.name.replace(/\W/g, "_");
  const v = value !== undefined ? value : f.value;

  if (f.type === "reposition") {
    const previewUrl = (all && f.previewKey ? all[f.previewKey] : null) || f.previewUrl || null;
    return '<div class="fld fld-reposition" data-field="' + f.name + '"><span class="field-label">' + esc(f.label || "Atur posisi foto") + "</span>" +
      repositionerHTML(f.name, previewUrl, f.ratio || "1/1", v, f.linkedTo) + "</div>";
  }
  const dis = f.disabled ? " disabled" : "";
  const req = f.required ? ' <em class="req" title="wajib diisi">*</em>' : "";
  const help = f.help ? '<small class="fld-help">' + esc(f.help) + "</small>" : "";
  const err = '<small class="fld-error" role="alert"></small>';
  const attrs = (f.max ? ' maxlength="' + f.max + '"' : "") + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + (f.change ? ' data-change="' + f.change + '"' : "");

  if (f.type === "checkbox") {
    return '<div class="fld fld-check" data-field="' + f.name + '"><label class="field-check"><input type="checkbox" name="' + f.name + '"' + (v ? " checked" : "") + dis + (f.change ? ' data-change="' + f.change + '"' : "") + " /> " + esc(f.label) + "</label>" + help + err + "</div>";
  }
  if (f.type === "checkgroup") {
    const sel = Array.isArray(v) ? v : [];
    return '<div class="fld" data-field="' + f.name + '"><span class="fld-label">' + esc(f.label) + req + "</span>" +
      '<div class="check-grid">' + (f.options || []).map((o) =>
        '<label class="field-check"><input type="checkbox" name="' + f.name + '" value="' + esc(o.value) + '"' + (sel.includes(o.value) ? " checked" : "") + dis + " /> " + esc(o.label) + "</label>").join("") +
      "</div>" + help + err + "</div>";
  }

  let control;
  if (f.type === "textarea") {
    control = '<textarea id="' + id + '" name="' + f.name + '" rows="' + (f.rows || 4) + '"' + attrs + dis + ">" + esc(v) + "</textarea>";
  } else if (f.type === "select") {
    control = '<select id="' + id + '" name="' + f.name + '"' + dis + (f.change ? ' data-change="' + f.change + '"' : "") + ">" +
      (f.blank !== false ? '<option value="">' + esc(f.blank || "Pilih…") + "</option>" : "") +
      (f.options || []).map((o) => '<option value="' + esc(o.value) + '"' + (String(o.value) === String(v ?? "") ? " selected" : "") + ">" + esc(o.label) + "</option>").join("") +
      "</select>";
  } else if (f.type === "file") {
    control = '<input id="' + id + '" type="file" name="' + f.name + '" accept="' + (f.accept || "") + '"' + dis + (f.change ? ' data-change="' + f.change + '"' : "") + " />";
  } else if (f.type === "password") {
    control = '<input id="' + id + '" type="password" name="' + f.name + '" autocomplete="new-password"' + attrs + dis + " />";
  } else {
    const type = f.type || "text";
    const extra = (f.min !== undefined ? ' min="' + f.min + '"' : "") + (f.maxValue ? ' max="' + f.maxValue + '"' : "") + (f.step ? ' step="' + f.step + '"' : "");
    control = '<input id="' + id + '" type="' + type + '" name="' + f.name + '" value="' + esc(v) + '"' + (type === "number" ? ' inputmode="numeric"' : "") + extra + attrs + dis + " />";
  }
  return '<div class="fld" data-field="' + f.name + '"><label class="field-label" for="' + id + '">' + esc(f.label) + req + "</label>" + control + help + err + "</div>";
}

function formHTML(fields, values = {}) {
  return fields.filter((f) => !f.hidden).map((f) => fieldHTML(f, values[f.name], values)).join("");
}

function readForm(form, fields) {
  const out = {};
  fields.filter((f) => !f.hidden).forEach((f) => {
    const els = form.querySelectorAll('[name="' + f.name + '"]');
    if (!els.length) return;
    if (f.type === "checkbox") out[f.name] = els[0].checked;
    else if (f.type === "checkgroup") out[f.name] = [...els].filter((e) => e.checked).map((e) => e.value);
    else if (f.type === "file") out[f.name] = els[0].files[0] || null;
    else {
      const raw = els[0].value;
      out[f.name] = f.type === "textarea" ? raw.trim() : raw.trim();
    }
  });
  return out;
}

function validateFields(fields, values) {
  const errors = {};
  fields.filter((f) => !f.hidden && !f.disabled).forEach((f) => {
    const v = values[f.name];
    const empty = v === "" || v === null || v === undefined || (Array.isArray(v) && !v.length);
    if (f.required && f.type !== "checkbox" && empty) { errors[f.name] = f.label + " wajib diisi."; return; }
    if (empty && f.always && f.validate) { const m0 = f.validate(values); if (m0) errors[f.name] = m0; return; }
    if (empty) return;
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[f.name] = "Format email tidak valid.";
    else if (f.type === "number") {
      const n = Number(v);
      if (!Number.isFinite(n)) errors[f.name] = f.label + " harus berupa angka.";
      else if (f.integer !== false && !Number.isInteger(n)) errors[f.name] = f.label + " harus berupa bilangan bulat.";
      else if (f.min !== undefined && n < f.min) errors[f.name] = f.label + " minimal " + f.min + ".";
      else if (f.maxValue !== undefined && n > f.maxValue) errors[f.name] = f.label + " maksimal " + f.maxValue + ".";
    } else if (typeof v === "string") {
      if (f.max && v.length > f.max) errors[f.name] = f.label + " maksimal " + f.max + " karakter.";
      else if (f.minLength && v.length < f.minLength) errors[f.name] = f.label + " minimal " + f.minLength + " karakter.";
      else if (f.pattern && !new RegExp(f.pattern).test(v)) errors[f.name] = f.patternMsg || f.label + " tidak valid.";
    } else if (v instanceof File) {
      if (f.maxSizeKb && v.size > f.maxSizeKb * 1024) errors[f.name] = "Ukuran berkas maksimal " + f.maxSizeKb / 1024 + " MB.";
      else if (f.accept && f.mime && !f.mime.includes(v.type)) errors[f.name] = "Tipe berkas tidak didukung.";
    }
    if (!errors[f.name] && f.validate) { const m = f.validate(values); if (m) errors[f.name] = m; }
  });
  return errors;
}

function showErrors(form, errors, fields) {
  form.querySelectorAll(".fld.has-error").forEach((el) => el.classList.remove("has-error"));
  form.querySelectorAll(".fld-error").forEach((el) => { el.textContent = ""; });
  const banner = form.querySelector(".form-error");
  if (banner) { banner.textContent = ""; banner.hidden = true; }

  const general = [];
  let firstEl = null;
  Object.entries(errors || {}).forEach(([key, val]) => {
    const msg = Array.isArray(val) ? val[0] : val;
    const root = key.split(".")[0];
    const last = key.split(".").pop();
    const wrap = form.querySelector('[data-field="' + key + '"]') || form.querySelector('[data-field="' + root + '"]') || form.querySelector('[data-field="' + last + '"]');
    if (wrap) {
      wrap.classList.add("has-error");
      const slot = wrap.querySelector(".fld-error");
      if (slot) slot.textContent = (slot.textContent ? slot.textContent + " " : "") + msg;
      if (!firstEl) firstEl = wrap;
    } else general.push(msg);
  });
  if (general.length && banner) { banner.textContent = general.join(" "); banner.hidden = false; firstEl = firstEl || banner; }
  if (firstEl) {
    firstEl.scrollIntoView({ block: "center", behavior: "smooth" });
    const input = firstEl.querySelector("input, select, textarea");
    if (input) input.focus({ preventScroll: true });
  }
}

/* Alur kirim formulir standar: validasi klien → panggilan API → tangani 422. */
async function submitForm(form, fields, send) {
  const btn = form.querySelector('[type="submit"]');
  const values = readForm(form, fields);
  const errors = validateFields(fields, values);
  if (Object.keys(errors).length) { showErrors(form, errors, fields); return false; }
  showErrors(form, {}, fields);
  if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = "Menyimpan…"; }
  try {
    await send(values);
    return true;
  } catch (e) {
    if (e.status === 422) showErrors(form, Object.keys(e.errors).length ? e.errors : { _: e.message }, fields);
    else toastError(e);
    return false;
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }
  }
}

/* Bentuk FormData / JSON dari nilai formulir; field kosong dikirim sebagai null (JSON) atau "" (multipart). */
function buildBody(fields, values, extra = {}) {
  const hasFile = fields.some((f) => f.type === "file" && values[f.name]);
  const clean = { ...extra };
  fields.filter((f) => !f.hidden && !f.disabled && !f.noSend).forEach((f) => {
    const v = values[f.name];
    if (f.type === "file") return;
    const idSelect = f.type === "select" && /_id$/.test(f.name) && v !== "" && v !== null;
    clean[f.name] = v === "" ? null : (f.type === "number" && v !== null) || idSelect ? Number(v) : v;
  });
  if (!hasFile) return { body: clean, multipart: false };
  const fd = new FormData();
  Object.entries(clean).forEach(([k, v]) => {
    if (Array.isArray(v)) v.forEach((x) => fd.append(k + "[]", x));
    else if (typeof v === "boolean") fd.append(k, v ? "1" : "0");
    else fd.append(k, v === null || v === undefined ? "" : v);
  });
  fields.filter((f) => f.type === "file" && values[f.name]).forEach((f) => fd.append(f.name, values[f.name]));
  return { body: fd, multipart: true };
}

/* ------------------------------ KOMPONEN ------------------------------ */
function normMeta(m) {
  if (!m) return null;
  return {
    page: m.halaman || m.current_page || 1,
    perPage: m.per_halaman || m.per_page || 15,
    total: m.total || 0,
    last: m.halaman_terakhir || m.last_page || 1,
  };
}
function pagination(metaRaw, action = "page") {
  const m = normMeta(metaRaw);
  if (!m || m.last <= 1) return m && m.total ? '<div class="pagination"><span>' + m.total + " data</span></div>" : "";
  const from = (m.page - 1) * m.perPage + 1;
  const to = Math.min(m.page * m.perPage, m.total);
  let btns = '<button data-action="' + action + '" data-page="' + (m.page - 1) + '"' + (m.page <= 1 ? " disabled" : "") + ' aria-label="Sebelumnya">&lsaquo;</button>';
  const start = Math.max(1, Math.min(m.page - 2, m.last - 4));
  for (let p = start; p <= Math.min(m.last, start + 4); p++) {
    btns += '<button class="' + (p === m.page ? "active" : "") + '" data-action="' + action + '" data-page="' + p + '">' + p + "</button>";
  }
  btns += '<button data-action="' + action + '" data-page="' + (m.page + 1) + '"' + (m.page >= m.last ? " disabled" : "") + ' aria-label="Berikutnya">&rsaquo;</button>';
  return '<div class="pagination"><span>Menampilkan ' + from + "–" + to + " dari " + m.total + "</span><div>" + btns + "</div></div>";
}

function table(columns, rows, emptyHtml) {
  if (!rows.length) return emptyHtml || "";
  return '<div class="table-scroll"><table class="data-table"><thead><tr>' +
    columns.map((c) => "<th" + (c.cls ? ' class="' + c.cls + '"' : "") + ">" + (c.h || "") + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows.map((r) => "<tr>" + columns.map((c) => "<td" + (c.cls ? ' class="' + c.cls + '"' : "") + ">" + c.cell(r) + "</td>").join("") + "</tr>").join("") +
    "</tbody></table></div>";
}

const iconBtn = (action, ic, label, data = "", danger = false) =>
  '<button class="row-btn' + (danger ? " danger" : "") + '" data-action="' + action + '" ' + data + ' title="' + esc(label) + '" aria-label="' + esc(label) + '">' + icon(ic, 15) + "</button>";

function contentHeader(kicker, title, text, actionHtml) {
  return '<div class="content-header"><div><div class="page-kicker">' + kicker + "</div><h1>" + title + "</h1><p>" + text + "</p></div>" + (actionHtml || "") + "</div>";
}
const panelHead = (title, subtitle, right = "") =>
  '<div class="panel-head"><div><h3>' + title + "</h3><p>" + subtitle + "</p></div>" + right + "</div>";
const metricCard = (ic, label, value, note, i = 0) =>
  '<article class="metric-card metric-' + i + '"><div class="metric-top"><span class="metric-icon">' + icon(ic) + "</span></div><p>" + label + "</p><strong>" + value + "</strong><small>" + note + "</small></article>";
const tabsHTML = (tabs, active, action) =>
  '<div class="news-tabs rt-tabs" role="tablist">' + tabs.map((t) =>
    '<button role="tab" class="' + (t.key === active ? "active" : "") + '" data-action="' + action + '" data-tab="' + t.key + '">' + esc(t.label) + (t.count ? ' <span class="tab-count">' + t.count + "</span>" : "") + "</button>").join("") + "</div>";

/* Format dan pilihan yang dipakai lintas halaman. */
const hariIni = () => isoDate(new Date());
const bulanPanjang = (ym) => { const [y, m] = ym.split("-"); return MONTHS[+m - 1] + " " + y; };
const METODE = [{ value: "tunai", label: "Tunai" }, { value: "transfer", label: "Transfer bank" }, { value: "qris", label: "QRIS" }, { value: "lainnya", label: "Lainnya" }];
const katOptions = (list, jenis) => list.filter((k) => k.aktif && k.jenis === jenis).map((k) => ({ value: k.id, label: k.nama }));
const FASILITAS_TIPE = { facility: "Fasilitas Lingkungan", service: "Layanan Lingkungan", procedure: "Prosedur Layanan Administrasi", event: "Kegiatan Hari Besar" };
const initialsOf = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

/* Kartu berita dan pengumuman untuk beranda dan daftar publik. */
const postType = (t) => (t === "berita" ? "Berita" : "Pengumuman");
function postCard(p, i) {
  return '<article class="post-card">' + (p.cover_url ? '<img class="post-cover" src="' + esc(p.cover_url) + '" alt="" loading="lazy" />' : "") +
    '<span class="news-index">' + pad2(i + 1) + '</span><div class="card-meta"><span>' + postType(p._type) + "</span><time>" + fmtTgl(p.published_at) + "</time></div>" +
    "<h3>" + esc(p.title) + "</h3>" + (p.excerpt ? "<p>" + esc(p.excerpt) + "</p>" : "") +
    '<button class="text-link" data-action="open-post" data-type="' + p._type + '" data-slug="' + esc(p.slug) + '">Baca selengkapnya ' + icon("arrow", 15) + "</button></article>";
}

function reportMetric(ic, label, value, note) {
  return "<article><div><span>" + label + "</span>" + icon(ic, 20) + "</div><strong>" + value + "</strong><p>" + note + "</p></article>";
}

/* Detail transaksi untuk halaman keuangan warga dan pengurus. */
function trxAmountCell(t) {
  return '<span class="' + (t.jenis === "income" ? "amount-in" : "amount-out") + '">' + (t.jenis === "income" ? "+" : "−") + rupiah(t.nominal) + "</span>";
}
const trxTypeBadge = (t) => badge(t.jenis_label, t.jenis === "income" ? "income" : "expense");

function trxDetailModal(t) {
  Modal.open(
    Modal.head("DETAIL TRANSAKSI", t.deskripsi) +
    '<div class="detail-amount ' + (t.jenis === "income" ? "is-income" : "") + '"><span>' + icon(t.jenis === "income" ? "download" : "receipt", 20) + "</span><div><small>" + t.jenis_label + "</small><strong>" + (t.jenis === "income" ? "+" : "−") + rupiah(t.nominal) + "</strong></div></div>" +
    '<dl class="detail-list"><div><dt>Tanggal</dt><dd>' + fmtTglPanjang(t.tanggal) + "</dd></div><div><dt>Kategori</dt><dd>" + esc(t.kategori ? t.kategori.nama : "—") + "</dd></div>" +
    "<div><dt>Deskripsi</dt><dd>" + esc(t.deskripsi) + "</dd></div>" + (t.dicatat_oleh ? "<div><dt>Dicatat oleh</dt><dd>" + esc(t.dicatat_oleh) + "</dd></div>" : "") +
    "<div><dt>Bukti</dt><dd>" + (t.bukti_url ? '<button class="text-link" data-action="open-file" data-url="' + esc(t.bukti_url) + '">Lihat bukti</button>' : t.ada_bukti ? "Tersedia (khusus pengurus)" : "Tidak dilampirkan") + "</dd></div></dl>" +
    '<div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>',
    "detail-modal"
  );
}
const trxRows = {};
Actions["trx-detail"] = (el) => trxDetailModal(trxRows[el.dataset.id]);

/* --------------------------- CRUD GENERIK ----------------------------- */
function crudPage(cfg) {
  const id = cfg.id;
  const filtersList = cfg.filters || (cfg.filter ? [cfg.filter] : []);
  const st = { q: "", f: {}, page: 1 };
  const canWrite = () => Auth.can(...cfg.write);
  const rows = () => (App.data ? App.data.res.data : []);
  const fieldsFor = (mode, row) => cfg.fields(mode, row, App.data ? App.data.ctx : {});

  async function fetchList() {
    const query = { q: cfg.search ? st.q : undefined, page: cfg.paged ? st.page : undefined, per_page: cfg.paged ? 10 : undefined };
    filtersList.forEach((f) => { if (st.f[f.name]) query[f.name] = st.f[f.name]; });
    return Api.get(cfg.endpoint, query);
  }
  function listHTML(res) {
    const data = res.data;
    const cols = [...cfg.columns];
    if (canWrite() || cfg.rowActions) {
      cols.push({ h: "", cls: "act", cell: (r) => (cfg.rowActions ? cfg.rowActions(r, canWrite()) : "") +
        (canWrite() && !cfg.noEdit ? iconBtn(id + "-edit", "edit", "Ubah", 'data-id="' + r.id + '"') : "") +
        (canWrite() && !cfg.noDelete ? iconBtn(id + "-del", "trash", "Hapus", 'data-id="' + r.id + '"', true) : "") });
    }
    return table(cols, data, emptyInline(cfg.icon || "list", res.pesan || "Belum ada data.", cfg.emptyHint || "Data akan tampil setelah ditambahkan.")) + (cfg.paged ? pagination(res.meta, id + "-page") : "");
  }
  async function refresh() {
    App.region("crud-list", loadingBlock());
    try { App.data.res = await fetchList(); App.region("crud-list", listHTML(App.data.res)); }
    catch (e) { App.region("crud-list", errorBlock(e.message)); }
  }

  Pages["a-" + id] = {
    title: cfg.title,
    async load() { const [res, ctx] = await Promise.all([fetchList(), cfg.prepare ? cfg.prepare() : {}]); return { res, ctx }; },
    view({ res }) {
      return (
        contentHeader(cfg.kicker, cfg.title, cfg.subtitle, canWrite() ? '<button class="btn btn-coral" data-action="' + id + '-add">' + icon("plus", 16) + " " + cfg.addLabel + "</button>" : "") +
        (cfg.search || filtersList.length ? '<div class="table-toolbar">' +
          (cfg.search ? '<label class="search-box">' + icon("search", 16) + '<input data-input="' + id + '-search" placeholder="Cari…" value="' + esc(st.q) + '" aria-label="Cari" /></label>' : "") +
          filtersList.map((f) => '<select data-change="' + id + '-filter-' + f.name + '" aria-label="' + f.label + '"><option value="">' + f.label + "</option>" + f.options.map((o) => '<option value="' + o.value + '"' + (st.f[f.name] === o.value ? " selected" : "") + ">" + o.label + "</option>").join("") + "</select>").join("") + "</div>" : "") +
        '<section class="panel transaction-panel"><div id="crud-list">' + listHTML(res) + "</div></section>"
      );
    },
  };

  async function openForm(mode, row) {
    const fields = fieldsFor(mode, row);
    const values = {};
    fields.forEach((f) => {
      if (!row) return;
      values[f.name] = cfg.toValue ? cfg.toValue(f.name, row) : row[f.name];
      if (f.type === "reposition" && f.previewKey) values[f.previewKey] = row[f.previewKey];
    });
    Modal.open(Modal.head(mode === "create" ? "DATA BARU" : "UBAH DATA", mode === "create" ? cfg.addLabel : cfg.editTitle ? cfg.editTitle(row) : "Ubah data") +
      '<form data-form="' + id + '-form" data-mode="' + mode + '" data-id="' + (row ? row.id : "") + '" novalidate><div class="facility-form"><div class="form-error" role="alert" hidden></div>' +
      formHTML(fields, values) + (cfg.formNote ? '<div class="complaint-privacy">' + icon("shield", 17) + " " + cfg.formNote + "</div>" : "") + "</div>" +
      '<div class="modal-actions"><button type="button" class="btn btn-white" data-action="modal-close">Batal</button><button class="btn btn-coral" type="submit">Simpan</button></div></form>', "facility-modal rt-wide");
  }
  Actions[id + "-add"] = () => openForm("create", null);
  Actions[id + "-edit"] = async (el) => {
    let row = rows().find((r) => String(r.id) === el.dataset.id);
    try { if (cfg.beforeEdit) row = await cfg.beforeEdit(row); } catch (e) { toastError(e); return; }
    openForm("edit", row);
  };
  Forms[id + "-form"] = async (form) => {
    const mode = form.dataset.mode;
    const row = mode === "edit" ? rows().find((r) => String(r.id) === form.dataset.id) : null;
    const fields = fieldsFor(mode, row);
    const ok = await submitForm(form, fields, (v) => {
      const { body } = buildBody(fields, v, cfg.extra ? cfg.extra(v, mode) : {});
      return mode === "create" ? Api.post(cfg.endpoint, body) : Api.request("PUT", cfg.endpoint + "/" + form.dataset.id, { body });
    });
    if (ok) { Modal.close(); toast("Berhasil disimpan", cfg.noun + (mode === "create" ? " ditambahkan." : " diperbarui.")); App.reload(true); }
  };
  Actions[id + "-del"] = async (el) => {
    const row = rows().find((r) => String(r.id) === el.dataset.id);
    const yes = await confirmBox({ title: "Hapus " + cfg.noun + "?", text: cfg.deleteText ? cfg.deleteText(row) : "Data yang dihapus tidak dapat dikembalikan dari halaman ini.", confirmLabel: "Ya, hapus", danger: true });
    if (!yes) return;
    try { await Api.del(cfg.endpoint + "/" + row.id); toast("Berhasil dihapus", cfg.noun + " telah dihapus."); App.reload(true); }
    catch (e) { toastError(e, "Tidak dapat menghapus"); }
  };
  Actions[id + "-search"] = debounce((el) => { st.q = el.value.trim(); st.page = 1; refresh(); });
  filtersList.forEach((f) => { Actions[id + "-filter-" + f.name] = (el) => { st.f[f.name] = el.value; st.page = 1; refresh(); }; });
  Actions[id + "-page"] = (el) => { st.page = +el.dataset.page; refresh(); };
  if (cfg.actions) Object.entries(cfg.actions).forEach(([name, fn]) => { Actions[id + "-" + name] = (el) => fn(rows().find((r) => String(r.id) === el.dataset.id), el); });
}

const imgField = (label = "Foto / gambar", change = null) => ({ name: "foto", label, type: "file", accept: "image/jpeg,image/png,image/webp", mime: ["image/jpeg", "image/png", "image/webp"], maxSizeKb: 2048, help: "JPG/PNG/WEBP, maksimal 2 MB. Gunakan foto resmi dari lingkungan RT; jangan memakai foto acak.", change: change || "preview-reposition" });
const imgPositionField = (name, ratio, previewKey) => ({ name, type: "reposition", ratio, previewKey, linkedTo: "foto", label: "Atur posisi foto" });

/* Kotak geser posisi foto (gaya "reposition cover photo" ala media sosial). imgUrl null = belum ada foto. */
function repositionerHTML(inputName, imgUrl, ratio, posisi, linkedFileName = null) {
  const id = "pos_" + inputName.replace(/\W/g, "_");
  const pos = posisi && /^\d+% \d+%$/.test(posisi) ? posisi : "50% 50%";
  return (
    '<div class="repositioner' + (imgUrl ? "" : " is-empty") + '" data-reposition data-input="' + id + '"' +
    (linkedFileName ? ' data-linked="' + esc(linkedFileName) + '"' : "") + ' style="aspect-ratio:' + ratio + '">' +
    (imgUrl ? '<img src="' + esc(imgUrl) + '" style="object-position:' + esc(pos) + '" draggable="false" alt="" />' : '<span class="repositioner-empty-text">Belum ada foto</span>') +
    '<span class="repositioner-hint">Geser untuk atur posisi</span></div>' +
    '<input type="hidden" id="' + id + '" name="' + esc(inputName) + '" value="' + esc(pos) + '" />'
  );
}
const yesNo = (v, y, n) => badge(v ? y : n, v ? "success" : "neutral");
const POST_STATUS = [{ value: "draft", label: "Draft (belum tayang)" }, { value: "published", label: "Tayang ke publik" }];

/* ------------------------- BERITA & PENGUMUMAN ------------------------ */
function postCfg({ id, title, subtitle, endpoint, noun, addLabel, columns = [], fields = [], toValue }) {
  return {
    id, title, subtitle, endpoint, noun, addLabel, kicker: "KONTEN PUBLIK", icon: "megaphone",
    write: [id + ".kelola"], search: true, paged: true, formNote: "Konten hanya tampil ke publik setelah status diubah menjadi “Tayang”.",
    filter: { name: "status", label: "Semua status", options: POST_STATUS.map((o) => ({ value: o.value, label: o.value === "draft" ? "Draft" : "Tayang" })) },
    columns: [
      { h: "Judul", cell: (r) => "<strong>" + esc(r.title) + "</strong><small>" + esc(r.excerpt || "") + "</small>" },
      { h: "Status", cell: (r) => statusBadge("post", r.status) + (r.is_pinned ? " " + badge("Disematkan", "info") : "") },
      { h: "Tayang", cell: (r) => fmtTgl(r.published_at) },
      ...columns,
    ],
    fields: (mode, row) => [
      { name: "title", label: "Judul", required: true, max: 200 },
      { name: "excerpt", label: "Ringkasan singkat", type: "textarea", rows: 2, max: 500, help: "Tampil pada kartu daftar." },
      { name: "body", label: "Isi", type: "textarea", rows: 9, required: true, max: 100000 },
      { name: "status", label: "Status", type: "select", options: POST_STATUS, blank: false, required: true, value: "draft" },
      ...fields,
      { name: "cover", label: "Gambar sampul", type: "file", accept: "image/jpeg,image/png,image/webp", mime: ["image/jpeg", "image/png", "image/webp"], maxSizeKb: 2048, help: row && row.cover_url ? "Sudah ada sampul. Unggah berkas baru untuk menggantinya." : "Opsional. Maksimal 2 MB." },
    ],
    toValue,
    rowActions: (r, w) => (w ? iconBtn(id + "-pub", r.status === "published" ? "eyeOff" : "eye", r.status === "published" ? "Tarik dari publik" : "Publikasikan", 'data-id="' + r.id + '"') : ""),
    actions: {
      pub: async (r) => {
        try { await Api.patch(endpoint + "/" + r.id + "/publikasi", { publikasikan: r.status !== "published" }); toast(r.status === "published" ? "Ditarik dari publik" : "Dipublikasikan", r.title); App.reload(true); }
        catch (e) { toastError(e); }
      },
    },
    deleteText: (r) => "“" + r.title + "” akan dihapus dan tidak tampil lagi.",
  };
}
