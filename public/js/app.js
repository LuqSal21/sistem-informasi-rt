
"use strict";

const KEUANGAN_BACA = ["keuangan.lihat", "transaksi.catat", "transaksi.ubah", "keuangan.atur"];
const ROUTES = [
  { path: "/", page: "home", layout: "publik" },
  { path: "/laporan-keuangan", page: "laporan", layout: "publik" },
  { path: "/tentang", page: "tentang", layout: "publik" },
  { path: "/pengumuman", page: "pengumuman", layout: "publik" },
  { path: "/fasilitas", page: "fasilitas", layout: "publik" },

  { path: "/warga", page: "w-beranda", layout: "app", access: "warga" },
  { path: "/warga/keuangan", page: "w-keuangan", layout: "app", access: "warga" },
  { path: "/warga/agenda", page: "w-agenda", layout: "app", access: "warga" },
  { path: "/warga/iuran", page: "w-iuran", layout: "app", access: "warga" },
  { path: "/warga/pengaduan", page: "w-pengaduan", layout: "app", access: "warga" },

  { path: "/admin", page: "a-dashboard", layout: "app", access: "pengurus" },
  { path: "/admin/berita", page: "a-berita", layout: "app", access: "pengurus", perm: ["berita.kelola"] },
  { path: "/admin/pengumuman", page: "a-pengumuman", layout: "app", access: "pengurus", perm: ["pengumuman.kelola"] },
  { path: "/admin/agenda", page: "a-agenda", layout: "app", access: "pengurus", perm: ["agenda.kelola"] },
  { path: "/admin/konten", page: "a-konten", layout: "app", access: "pengurus", perm: ["konten.kelola"] },
  { path: "/admin/pengurus", page: "a-pengurus", layout: "app", access: "pengurus", perm: ["konten.kelola"] },
  { path: "/admin/fasilitas", page: "a-fasilitas", layout: "app", access: "pengurus", perm: ["konten.kelola"] },
  { path: "/admin/keuangan", page: "a-transaksi", layout: "app", access: "pengurus", perm: KEUANGAN_BACA },
  { path: "/admin/kategori", page: "a-kategori", layout: "app", access: "pengurus", perm: ["keuangan.atur"] },
  { path: "/admin/saldo-awal", page: "a-saldo", layout: "app", access: "pengurus", perm: ["keuangan.atur"] },
  { path: "/admin/iuran", page: "a-iuran", layout: "app", access: "pengurus", perm: ["iuran.kelola", "keuangan.lihat"] },
  { path: "/admin/aturan-iuran", page: "a-aturan", layout: "app", access: "pengurus", perm: ["iuran.kelola", "keuangan.lihat"] },
  { path: "/admin/pengaduan", page: "a-pengaduan", layout: "app", access: "pengurus", perm: ["pengaduan.kelola"] },
  { path: "/admin/warga", page: "a-warga", layout: "app", access: "pengurus", perm: ["warga.kelola"], modul: "data_warga" },
  { path: "/admin/properti", page: "a-properti", layout: "app", access: "pengurus", perm: ["properti.kelola"], modul: "properti" },
  { path: "/admin/pengguna", page: "a-pengguna", layout: "app", access: "pengurus", perm: ["pengguna.kelola"] },
  { path: "/admin/audit", page: "a-audit", layout: "app", access: "pengurus", perm: ["audit.lihat"] },
];

