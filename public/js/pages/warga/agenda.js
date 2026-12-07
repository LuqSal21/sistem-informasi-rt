/* Kalender dan detail agenda warga */
"use strict";

{
  const todayStamp = () => new Date();

  const cal = { y: new Date().getFullYear(), m: new Date().getMonth(), day: null };
  const ymKey = () => cal.y + "-" + pad2(cal.m + 1);
  function agendaItemHTML(a) {
    const t = parseDate(a.starts_at);
    return '<button class="agenda-item" data-action="agenda-detail" data-id="' + a.id + '"><div class="date-chip"><strong>' + pad2(t.getDate()) + "</strong><span>" + MONTHS[t.getMonth()].slice(0, 3).toUpperCase() + "</span></div><div><h4>" + esc(a.title) +
      "</h4><p>" + fmtJam(a.starts_at) + (a.ends_at ? "–" + fmtJam(a.ends_at) : "") + (a.location ? " • " + esc(a.location) : "") + "</p></div></button>";
  }
  Pages["w-agenda"] = {
    title: "Agenda RT",
    load: async () => (await Api.get("/warga/agenda", { bulan: ymKey(), per_page: 100 })).data,
    view(events) {
      const now = todayStamp();
      const byDay = {};
      events.forEach((e) => { const d = parseDate(e.starts_at).getDate(); byDay[d] = (byDay[d] || 0) + 1; });
      const daysInMonth = new Date(cal.y, cal.m + 1, 0).getDate();
      const prevDays = new Date(cal.y, cal.m, 0).getDate();
      const first = (new Date(cal.y, cal.m, 1).getDay() + 6) % 7;
      const isCurrent = cal.m === now.getMonth() && cal.y === now.getFullYear();
      const cells = [];
      for (let i = 0; i < 42; i++) {
        const day = i - first + 1;
        if (day < 1) cells.push({ v: prevDays + day, cur: false });
        else if (day > daysInMonth) cells.push({ v: day - daysInMonth, cur: false });
        else cells.push({ v: day, cur: true });
      }
      const shown = cal.day ? events.filter((e) => parseDate(e.starts_at).getDate() === cal.day) : events;
      return (
        contentHeader("KALENDER LINGKUNGAN", "Agenda RT", "Jadwal rapat, pelayanan, dan kegiatan bersama warga " + RT.name + ".") +
        '<div class="calendar-layout"><section class="panel calendar-panel"><div class="calendar-head"><button data-action="cal-prev" aria-label="Bulan sebelumnya">&lsaquo;</button>' +
        "<div><h3>" + MONTHS[cal.m] + " " + cal.y + "</h3><p>" + (events.length ? events.length + " kegiatan terjadwal" : "Belum ada kegiatan terjadwal") + '</p></div><button data-action="cal-next" aria-label="Bulan berikutnya">&rsaquo;</button></div>' +
        '<div class="calendar-grid calendar-labels">' + ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => "<span>" + d + "</span>").join("") + "</div>" +
        '<div class="calendar-grid calendar-days">' + cells.map((c) => {
          const cls = (!c.cur ? "muted " : "") + (isCurrent && c.cur && c.v === now.getDate() ? "today-day " : "") + (c.cur && byDay[c.v] ? "has-event " : "") + (c.cur && cal.day === c.v ? "selected-day" : "");
          return '<button class="' + cls + '"' + (c.cur ? ' data-action="cal-day" data-day="' + c.v + '"' : " disabled") + "><span>" + c.v + "</span></button>";
        }).join("") + "</div></section>" +
        '<aside class="panel agenda-side">' + panelHead(cal.day ? "Agenda tanggal " + cal.day + " " + MONTHS[cal.m] : "Agenda " + MONTHS[cal.m], events.length ? shown.length + " kegiatan" : "Belum ada agenda",
          cal.day ? '<button class="text-link" data-action="cal-day" data-day="0">Semua</button>' : "") +
        '<div class="agenda-timeline">' + (shown.length ? shown.map(agendaItemHTML).join("") : emptyInline("calendar", "Belum ada agenda.", "Agenda akan tampil setelah pengurus menambahkan jadwal.")) + "</div></aside></div>"
      );
    },
  };
  Actions["cal-prev"] = () => { cal.m -= 1; if (cal.m < 0) { cal.m = 11; cal.y -= 1; } cal.day = null; App.reload(); };
  Actions["cal-next"] = () => { cal.m += 1; if (cal.m > 11) { cal.m = 0; cal.y += 1; } cal.day = null; App.reload(); };
  Actions["cal-day"] = (el) => { const d = +el.dataset.day; cal.day = d && cal.day !== d ? d : null; App.redraw(); };
  Actions["agenda-detail"] = (el) => {
    const a = App.data.find((x) => String(x.id) === el.dataset.id);
    if (!a) return;
    Modal.open(Modal.head("AGENDA RT", a.title) + '<dl class="detail-list"><div><dt>Waktu</dt><dd>' + fmtTglPanjang(a.starts_at) + ", " + fmtJam(a.starts_at) + (a.ends_at ? " – " + fmtJam(a.ends_at) : "") + "</dd></div>" +
      "<div><dt>Lokasi</dt><dd>" + esc(a.location || "—") + "</dd></div><div><dt>Keterangan</dt><dd>" + esc(a.description || "—") + "</dd></div></dl>" +
      '<div class="modal-actions"><button class="btn btn-white" data-action="modal-close">Tutup</button></div>', "detail-modal");
  };
}
