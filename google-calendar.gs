/**
 * Pegboard × Google Calendar
 *
 * 1. Buka script.google.com → Proyek baru. Hapus isinya, tempel semua kode ini, lalu Simpan.
 * 2. Terapkan → Deployment baru → pilih jenis "Aplikasi web".
 *    Jalankan sebagai: Saya. Yang memiliki akses: Siapa saja. Klik Terapkan.
 * 3. Izinkan akses ke Kalender, salin "URL aplikasi web" (berakhiran /exec), lalu tempel di Pengaturan wallpaper.
 *
 * Link /exec itu seperti kunci rumah: siapa pun yang memegangnya bisa melihat jadwalmu. Jangan dibagikan.
 * Skrip ini hanya membaca kalender, tidak mengubah apa pun.
 */
function doGet(e) {
  const p = (e && e.parameter) || {};
  const from = new Date(Number(p.from) || Date.now());
  let to = new Date(Number(p.to) || from.getTime() + 42 * 864e5);
  if (to - from > 100 * 864e5) to = new Date(from.getTime() + 100 * 864e5); // keep one request small

  const events = [];
  for (const cal of CalendarApp.getAllCalendars()) {
    // holidays already ship with the wallpaper
    if (cal.isHidden() || /#holiday@/.test(cal.getId())) continue;
    const tz = cal.getTimeZone();
    for (const ev of cal.getEvents(from, to)) {
      const allDay = ev.isAllDayEvent();
      events.push({
        title: ev.getTitle(),
        calendar: cal.getName(),
        color: cal.getColor(),
        allDay,
        // all-day events as plain dates, so the script's own time zone can't shift them by a day
        start: allDay ? Utilities.formatDate(ev.getAllDayStartDate(), tz, 'yyyy-MM-dd') : ev.getStartTime().getTime(),
        end: allDay ? Utilities.formatDate(ev.getAllDayEndDate(), tz, 'yyyy-MM-dd') : ev.getEndTime().getTime(),
      });
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ events })).setMimeType(ContentService.MimeType.JSON);
}