const NAV_WARGA = [
  { label: "MENU WARGA", items: [
    { to: "/warga", icon: "grid", label: "Beranda Warga" },
    { to: "/warga/keuangan", icon: "chart", label: "Detail Keuangan" },
    { to: "/warga/agenda", icon: "calendar", label: "Agenda RT" },
    { to: "/warga/iuran", icon: "wallet", label: "Iuran Saya" },
    { to: "/warga/pengaduan", icon: "message", label: "Pengaduan Saya" },
  ] },
];
const NAV_ADMIN = [
  { label: "RINGKASAN", items: [{ to: "/admin", icon: "grid", label: "Dashboard" }] },
  { label: "KONTEN", items: [
    { to: "/admin/berita", icon: "file", label: "Kelola Berita" },
    { to: "/admin/pengumuman", icon: "megaphone", label: "Kelola Pengumuman" },
    { to: "/admin/agenda", icon: "calendar", label: "Kelola Agenda" },
    { to: "/admin/konten", icon: "settings", label: "Profil & Kontak RT" },
    { to: "/admin/pengurus", icon: "users", label: "Struktur Pengurus" },
    { to: "/admin/fasilitas", icon: "home", label: "Fasilitas & Layanan" },
  ] },
  { label: "KEUANGAN", items: [
    { to: "/admin/keuangan", icon: "chart", label: "Transaksi Kas" },
    { to: "/admin/kategori", icon: "list", label: "Kategori Transaksi" },
    { to: "/admin/saldo-awal", icon: "wallet", label: "Saldo Awal" },
    { to: "/admin/iuran", icon: "receipt", label: "Tagihan & Pembayaran" },
    { to: "/admin/aturan-iuran", icon: "shield", label: "Aturan Iuran" },
  ] },
  { label: "LAYANAN & DATA", items: [
    { to: "/admin/pengaduan", icon: "message", label: "Data Pengaduan" },
    { to: "/admin/warga", icon: "family", label: "Data Warga" },
    { to: "/admin/properti", icon: "location", label: "Data Rumah/Kavling" },
  ] },
  { label: "SISTEM", items: [
    { to: "/admin/pengguna", icon: "user", label: "Akun Pengguna" },
    { to: "/admin/audit", icon: "eye", label: "Jejak Audit" },
  ] },
];

const App = {
  route: null,
  layoutKey: null,
  data: null,
  seq: 0,
  profil: null,
  heroSlide: 0,

  go(path) { if (parseHash() === path) App.reload(); else location.hash = "#" + path; },
  root() { return document.getElementById("root"); },
  view() { return document.getElementById("view"); },
  setView(html) { const v = this.view(); if (v) v.innerHTML = html; },
  region(id, html) { const el = document.getElementById(id); if (el) el.innerHTML = html; },
  page() { return this.route ? Pages[this.route.page] : null; },
  redraw() {
    const p = this.page();
    if (!p || this.data === null) return;
    this.setView(p.view(this.data, this.ctx()));
    if (p.after) p.after(this.view(), this.data, this.ctx());
  },
  ctx() { return { route: this.route, query: parseQuery() }; },
  async reload(silent = false) {
    const p = this.page();
    if (!p) return;
    const seq = ++this.seq;
    if (!silent) this.setView(loadingBlock());
    try {
      const data = await p.load(this.ctx());
      if (seq !== this.seq) return;
      this.data = data;
      this.redraw();
    } catch (e) {
      if (seq !== this.seq) return;
      if (e.status === 403 || e.status === 404) this.setView(accessInfo(e));
      else this.setView(errorBlock(e.message));
    }
  },
};

function accessInfo(e) {
  return '<div class="rt-notice">' + emptyLarge("lock", e.status === 404 ? "Fitur belum diaktifkan" : "Akses ditolak",
    e.status === 404 ? "Modul ini belum diaktifkan. Hubungi Ketua RT / pengembang untuk mengaktifkannya setelah disetujui mitra." : e.message) + "</div>";
}

