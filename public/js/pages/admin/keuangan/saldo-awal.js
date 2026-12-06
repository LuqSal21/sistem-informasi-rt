/* Kelola saldo awal */
"use strict";

{
  const saldoFields = [
    { name: "jumlah", label: "Saldo awal (Rp)", type: "number", required: true, min: 0, maxValue: 999999999999, help: "Saldo kas pada tanggal mulai pencatatan, sesuai kesepakatan dengan bendahara." },
    { name: "tanggal", label: "Tanggal saldo awal", type: "date", required: true, maxValue: hariIni(), help: "Hanya transaksi pada atau setelah tanggal ini yang dihitung ke saldo." },
  ];
  Pages["a-saldo"] = {
    title: "Saldo Awal",
    load: async () => ({ ...(await Api.get("/admin/keuangan/saldo-awal")) }),
    view(res) {
      const s = res.data;
      return contentHeader("KEUANGAN RT", "Saldo Awal", "Saldo awal menjadi dasar perhitungan saldo kas: saldo awal + total pemasukan − total pengeluaran.") +
        '<div class="two-col-form"><section class="panel pad">' + panelHead("Saldo awal saat ini", s ? "Telah ditetapkan" : "Belum ditetapkan") +
        (s ? '<p class="big-number">' + rupiah(s.jumlah) + "</p><p class=\"muted-note\">Berlaku sejak " + fmtTglPanjang(s.tanggal) + "</p>" : emptyInline("wallet", "Saldo awal belum ditetapkan.", "Saldo kas tidak ditampilkan sebelum saldo awal disepakati dan diisi.")) + "</section>" +
        '<section class="panel pad"><form data-form="saldo-form" novalidate><div class="form-error" role="alert" hidden></div>' + formHTML(saldoFields, s ? { jumlah: s.jumlah, tanggal: s.tanggal } : {}) +
        '<div class="complaint-privacy">' + icon("shield", 17) + " Perubahan saldo awal tercatat pada jejak audit.</div><button class=\"btn btn-coral\" type=\"submit\" style=\"margin-top:16px\">Simpan saldo awal</button></form></section></div>";
    },
  };
  Forms["saldo-form"] = async (form) => {
    const ok = await submitForm(form, saldoFields, (v) => Api.put("/admin/keuangan/saldo-awal", { jumlah: Number(v.jumlah), tanggal: v.tanggal }));
    if (ok) { toast("Saldo awal disimpan", "Ringkasan keuangan dihitung ulang."); App.reload(true); }
  };
}
