"use strict";

class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors || {};
  }
}

const Api = {
  KEY: "rt_token",
  onUnauthorized: null,

  token() {
    return sessionStorage.getItem(this.KEY) || localStorage.getItem(this.KEY);
  },
  setToken(token, remember) {
    this.clear();
    (remember ? localStorage : sessionStorage).setItem(this.KEY, token);
  },
  clear() {
    sessionStorage.removeItem(this.KEY);
    localStorage.removeItem(this.KEY);
  },

  url(path, query) {
    const qs = new URLSearchParams();
    Object.entries(query || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.append(k, v);
    });
    const str = qs.toString();
    return window.RT_CONFIG.apiBase + path + (str ? "?" + str : "");
  },

  async request(method, path, { query, body, blob } = {}) {
    const headers = { Accept: "application/json" };
    const token = this.token();
    if (token) headers.Authorization = "Bearer " + token;

    let payload;
    let verb = method;
    if (body instanceof FormData) {
      payload = body;
      if (method !== "POST") {
        body.append("_method", method);
        verb = "POST";
      }
    } else if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      payload = JSON.stringify(body);
    }

    let res;
    try {
      res = await fetch(this.url(path, query), { method: verb, headers, body: payload });
    } catch (e) {
      throw new ApiError(0, "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.");
    }

    if (blob && res.ok) return res.blob();

    let data = null;
    try { data = await res.json(); } catch (e) { /* respons tanpa isi*/ }

    if (!res.ok) {
      if (res.status === 401 && token && this.onUnauthorized) this.onUnauthorized();
      const fallback = {
        403: "Anda tidak memiliki izin untuk tindakan ini.",
        404: "Data tidak ditemukan.",
        419: "Sesi tidak valid. Muat ulang halaman.",
        429: "Terlalu banyak percobaan. Coba lagi sebentar lagi.",
        500: "Terjadi kesalahan pada server. Coba lagi nanti.",
      }[res.status] || "Permintaan gagal diproses.";
      throw new ApiError(res.status, res.status === 429 ? fallback : (data && data.message) || fallback, data && data.errors);
    }
    return data;
  },

  get: (path, query) => Api.request("GET", path, { query }),
  post: (path, body) => Api.request("POST", path, { body }),
  put: (path, body) => Api.request("PUT", path, { body }),
  patch: (path, body) => Api.request("PATCH", path, { body }),
  del: (path) => Api.request("DELETE", path),

  /* Buka berkas privat (bukti) lewat fetch agar header Authorization jadi ikut kekirim.*/
  async openFile(fullUrl) {
    const base = new URL(window.RT_CONFIG.apiBase, location.href).pathname.replace(/\/$/, "");
    const pathname = new URL(fullUrl, location.href).pathname;
    const path = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
    const blob = await this.request("GET", path, { blob: true });
    const objectUrl = URL.createObjectURL(blob);
    window.open(objectUrl, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  },
};