function parseHash() {
  const raw = (location.hash || "").replace(/^#/, "").split("?")[0];
  return ("/" + raw.replace(/^\/+/, "")).replace(/\/+$/, "") || "/";
}
function parseQuery() {
  const q = (location.hash.split("?")[1] || "");
  return Object.fromEntries(new URLSearchParams(q));
}

// Satpam Akses
function routeAllowed(route) {
  if (!route.access) return true;
  if (route.access === "warga") return Auth.isWarga();
  if (!Auth.isAdmin()) return false;
  if (route.modul && !Auth.modul[route.modul]) return false;
  return !route.perm || Auth.can(...route.perm);
}

function guard(route) {
  if (!route.access) return {};
  if (!Auth.isLoggedIn()) return { redirect: "/", message: "Silakan masuk terlebih dahulu.", openLogin: route.access === "warga" ? "warga" : "admin" };
  if (route.access === "warga" && !Auth.isWarga())
    return { redirect: "/admin", message: "Halaman warga tidak dapat dibuka dengan akun pengurus." };
  if (route.access === "pengurus" && !Auth.isAdmin())
    return { redirect: "/warga", message: "Halaman pengurus tidak dapat dibuka dengan akun warga." };
  if (route.access === "pengurus" && route.modul && !Auth.modul[route.modul])
    return { redirect: "/admin", message: "Modul ini belum diaktifkan." };
  if (route.perm && !Auth.can(...route.perm))
    return { redirect: "/admin", message: "Anda tidak memiliki izin untuk halaman tersebut." };
  return {};
}

function navLink(to, label) { return '<button data-action="go" data-to="' + to + '">' + label + "</button>"; }

function publicHeaderHTML() {
  const logo = App.profil && App.profil.logo_url;
  const u = Auth.user;
  return (
    '<header class="public-header"><div class="container nav-inner">' +
    '<button class="brand-button" data-action="go" data-to="/">' + brand(false, false, logo) + "</button>" +
    '<nav class="public-nav" aria-label="Navigasi utama">' +
    navLink("/", "Beranda") + navLink("/laporan-keuangan", "Laporan Keuangan") + navLink("/tentang", "Tentang Kami") +
    navLink("/pengumuman", "Pengumuman") + navLink("/fasilitas", "Fasilitas & Layanan") +
    (Auth.isWarga() ? navLink("/warga/agenda", "Agenda Warga") : "") +
    (u ? '<button class="btn btn-coral mobile-login" data-action="go" data-to="' + Auth.home() + '">Kembali ke Dashboard</button>'
       : '<button class="btn btn-coral mobile-login" data-action="login-open">Masuk</button>') +
    "</nav>" +
    '<div class="nav-actions">' +
    (u
      ? '<button class="public-user-switch desktop-login" data-action="go" data-to="' + Auth.home() + '"><div class="avatar">' + esc(Auth.initials()) +
        '</div><div><span>Mode Publik</span><strong>Kembali ke ' + (Auth.isAdmin() ? "Admin" : "Warga") + "</strong></div>" + icon("arrow", 15) + "</button>"
      : '<button class="btn btn-coral desktop-login" data-action="login-open">Masuk</button>') +
    '<button class="icon-btn menu-btn" aria-label="Buka menu" data-action="menu-toggle">' + icon("menu") + "</button>" +
    "</div></div></header>"
  );
}

function footerHTML() {
  const p = App.profil || {};
  const k = p.kontak || {};
  const kontak = [k.alamat, k.telepon, k.email].filter(Boolean).map((v) => "<p>" + esc(v) + "</p>").join("");
  return (
    '<footer class="footer"><div class="container footer-grid">' +
    "<div>" + brand(true, false, p.logo_url) + "<p>" + RT.perumahan + ", " + RT.kelurahan + ", " + RT.kecamatan + ", " + RT.kota + ".</p></div>" +
    "<div><h4>Navigasi</h4>" +
    navLink("/", "Beranda") + navLink("/laporan-keuangan", "Laporan Keuangan") + navLink("/tentang", "Profil RT") +
    navLink("/pengumuman", "Pengumuman & Berita") + navLink("/fasilitas", "Fasilitas & Layanan") + "</div>" +
    "<div><h4>Hubungi pengurus</h4>" + (kontak || "<p>Kontak resmi belum tersedia.</p>") +
    '<button data-action="open-maps">Buka lokasi di Google Maps</button></div>' +
    '<div class="footer-note"><p>&copy; ' + new Date().getFullYear() + " " + RT.name + " &middot; " + RT.perumahan + "</p><span>Informasi yang dekat, lingkungan yang kuat.</span></div>" +
    "</div></footer>"
  );
}

function sidebarNavHTML(path) {
  const groups = Auth.isAdmin() ? NAV_ADMIN : NAV_WARGA;
  return groups.map((g) => {
    const items = g.items.filter((it) => routeAllowed(ROUTES.find((r) => r.path === it.to)));
    if (!items.length) return "";
    return "<small>" + g.label + "</small>" + items.map((it) =>
      '<button class="' + (path === it.to ? "active" : "") + '" data-action="go" data-to="' + it.to + '">' + icon(it.icon) + "<span>" + it.label + "</span>" + (path === it.to ? "<i></i>" : "") + "</button>").join("");
  }).join("");
}

function appShellHTML() {
  const u = Auth.user;
  const logo = App.profil && App.profil.logo_url;
  return (
    '<div class="app-shell"><div class="drawer-scrim" data-action="drawer-close" hidden></div>' +
    '<aside class="sidebar" id="sidebar"><div class="sidebar-brand">' +
    '<button class="brand-button" data-action="go" data-to="/" aria-label="Buka halaman publik">' + brand(false, true, logo) + "</button>" +
    '<button class="drawer-close" data-action="drawer-close" aria-label="Tutup menu">' + icon("close") + "</button></div>" +
    '<nav class="side-nav" id="side-nav" aria-label="Menu dashboard"></nav>' +
    '<div class="sidebar-bottom">' +
    '<button class="public-mode-btn" data-action="go" data-to="/">' + icon("eye", 18) + "<div><strong>Buka Halaman Publik</strong><span>Lihat sebagai pengunjung</span></div>" + icon("arrow", 14) + "</button>" +
    '<button class="logout-btn" data-action="logout">' + icon("logout") + "<span>Keluar</span></button></div></aside>" +
    '<div class="app-main"><header class="topbar"><div class="topbar-left">' +
    '<button class="icon-btn mobile-only" data-action="drawer-open" aria-label="Buka sidebar">' + icon("menu") + "</button>" +
    '<div class="breadcrumb"><span>' + RT.name + "</span>" + icon("arrow", 13) + '<strong id="crumb"></strong></div></div>' +
    '<div class="topbar-actions"><div class="profile-chip"><div class="avatar">' + esc(Auth.initials()) + "</div><div><strong>" + esc(u.nama) +
    "</strong><span>" + esc(u.peran_label) + (Auth.isWarga() ? " &bull; " + RT.perumahan : " &bull; Pengurus " + RT.short) + "</span></div></div></div></header>" +
    '<main class="dashboard-content" id="view"></main></div></div>'
  );
}

function renderLayout(route, path) {
  const key = route.layout + ":" + (Auth.user ? Auth.user.id + Auth.user.peran : "tamu");
  if (App.layoutKey !== key) {
    App.layoutKey = key;
    App.root().innerHTML = route.layout === "publik"
      ? '<div class="public-page"><div id="header-slot">' + publicHeaderHTML() + '</div><main id="view" class="public-main"></main><div id="footer-slot">' + footerHTML() + "</div></div>"
      : appShellHTML();
  }
  if (route.layout === "app") {
    const nav = document.getElementById("side-nav");
    if (nav) nav.innerHTML = sidebarNavHTML(path);
    const crumb = document.getElementById("crumb");
    const page = Pages[route.page];
    if (crumb && page) crumb.textContent = typeof page.title === "function" ? page.title() : page.title;
  }
  document.body.classList.toggle("is-app", route.layout === "app");
  closeNavs();
}

function closeNavs() {
  const sb = document.getElementById("sidebar");
  if (sb) sb.classList.remove("drawer-open");
  const sc = document.querySelector(".drawer-scrim");
  if (sc) sc.hidden = true;
  const pn = document.querySelector(".public-nav");
  if (pn) pn.classList.remove("open");
}

let redirecting = false;
async function onRoute() {
  const path = parseHash();
  const route = ROUTES.find((r) => r.path === path);
  if (!route) { location.replace("#/"); return; }

  const g = guard(route);
  if (g.redirect) {
    if (!redirecting) {
      redirecting = true;
      location.replace("#" + g.redirect);
      setTimeout(() => { redirecting = false; }, 0);
      toast("Akses dibatasi", g.message, "error");
      if (g.openLogin) openLogin(g.openLogin, path);
    }
    return;
  }

  App.route = route;
  App.data = null;
  renderLayout(route, path);
  document.title = (Pages[route.page] && (typeof Pages[route.page].title === "function" ? Pages[route.page].title() : Pages[route.page].title) || "Beranda") + " • " + RT.name;
  window.scrollTo({ top: 0 });
  await App.reload();
}

async function loadProfil() {
  try {
    const res = await Api.get("/publik/profil");
    App.profil = res.data;
  } catch (e) { return; /* footer memakai cadangan */ }
  const hs = document.getElementById("header-slot");
  const fs = document.getElementById("footer-slot");
  if (hs) hs.innerHTML = publicHeaderHTML();
  if (fs) fs.innerHTML = footerHTML();
  const sb = document.querySelector(".sidebar-brand .brand");
  if (sb) sb.outerHTML = brand(false, true, App.profil.logo_url);
  if (App.route && App.route.page === "tentang") App.redraw();
}

//login
let loginRedirect = null;
function openLogin(tab = "warga", redirect = null) {
  loginRedirect = redirect;
  Modal.open(
    '<button class="modal-close" data-action="modal-close" aria-label="Tutup">' + icon("close") + "</button>" +
    brand() +
    '<div class="login-heading"><span id="login-kicker">Portal Warga</span><h2 id="login-title">Selamat datang kembali</h2>' +
    '<p>Masuk untuk mengakses informasi dan layanan lingkungan Anda.</p></div>' +
    '<form data-form="login" novalidate data-tab="' + tab + '">' +
    '<div class="role-tabs" role="tablist">' +
    '<button type="button" role="tab" class="' + (tab === "warga" ? "active" : "") + '" data-action="login-tab" data-tab="warga">Warga</button>' +
    '<button type="button" role="tab" class="' + (tab === "admin" ? "active" : "") + '" data-action="login-tab" data-tab="admin">Admin RT</button></div>' +
    '<div class="form-error" role="alert" hidden></div>' +
    '<div class="fld" data-field="login"><label class="field-label" for="lg_login">Email atau nomor telepon</label>' +
    '<input id="lg_login" name="login" autocomplete="username" placeholder="Masukkan email / nomor HP" /><small class="fld-error"></small></div>' +
    '<div class="fld" data-field="password"><label class="field-label" for="lg_pass">Kata sandi</label>' +
    '<div class="input-with-icon"><input id="lg_pass" name="password" type="password" autocomplete="current-password" placeholder="••••••••" />' +
    '<button type="button" class="eye-btn" data-action="login-toggle-pass" aria-label="Tampilkan kata sandi">' + icon("eye", 18) + "</button></div><small class=\"fld-error\"></small></div>" +
    '<div class="login-help"><label><input type="checkbox" name="remember" /> Ingat saya</label><button type="button" data-action="login-forgot">Lupa kata sandi?</button></div>' +
    '<button class="btn btn-coral btn-full" type="submit">Masuk ' + icon("arrow", 17) + "</button></form>" +
    '<p class="login-foot">' + icon("shield", 16) + " Akun dibuat oleh pengurus RT. Tab yang dipilih harus sesuai jenis akun Anda.</p>",
    "login-modal rt-login"
  );
  syncLoginTab(tab);
}
function syncLoginTab(tab) {
  const form = document.querySelector('form[data-form="login"]');
  if (!form) return;
  form.dataset.tab = tab;
  form.querySelectorAll(".role-tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  const kicker = document.getElementById("login-kicker");
  if (kicker) kicker.textContent = tab === "admin" ? "Portal Pengurus" : "Portal Warga";
}

Forms.login = async (form) => {
  const tab = form.dataset.tab;
  const values = { login: form.elements.login.value.trim(), password: form.elements.password.value };
  const errors = Auth.validateLogin(values);
  showErrors(form, errors);
  if (Object.keys(errors).length) return;

  const btn = form.querySelector('[type="submit"]');
  btn.disabled = true;
  try {
    const user = await Auth.login({ ...values, tab, remember: form.elements.remember.checked });
    Modal.close();
    toast("Berhasil masuk", "Selamat datang, " + user.nama + ".");
    const target = loginRedirect && ROUTES.some((r) => r.path === loginRedirect && routeAllowed(r)) ? loginRedirect : Auth.home();
    loginRedirect = null;
    App.layoutKey = null;
    if (parseHash() === target) onRoute(); else location.hash = "#" + target;
  } catch (e) {
    if (e.status === 422 && e.errors && Object.keys(e.errors).length) showErrors(form, e.errors);
    else showErrors(form, { _: e.message });
    form.elements.password.value = "";
    form.elements.password.focus();
  } finally {
    btn.disabled = false;
  }
};

async function doLogout() {
  await Auth.logout();
  App.layoutKey = null;
  toast("Anda telah keluar", "Sampai jumpa kembali.");
  if (parseHash() === "/") onRoute(); else location.hash = "#/";
}

Api.onUnauthorized = () => {
  if (!Auth.user) return;
  Auth.user = null;
  Api.clear();
  App.layoutKey = null;
  toast("Sesi berakhir", "Silakan masuk kembali.", "error");
  if (parseHash() === "/") onRoute(); else location.hash = "#/";
};

Actions.go = (el) => App.go(el.dataset.to || "/");
Actions["login-open"] = () => openLogin("warga");
Actions["login-tab"] = (el) => syncLoginTab(el.dataset.tab);
Actions["login-toggle-pass"] = (el) => {
  const input = document.getElementById("lg_pass");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  el.innerHTML = icon(show ? "eyeOff" : "eye", 18);
  el.setAttribute("aria-label", show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
};
Actions["login-forgot"] = () => toast("Lupa kata sandi?", "Hubungi pengurus RT untuk mengatur ulang kata sandi akun Anda.");
Actions.logout = () => doLogout();
Actions["modal-close"] = () => Modal.close();
Actions["confirm-yes"] = () => { const r = Modal.resolver; Modal.resolver = null; Modal.close(); if (r) r(true); };
Actions["toast-close"] = () => { const r = document.getElementById("toast-root"); if (r) r.innerHTML = ""; };
Actions["menu-toggle"] = () => document.querySelector(".public-nav").classList.toggle("open");
Actions["drawer-open"] = () => { document.getElementById("sidebar").classList.add("drawer-open"); document.querySelector(".drawer-scrim").hidden = false; };
Actions["drawer-close"] = () => closeNavs();
Actions["reload-view"] = () => App.reload();
Actions["open-maps"] = () => window.open((App.profil && App.profil.kontak && App.profil.kontak.maps_url) || RT.maps, "_blank", "noopener");
Actions["open-file"] = async (el) => { try { await Api.openFile(el.dataset.url); } catch (e) { toastError(e, "Berkas tidak dapat dibuka"); } };
Actions["preview-reposition"] = (el) => {
  const file = el.files && el.files[0];
  if (!file) return;
  const form = el.closest("form");
  const wrap = form && form.querySelector('[data-reposition][data-linked="' + el.name + '"]');
  if (!wrap) return;
  const url = URL.createObjectURL(file);
  let img = wrap.querySelector("img");
  if (!img) {
    wrap.classList.remove("is-empty");
    const placeholder = wrap.querySelector(".repositioner-empty-text");
    if (placeholder) placeholder.remove();
    img = document.createElement("img");
    img.draggable = false;
    wrap.prepend(img);
  }
  img.src = url;
  img.style.objectPosition = "50% 50%";
  const hidden = document.getElementById(wrap.dataset.input);
  if (hidden) hidden.value = "50% 50%";
};

/* Geser-untuk-atur-posisi foto (gaya reposisi sampul media sosial). */
document.addEventListener("pointerdown", (e) => {
  const wrap = e.target.closest("[data-reposition]");
  const img = wrap && wrap.querySelector("img");
  if (!wrap || !img || e.target !== img) return;
  e.preventDefault();
  const hidden = document.getElementById(wrap.dataset.input);
  if (!hidden) return;
  const rect = wrap.getBoundingClientRect();
  const m = /(-?\d+(?:\.\d+)?)% (-?\d+(?:\.\d+)?)%/.exec(hidden.value);
  const start = m ? [parseFloat(m[1]), parseFloat(m[2])] : [50, 50];
  const startX = e.clientX;
  const startY = e.clientY;
  const clamp = (n) => Math.max(0, Math.min(100, n));
  wrap.classList.add("dragging");
  function move(ev) {
    const dx = ev.clientX - startX;
    const dy = ev.clientY - startY;
    const px = clamp(Math.round(start[0] - (dx / rect.width) * 100));
    const py = clamp(Math.round(start[1] - (dy / rect.height) * 100));
    const val = px + "% " + py + "%";
    img.style.objectPosition = val;
    hidden.value = val;
  }
  function up() {
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerup", up);
    wrap.classList.remove("dragging");
  }
  document.addEventListener("pointermove", move);
  document.addEventListener("pointerup", up);
});

document.addEventListener("click", (e) => {
  if (e.target.hasAttribute && e.target.hasAttribute("data-modal-backdrop")) { Modal.close(); return; }
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const fn = Actions[el.dataset.action];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener("submit", (e) => {
  const form = e.target.closest("form[data-form]");
  if (!form) return;
  e.preventDefault();
  const fn = Forms[form.dataset.form];
  if (fn) fn(form, e);
});
document.addEventListener("change", (e) => {
  const el = e.target.closest("[data-change]");
  if (el && Actions[el.dataset.change]) Actions[el.dataset.change](el, e);
});
document.addEventListener("input", (e) => {
  const el = e.target.closest("[data-input]");
  if (el && Actions[el.dataset.input]) Actions[el.dataset.input](el, e);
});

// hero bbanner geser.
setInterval(() => { if (App.route && App.route.page === "home" && !Modal.isOpen() && typeof setHeroSlide === "function") setHeroSlide(App.heroSlide + 1); }, 5000);

window.addEventListener("hashchange", onRoute);
async function init() {
  await Auth.restore();
  loadProfil();
  await onRoute();
}
// Tunggu semua skrip modul halaman (dimuat setelah app.js) terdaftar ke Pages
// sebelum merender rute pertama kali, agar beranda tidak kosong saat dibuka langsung.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
