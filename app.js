// Pegboard wallpaper: to-do, clock + weather, Google Calendar (iCal), pomodoro, journal, the shelf cat.
// Everything is stored in this wallpaper's localStorage; nothing is sent anywhere except the weather/calendar fetches.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const keyDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const fmt = o => new Intl.DateTimeFormat('id-ID', o);
  const fLong = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
  const fShort = fmt({ day: 'numeric', month: 'short' });
  const fMonth = fmt({ month: 'long' });
  // h('li', {class: 'x'}, 'text', child) — text always goes in as text, never as HTML (calendar titles come from outside)
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) el.append(k);
    return el;
  }

  // ---------- storage ----------
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem('pb.' + k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem('pb.' + k, JSON.stringify(v)); } catch { /* storage full or blocked: keep running */ } };
  const DEFAULTS = { name: '', city: '', lat: null, lon: null, place: '', bridge: '', holidays: true, mode: 'auto', accent: '#c98f2e' };
  let settings = { ...DEFAULTS, ...load('settings', {}) };

  // ---------- theme ----------
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const dark = settings.mode === 'dark' || (settings.mode === 'auto' && darkQuery.matches);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.setProperty('--accent', settings.accent || DEFAULTS.accent);
    $('book-name').textContent = settings.name;
  }
  darkQuery.addEventListener('change', applyTheme);

  // ---------- clock + weather ----------
  const WEATHER = [[0, 'Cerah'], [3, 'Berawan'], [48, 'Berkabut'], [57, 'Gerimis'], [67, 'Hujan'], [77, 'Salju'], [82, 'Hujan'], [86, 'Salju'], [99, 'Badai']];
  let weather = '';
  function tickClock(now) {
    $('time').replaceChildren(pad(now.getHours()), h('span', { class: 'colon' }, ':'), pad(now.getMinutes()));
    $('today-line').textContent = [fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(now), weather].filter(Boolean).join(' · ');
  }
  async function getJson(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }
  async function loadWeather() {
    if (settings.lat == null) { weather = ''; return; }
    try {
      const j = await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${settings.lat}&longitude=${settings.lon}&current=temperature_2m,weather_code&timezone=auto`);
      const code = j.current.weather_code;
      weather = `${WEATHER.find(([max]) => code <= max)?.[1] ?? ''} ${Math.round(j.current.temperature_2m)}°`;
    } catch { /* offline: keep the last reading */ }
    tickClock(new Date());
  }
  async function geocode(city) {
    const j = await getJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=id`);
    const g = j.results?.[0];
    return g && { lat: g.latitude, lon: g.longitude, place: [g.name, g.admin1].filter(Boolean).join(', ') };
  }

  // ---------- to-do ----------
  let todos = load('todos', []); // { id, text, due: 'YYYY-MM-DD'|null, done: ms|0 }
  let newDue = null;
  const saveTodos = () => { save('todos', todos); renderTodos(); };
  function dueInfo(due, today) {
    const n = Math.round((keyDate(due) - keyDate(today)) / 864e5);
    return { text: n < 0 ? `telat ${-n} hari` : n === 0 ? 'hari ini' : n === 1 ? 'besok' : n < 7 ? `${n} hari lagi` : fShort.format(keyDate(due)), cls: n < 0 ? 'late' : n <= 1 ? 'soon' : '' };
  }
  // the hidden date input opens the browser's own date picker next to whatever asked for it
  function pickDate(current, onPick) {
    const input = $('todo-due');
    input.value = current || '';
    input.onchange = () => { onPick(input.value || null); input.onchange = null; };
    try { input.showPicker(); } catch { input.focus(); }
  }
  function renderTodos() {
    const today = dayKey(new Date());
    const open = todos.filter(t => !t.done).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || a.id - b.id);
    const done = todos.filter(t => t.done && dayKey(new Date(t.done)) === today);
    const row = t => {
      const info = t.due && dueInfo(t.due, today);
      return h('li', null,
        h('button', { class: 'box', 'aria-label': t.done ? 'Tandai belum selesai' : 'Tandai selesai', onclick: () => { t.done = t.done ? 0 : Date.now(); saveTodos(); } }),
        h('span', { class: 'txt' }, t.text),
        !t.done && h('button', { class: `tag ${info ? info.cls : ''}`, title: 'Ubah deadline', onclick: () => pickDate(t.due, d => { t.due = d; saveTodos(); }) }, info ? info.text : ''),
        h('button', { class: 'del', 'aria-label': `Hapus ${t.text}`, onclick: () => { todos = todos.filter(x => x !== t); saveTodos(); } }, '×'));
    };
    $('todo-list').replaceChildren(...(open.length ? open.map(row) : [h('li', { class: 'empty' }, 'Belum ada tugas. Tulis di bawah.')]));
    $('todo-done').replaceChildren(...done.map(row));
    $('todo-done-wrap').hidden = !done.length;
    $('todo-left').textContent = open.length ? `${open.length} tersisa` : '';
    $('todo-due-label').textContent = newDue ? dueInfo(newDue, today).text : '';
  }
  $('todo-form').addEventListener('submit', e => {
    e.preventDefault();
    const text = $('todo-input').value.trim();
    if (!text) return;
    todos.push({ id: Date.now(), text, due: newDue, done: 0 });
    $('todo-input').value = '';
    newDue = null;
    saveTodos();
  });
  $('todo-due-btn').addEventListener('click', () => pickDate(newDue, d => { newDue = d; renderTodos(); $('todo-input').focus(); }));
  // keep a week of finished tasks for "undo", drop older ones
  todos = todos.filter(t => !t.done || Date.now() - t.done < 7 * 864e5);

  // ---------- calendar ----------
  // Events come from the buyer's own Google Apps Script (google-calendar.gs): Google blocks web pages from reading
  // calendar feeds directly, and the script already expands repeating events. Holidays ship in holidays.js.
  const BRIDGE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
  let month = new Date(); month.setDate(1);
  let selected = dayKey(new Date());
  let events = load('events', []).map(revive), calError = '', loadedRange = '';
  function revive(e) {
    // all-day events arrive as 'YYYY-MM-DD' (end exclusive), timed ones as epoch ms
    return { ...e, start: e.allDay ? keyDate(e.start) : new Date(e.start), end: e.allDay ? keyDate(e.end) : new Date(e.end) };
  }
  function gridStart() { return addDays(month, -((month.getDay() + 6) % 7)); }
  const holidaysOn = k => (settings.holidays && window.PB_HOLIDAYS?.[k]) || [];
  function renderCal() {
    const start = gridStart(), today = dayKey(new Date());
    $('cal-month').textContent = fMonth.format(month);
    $('cal-year').textContent = month.getFullYear();
    const cells = ['S', 'S', 'R', 'K', 'J', 'S', 'M'].map(d => h('span', { class: 'dow', 'aria-hidden': 'true' }, d));
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i), k = dayKey(d), hol = holidaysOn(k);
      const cls = [d.getMonth() !== month.getMonth() && 'off', k === today && 'today', k === selected && 'sel', hol.length && 'hol'].filter(Boolean).join(' ');
      cells.push(h('button', { class: cls, title: hol.join(', ') || null, 'aria-label': [fLong.format(d), ...hol].join(', '), 'aria-pressed': k === selected ? 'true' : 'false', onclick: () => { selected = k; renderCal(); } }, d.getDate()));
    }
    $('cal-grid').replaceChildren(...cells);
    renderAgenda();
    if (loadedRange !== dayKey(start)) loadCalendar();
  }
  function renderAgenda() {
    const now = new Date(), day = keyDate(selected), next = addDays(day, 1), isToday = selected === dayKey(now);
    $('agenda-h').textContent = `${isToday ? 'Hari ini · ' : ''}${fLong.format(day)}`;
    // today: hide what already ended
    const evs = events.filter(e => e.start < next && (e.end > day || +e.start === +day) && (!isToday || e.allDay || e.end > now));
    const rows = [
      ...holidaysOn(selected).map(n => h('li', { title: n }, h('span', { class: 't' }, 'Libur'), h('span', null, n))),
      ...evs.map(e => h('li', { class: !e.allDay && e.start <= now ? 'now' : null, title: `${e.allDay ? 'Seharian' : `${hm(e.start)}–${hm(e.end)}`} · ${e.title} (${e.calendar})` },
        h('span', { class: 't' }, e.allDay ? 'Sehari' : hm(e.start)),
        h('i', { class: 'dot', style: `background:${/^#[0-9a-f]{3,8}$/i.test(e.color) ? e.color : 'var(--muted)'}`, 'aria-hidden': 'true' }),
        h('span', null, e.title || '(tanpa judul)'))),
    ];
    const MAX = 5;
    if (rows.length > MAX) {
      const rest = rows.splice(MAX - 1);
      rows.push(h('li', { class: 'muted', title: rest.map(r => r.title).join('\n') }, `+${rest.length} lagi`));
    }
    if (!rows.length) {
      rows.push(!settings.bridge
        ? h('li', { class: 'muted' }, h('button', { class: 'link', onclick: openSettings }, 'Sambungkan Google Calendar'))
        : h('li', { class: 'muted' }, calError || (isToday ? 'Tidak ada jadwal lagi hari ini.' : 'Tidak ada jadwal.')));
    }
    $('agenda').replaceChildren(...rows);
  }
  async function loadCalendar() {
    const start = gridStart(), key = dayKey(start);
    loadedRange = key;
    if (!settings.bridge) { events = []; calError = ''; return renderAgenda(); }
    try {
      const r = await fetch(`${settings.bridge}?from=${+start}&to=${+addDays(start, 42)}`);
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      if (!Array.isArray(j.events)) throw new Error('bad reply');
      if (loadedRange !== key) return; // the month changed meanwhile; that load renders
      events = j.events.map(revive);
      save('events', j.events);
      calError = '';
    } catch {
      calError = 'Kalender tidak bisa dibuka. Cek link di Pengaturan atau internet.';
    }
    renderAgenda();
  }
  $('cal-prev').addEventListener('click', () => { month = new Date(month.getFullYear(), month.getMonth() - 1, 1); renderCal(); });
  $('cal-next').addEventListener('click', () => { month = new Date(month.getFullYear(), month.getMonth() + 1, 1); renderCal(); });

  // ---------- pomodoro ----------
  const LEN = { fokus: 25 * 60e3, istirahat: 5 * 60e3 };
  const pomo = load('pomo', { mode: 'fokus', left: LEN.fokus, endsAt: 0, day: '', count: 0 });
  let audio;
  function chime(freqs) {
    try {
      audio ??= new AudioContext();
      freqs.forEach(([f, t, len]) => {
        const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + t;
        o.frequency.setValueAtTime(f[0], at);
        if (f[1]) o.frequency.exponentialRampToValueAtTime(f[1], at + len);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.18, at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, at + len);
        o.connect(g).connect(audio.destination);
        o.start(at); o.stop(at + len + 0.05);
      });
    } catch { /* no audio device */ }
  }
  function tickPomo(now) {
    const today = dayKey(new Date(now));
    if (pomo.day !== today) Object.assign(pomo, { day: today, count: 0 });
    if (pomo.endsAt) {
      pomo.left = Math.max(0, pomo.endsAt - now);
      if (!pomo.left) {
        if (now - pomo.endsAt < 10e3) chime([[[880], 0, .5], [[660], .35, .7]]);
        if (pomo.mode === 'fokus') {
          // the break starts when focus ended, so a timer that ran out while the PC slept doesn't start a fresh one
          const end = pomo.endsAt + LEN.istirahat;
          Object.assign(pomo, end > now ? { mode: 'istirahat', left: end - now, endsAt: end, count: pomo.count + 1 } : { mode: 'fokus', left: LEN.fokus, endsAt: 0, count: pomo.count + 1 });
        } else Object.assign(pomo, { mode: 'fokus', left: LEN.fokus, endsAt: 0 });
        save('pomo', pomo);
      }
    }
    const s = Math.ceil(pomo.left / 1000);
    $('pomo-time').textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
    $('pomo-h').textContent = pomo.mode === 'fokus' ? 'Fokus' : 'Istirahat';
    $('pomo-count').textContent = pomo.count ? `${pomo.count} sesi hari ini` : '';
    document.querySelector('.pomo').classList.toggle('running', !!pomo.endsAt);
    $('pomo-start').setAttribute('aria-label', pomo.endsAt ? 'Jeda' : 'Mulai');
    $('pomo-icon').innerHTML = pomo.endsAt ? '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>' : '<path d="M8 5v14l11-7z"/>';
  }
  $('pomo-start').addEventListener('click', () => {
    if (pomo.endsAt) Object.assign(pomo, { left: Math.max(0, pomo.endsAt - Date.now()), endsAt: 0 });
    else pomo.endsAt = Date.now() + pomo.left;
    save('pomo', pomo); tickPomo(Date.now());
  });
  $('pomo-reset').addEventListener('click', () => { Object.assign(pomo, { mode: 'fokus', left: LEN.fokus, endsAt: 0 }); save('pomo', pomo); tickPomo(Date.now()); });

  // ---------- journal ----------
  const QUESTIONS = [
    'Apa satu hal kecil yang bikin kamu senyum hari ini?', 'Apa yang ingin kamu selesaikan sebelum tidur?',
    'Siapa yang ingin kamu ucapkan terima kasih hari ini?', 'Apa yang paling bikin capek hari ini, dan kenapa?',
    'Kalau hari ini diberi judul, judulnya apa?', 'Apa hal baru yang kamu pelajari hari ini?',
    'Apa yang bisa kamu lepaskan supaya besok lebih ringan?', 'Momen apa yang ingin kamu ingat dari hari ini?',
    'Apa satu hal yang kamu banggakan dari dirimu hari ini?', 'Apa yang membuatmu merasa tenang hari ini?',
  ];
  const journal = load('journal', {});
  let jDay = new Date();
  function renderJournal() {
    const k = dayKey(jDay), doy = Math.floor((jDay - new Date(jDay.getFullYear(), 0, 0)) / 864e5);
    $('j-date').textContent = fLong.format(jDay);
    $('j-question').textContent = QUESTIONS[doy % QUESTIONS.length];
    $('j-text').value = journal[k] || '';
    $('j-next').disabled = k >= dayKey(new Date());
  }
  $('j-text').addEventListener('input', () => { const k = dayKey(jDay), v = $('j-text').value; if (v) journal[k] = v; else delete journal[k]; save('journal', journal); });
  $('j-prev').addEventListener('click', () => { jDay = addDays(jDay, -1); renderJournal(); });
  $('j-next').addEventListener('click', () => { jDay = addDays(jDay, 1); renderJournal(); });
  $('book').addEventListener('click', () => { jDay = new Date(); renderJournal(); $('journal').showModal(); $('j-text').focus(); });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));

  // ---------- cat ----------
  let catTimer = 0;
  function pet() {
    const cat = $('cat'), bubble = $('bubble'), shelf = document.querySelector('.shelf').getBoundingClientRect(), r = cat.getBoundingClientRect();
    cat.classList.add('awake');
    bubble.textContent = 'meong~';
    bubble.hidden = false;
    bubble.style.left = `${r.left + r.width * 0.6}px`;
    bubble.style.top = `${Math.min(r.top, shelf.top) - bubble.offsetHeight - 8}px`;
    chime([[[720, 520], 0, .22], [[560, 760], .2, .3]]);
    clearTimeout(catTimer);
    catTimer = setTimeout(() => { cat.classList.remove('awake'); bubble.hidden = true; }, 1800);
  }
  $('cat').addEventListener('click', pet);
  $('cat').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pet(); } });

  // ---------- dock + settings ----------
  $('hide-btn').addEventListener('click', () => {
    const off = $('board').classList.toggle('widgets-off');
    $('hide-btn').setAttribute('aria-label', off ? 'Tampilkan widget' : 'Sembunyikan widget');
    $('hide-btn').title = off ? 'Tampilkan widget' : 'Sembunyikan widget';
  });
  // Inside Pixel Desktop on GNOME the extension places the board; the page only picks which monitor.
  const host = window.webkit?.messageHandlers?.pd;
  $('s-host').hidden = !host;
  const form = $('settings-form'), f = form.elements; // form.name is the form's own name, so read fields via elements
  function openSettings() {
    f.name.value = settings.name; f.city.value = settings.city;
    f.bridge.value = settings.bridge; f.holidays.checked = settings.holidays;
    f.mode.value = settings.mode; f.accent.value = settings.accent;
    f.monitor.value = window.pdMonitor ?? 'auto';
    $('s-error').textContent = '';
    $('settings').showModal();
  }
  $('settings-btn').addEventListener('click', openSettings);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bridge = f.bridge.value.trim();
    if (bridge && !BRIDGE.test(bridge)) { $('s-error').textContent = 'Link harus URL aplikasi web Apps Script yang berakhiran /exec.'; return; }
    const next = { ...settings, name: f.name.value.trim(), city: f.city.value.trim(), bridge, holidays: f.holidays.checked, mode: f.mode.value, accent: f.accent.value };
    if (next.city && next.city !== settings.city) {
      $('s-save').disabled = true;
      try {
        const g = await geocode(next.city);
        if (!g) { $('s-error').textContent = 'Kota tidak ditemukan. Coba nama lain.'; return; }
        Object.assign(next, g);
      } catch { $('s-error').textContent = 'Tidak bisa mencari kota. Cek internet lalu coba lagi.'; return; } finally { $('s-save').disabled = false; }
    }
    if (!next.city) Object.assign(next, { lat: null, lon: null, place: '' });
    if (host && f.monitor.value !== window.pdMonitor) host.postMessage({ monitor: window.pdMonitor = f.monitor.value });
    applySettings(next);
    $('settings').close();
  });
  function applySettings(next) {
    const bridgeChanged = next.bridge !== settings.bridge;
    settings = next;
    save('settings', settings);
    if (bridgeChanged) loadedRange = ''; // renderCal reloads
    applyTheme(); renderCal(); loadWeather();
  }

  // Lively Wallpaper → Customize panel (LivelyProperties.json) calls this for every field.
  window.livelyPropertyListener = async (name, val) => {
    const next = { ...settings };
    if (name === 'name') next.name = String(val).trim();
    else if (name === 'bridge') { const v = String(val).trim(); if (v && !BRIDGE.test(v)) return; next.bridge = v; }
    else if (name === 'holidays') next.holidays = !!val;
    else if (name === 'mode') next.mode = ['auto', 'light', 'dark'][val] ?? 'auto';
    else if (name === 'accent') next.accent = val;
    else if (name === 'city') {
      next.city = String(val).trim();
      const g = next.city ? await geocode(next.city).catch(() => null) : null;
      Object.assign(next, g ?? { lat: null, lon: null, place: '' });
    } else return;
    applySettings(next);
  };

  // ---------- ticking ----------
  let lastMinute = -1, lastDay = dayKey(new Date());
  function tick() {
    const now = new Date();
    if (pomo.endsAt || dayKey(now) !== lastDay) tickPomo(+now); // an idle timer needs no repaint every second
    if (now.getMinutes() === lastMinute) return;
    lastMinute = now.getMinutes();
    tickClock(now);
    if (dayKey(now) !== lastDay) {
      if (selected === lastDay) selected = dayKey(now);
      lastDay = dayKey(now);
      month = new Date(now.getFullYear(), now.getMonth(), 1);
      renderTodos(); renderCal();
    } else renderAgenda();
  }

  applyTheme();
  renderTodos();
  renderCal();
  tickPomo(Date.now());
  tick();
  loadWeather();
  setInterval(tick, 1000);
  setInterval(loadWeather, 30 * 60e3);
  setInterval(loadCalendar, 10 * 60e3);
})();
