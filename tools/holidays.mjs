// Prints holidays.js: Indonesian national holidays + cuti bersama from Google's public calendar, this year to +2.
// Run before each release: node themes/pegboard/tools/holidays.mjs > themes/pegboard/holidays.js
import { parseIcs } from './ics.js';

const URL = 'https://calendar.google.com/calendar/ical/id.indonesian%23holiday%40group.v.calendar.google.com/public/basic.ics';
const res = await fetch(URL);
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const y = new Date().getFullYear();
const map = Object.fromEntries(Object.entries(parseIcs(await res.text())).filter(([k]) => k >= `${y}-01-01` && k < `${y + 3}-01-01`).sort());
console.log(`// Libur nasional dan cuti bersama Indonesia, dari kalender publik Google (diambil ${new Date().toISOString().slice(0, 10)}).
// Disimpan di sini karena Google tidak mengizinkan wallpaper membacanya langsung. Perbarui tiap rilis:
// node themes/pegboard/tools/holidays.mjs > themes/pegboard/holidays.js
window.PB_HOLIDAYS = {
${Object.entries(map).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}
};`);
