/* =========================================================================
   Sesi pengguna, validasi login, dan pemisahan akses warga / pengurus.
   ========================================================================= */
"use strict";

const Auth = {
  user: null,
  modul: { data_warga: false, properti: false },

  isLoggedIn() { return !!this.user; },
  isWarga() { return !!this.user && this.user.peran === "warga"; },
  isAdmin() { return !!this.user && this.user.peran !== "warga"; },
  can(...izin) { return this.isAdmin() && izin.some((i) => this.user.izin.includes(i)); },
  home() { return this.isAdmin() ? "/admin" : this.isWarga() ? "/warga" : "/"; },
  initials() {
    if (!this.user) return "?";
    const parts = this.user.nama.trim().split(/\s+/);
    return ((parts[0] || "")[0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  },

  /* Pulihkan sesi dari token tersimpan; token kedaluwarsa dibuang. */
  async restore() {
    if (!Api.token()) return;
    try {
      const res = await Api.get("/auth/me");
      this.user = res.data;
      this.modul = res.modul || this.modul;
    } catch (e) {
      if (e.status === 401 || e.status === 403) Api.clear();
    }
  },

  /* Validasi sisi klien sebelum permintaan dikirim. */
  validateLogin({ login, password }) {
    const errors = {};
    if (!login) errors.login = "Kode kavling, email, atau nomor HP wajib diisi.";
    else if (login.includes("@")) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(login)) errors.login = "Format email tidak valid.";
    } else if (!/^[0-9+]{8,16}$/.test(login) && !/^(?:SPR\s*)?[A-Za-z][\s-]*\d+[A-Za-z]?$/.test(login)) {
      errors.login = "Masukkan kode kavling atau nomor HP yang valid.";
    }
    if (!password) errors.password = "Kata sandi wajib diisi.";
    else if (password.length < 8) errors.password = "Kata sandi minimal 8 karakter.";
    return errors;
  },

  /* tab: "warga" | "admin". Server memeriksa kecocokan tipe akun sebelum token diterbitkan. */
  async login({ login, password, tab, remember }) {
    const res = await Api.post("/auth/login", {
      login,
      password,
      tipe: tab === "admin" ? "pengurus" : "warga",
      device_name: "web",
    });

    /* Pengaman tambahan bila server lama belum memvalidasi tipe. */
    const pengurus = res.pengguna.peran !== "warga";
    if ((tab === "admin") !== pengurus) {
      Api.setToken(res.token, false);
      try { await Api.post("/auth/logout"); } catch (e) { /* abaikan */ }
      Api.clear();
      throw new ApiError(403, pengurus
        ? "Akun ini terdaftar sebagai pengurus. Masuk melalui tab Admin RT."
        : "Akun ini terdaftar sebagai warga. Masuk melalui tab Warga.");
    }

    Api.setToken(res.token, remember);
    this.user = res.pengguna;
    this.modul = res.modul || this.modul;
    return this.user;
  },

  async logout() {
    try { if (Api.token()) await Api.post("/auth/logout"); } catch (e) { /* token sudah tidak berlaku */ }
    Api.clear();
    this.user = null;
  },
};
