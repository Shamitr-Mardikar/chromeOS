const $ = s => document.querySelector(s);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const testHour = new URLSearchParams(location.search).get('hour');

const SKY = [
  [0,    '#1a1a1b', '#212122', '#303032', '#2d2d2f', '#0e0e0f'],
  [4.5,  '#1c1c1d', '#262627', '#3b3b3d', '#343436', '#0f0f10'],
  [6.5,  '#242425', '#39393b', '#69696b', '#4d4d50', '#131314'],
  [9,    '#2c2c2e', '#474749', '#7c7c7f', '#5b5b5e', '#171718'],
  [15.5, '#2c2c2e', '#474749', '#7c7c7f', '#5b5b5e', '#171718'],
  [18,   '#252526', '#3b3b3d', '#6c6c6f', '#4e4e51', '#131314'],
  [19.5, '#1f1f20', '#2b2b2d', '#474749', '#3a3a3c', '#101011'],
  [21.5, '#1a1a1b', '#212122', '#303032', '#2d2d2f', '#0e0e0f'],
  [24,   '#1a1a1b', '#212122', '#303032', '#2d2d2f', '#0e0e0f']
];
const mix = (a, b, t) => 'rgb(' + [1, 3, 5].map(i => {
  const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16);
  return Math.round(x + (y - x) * t);
}) + ')';
const hex = c => '#' + c.match(/\d+/g).map(n => (+n).toString(16).padStart(2, '0')).join('');

const RIDGES = 6, paths = [];
for (let n = 0; n < RIDGES; n++) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const base = 520 + n * 66, tall = 120 - n * 13;
  let d = 'M0 900';
  for (let x = 0; x <= 1600; x += 8) {
    const u = x / 1600 * 6.283;
    const peaks = 1 - Math.abs(Math.sin(u * (0.8 + n * .23) + n * 2.1));
    const rough = Math.sin(u * 5.3 + n * 4) * .16 + Math.sin(u * 12.7 + n) * .07 + Math.sin(u * 31 + n * 3) * .025;
    d += `L${x} ${(base - tall * (peaks + rough)).toFixed(1)}`;
  }
  p.setAttribute('d', d + 'L1600 900Z');
  $('#ridges').append(p);
  paths.push(p);
}
for (let i = 0; i < 130; i++) {
  const s = document.createElement('i'), r = Math.random() ** 3 * 2 + 1;
  s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 62}%;width:${r}px;height:${r}px;animation-delay:-${Math.random() * 10}s`;
  $('#stars').append(s);
}
function paintSky(hour) {
  const i = SKY.findIndex((k, n) => hour >= k[0] && hour < SKY[n + 1][0]);
  const a = SKY[i], b = SKY[i + 1], t = (hour - a[0]) / (b[0] - a[0]);
  const [top, mid, hor, far, near] = [1, 2, 3, 4, 5].map(n => mix(a[n], b[n], t));
  const day = hour >= 6 && hour < 19;
  const along = day ? (hour - 6) / 13 : ((hour - 19 + 24) % 24) / 11;
  const night = hour < 5 || hour > 21 ? 1 : hour < 7 ? (7 - hour) / 2 : hour > 18.5 ? (hour - 18.5) / 2.5 : 0;
  const s = $('#scene').style;
  s.setProperty('--top', top); s.setProperty('--mid', mid); s.setProperty('--hor', hor);
  s.setProperty('--night', night);
  s.setProperty('--orb', day ? '#dededf' : '#cfcfd1');
  s.setProperty('--glow', day ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.06)');
  $('#orb').style.left = 50 + along * 17 + '%';
  $('#orb').style.top = 62 - Math.sin(along * Math.PI) * 46 + '%';
  paths.forEach((p, n) => p.setAttribute('fill', mix(hex(far), hex(near), n / (RIDGES - 1))));
}

let want = 0, now = 0, moving = false;
function drift() {
  now += (want - now) * .07;
  paths.forEach((p, n) => p.style.transform = `translateX(${now * (n + 1) * 6}px)`);
  $('#stars').style.transform = `translateX(${now * 3}px)`;
  moving = Math.abs(want - now) > .002;
  if (moving) requestAnimationFrame(drift);
}
if (!calm) addEventListener('pointermove', e => {
  want = .5 - e.clientX / innerWidth;
  if (!moving) { moving = true; requestAnimationFrame(drift); }
});

function tick() {
  const d = new Date();
  $('#date').textContent = d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
  $('#clock').textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  paintSky(testHour === null ? d.getHours() + d.getMinutes() / 60 : Math.min(23.99, Math.max(0, +testHour || 0)));
  setTimeout(tick, 60000 - Date.now() % 60000 + 20);
}

function address(text) {
  if (/\s/.test(text)) return null;
  if (/^https?:\/\//i.test(text)) return URL.canParse(text) ? text : null;
  const local = /^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?([/?#]|$)/i.test(text);
  const site = /^([a-z\d-]+\.)+[a-z]{2,}(:\d+)?([/?#]|$)/i.test(text);
  return local ? 'http://' + text : site ? 'https://' + text : null;
}
function visit(text, link) {
  const url = link || address(text);
  if (url) location.href = url;
  else if (globalThis.chrome?.search) chrome.search.query({ text, disposition: 'CURRENT_TAB' });
  else location.href = 'https://www.google.com/search?q=' + encodeURIComponent(text);
}

const box = $('#query'), menu = $('#suggest');
const apps = [...document.querySelectorAll('#apps a')].map(a => ({ text: a.textContent.trim(), url: a.href }));
let found = [], picked = -1, typed = '', wait, asking;
function closeMenu() {
  clearTimeout(wait); asking?.abort();
  found = []; picked = -1;
  menu.hidden = true; menu.replaceChildren();
  box.setAttribute('aria-expanded', 'false'); box.removeAttribute('aria-activedescendant');
}
function pick(n) {
  picked = n;
  [...menu.children].forEach((li, i) => li.setAttribute('aria-selected', i === n));
  if (n < 0) box.removeAttribute('aria-activedescendant');
  else box.setAttribute('aria-activedescendant', 'suggest' + n);
  box.value = n < 0 ? typed : found[n].text;
}
function showMenu(list) {
  found = list; picked = -1;
  box.removeAttribute('aria-activedescendant');
  menu.replaceChildren(...list.map((item, i) => {
    const li = document.createElement('li'), name = document.createElement('span');
    const same = item.text.toLowerCase().startsWith(typed.toLowerCase()) ? typed.length : 0;
    const rest = document.createElement('b');
    rest.textContent = item.text.slice(same);
    name.append(item.text.slice(0, same), rest);
    li.id = 'suggest' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false');
    li.append(name);
    if (item.url) {
      const tag = document.createElement('small');
      tag.textContent = 'Open'; li.append(tag);
    }
    li.addEventListener('click', () => { closeMenu(); box.value = item.text; visit(item.text, item.url); });
    return li;
  }));
  menu.hidden = !list.length;
  box.setAttribute('aria-expanded', String(!!list.length));
}
async function suggest() {
  const text = typed, start = text.toLowerCase();
  const pinned = apps.filter(a => a.text.toLowerCase().startsWith(start)).slice(0, 2);
  asking = new AbortController();
  let words = [];
  try {
    const r = await fetch('https://suggestqueries.google.com/complete/search?client=chrome&ie=utf-8&oe=utf-8&q=' + encodeURIComponent(text),
      { credentials: 'omit', signal: asking.signal });
    if (r.ok) words = (await r.json())[1];
  } catch (e) {
    if (e.name === 'AbortError') return;
  }
  if (text !== typed || document.activeElement !== box) return;
  const names = [start, ...pinned.map(a => a.text.toLowerCase())];
  const queries = words.filter(w => !names.includes(w.toLowerCase())).map(w => ({ text: w }));
  showMenu([...pinned, ...queries].slice(0, 6));
}
box.addEventListener('input', () => {
  typed = box.value.trim();
  clearTimeout(wait); asking?.abort();
  if (!typed) return closeMenu();
  wait = setTimeout(suggest, 120);
});
box.addEventListener('keydown', e => {
  if (e.isComposing || !found.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const slots = found.length + 1;
    pick((picked + 1 + (e.key === 'ArrowDown' ? 1 : slots - 1)) % slots - 1);
  } else if (e.key === 'Escape') {
    e.preventDefault(); box.value = typed; closeMenu();
  }
});
box.addEventListener('blur', closeMenu);
menu.addEventListener('mousedown', e => e.preventDefault());
$('#search').addEventListener('submit', e => {
  e.preventDefault();
  const text = box.value.trim(), link = found[picked]?.url;
  closeMenu();
  if (text) visit(text, link);
});

$('#note').value = load('note', null) ?? load('tasks', []).filter(t => !t.done).map(t => '- ' + t.text).join('\n');
$('#note').addEventListener('input', e => save('note', e.target.value));

const LENGTH = { work: 25 * 60000, break: 5 * 60000 };
const fresh = phase => ({ phase, end: null, left: LENGTH[phase], note: '' });
let timer = load('timer', fresh('work')), beat, sound;
const setTimer = t => { timer = t; save('timer', t); showTimer(); };
function chime() {
  if (sound?.state !== 'running') return;
  [660, 880].forEach((hz, i) => {
    const o = sound.createOscillator(), g = sound.createGain(), at = sound.currentTime + i * .25;
    o.frequency.value = hz;
    g.gain.setValueAtTime(.2, at); g.gain.exponentialRampToValueAtTime(.001, at + .7);
    o.connect(g).connect(sound.destination); o.start(at); o.stop(at + .7);
  });
}
function showTimer() {
  clearTimeout(beat);
  if (timer.end && timer.end <= Date.now()) {
    const worked = timer.phase === 'work';
    chime();
    return setTimer({ ...fresh(worked ? 'break' : 'work'), note: worked ? 'Focus done. Time for a break.' : 'Break over. Ready to focus?' });
  }
  const left = timer.end ? timer.end - Date.now() : timer.left, total = LENGTH[timer.phase], secs = Math.ceil(left / 1000);
  const text = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
  const ends = timer.end && new Date(timer.end).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const h = new Date().getHours(), paused = !timer.end && left < total;
  $('#left').textContent = text;
  $('#track b').style.width = (1 - left / total) * 100 + '%';
  $('#timernote').textContent = ends ? 'Ends at ' + ends : paused ? 'Paused' : timer.note;
  $('#go').textContent = ends ? 'Pause' : paused ? 'Resume' : 'Start';
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.phase === timer.phase));
  $('#status').textContent = ends ? `${timer.phase === 'work' ? 'Focusing' : 'On a break'} until ${ends}.`
    : h >= 5 && h < 12 ? 'Good morning.' : h >= 12 && h < 18 ? 'Good afternoon.' : 'Good evening.';
  document.title = ends ? text + ' · chromeOS' : 'ChromeOS';
  beat = setTimeout(showTimer, timer.end ? left % 1000 || 1000 : 60000);
}
$('#go').addEventListener('click', () => {
  sound ??= new AudioContext(); sound.resume();
  setTimer(timer.end ? { ...timer, end: null, left: Math.max(1000, timer.end - Date.now()) } : { ...timer, end: Date.now() + timer.left, note: '' });
});
$('#again').addEventListener('click', () => setTimer(fresh(timer.phase)));
$('#phases').addEventListener('click', e => { if (e.target.dataset.phase && e.target.dataset.phase !== timer.phase) setTimer(fresh(e.target.dataset.phase)); });
addEventListener('storage', e => {
  if (e.key === 'note') $('#note').value = load('note', '');
  if (e.key === 'timer') {
    const was = timer;
    timer = load('timer', fresh('work'));
    if (was.end && was.end <= Date.now() + 500 && timer.note) chime();
    showTimer();
  }
});

const USAGE_EVERY = 5 * 60000;
function showUsage(data, note = 'Usage unavailable') {
  let any = false;
  [['#u5', data?.five_hour], ['#u7', data?.seven_day]].forEach(([id, w]) => {
    const el = $(id), ok = Number.isFinite(w?.utilization);
    el.hidden = !ok;
    if (!ok) return;
    any = true;
    const reset = w.resets_at ? new Date(w.resets_at) : null;
    const pct = reset && reset < Date.now() ? 0 : Math.round(w.utilization);
    el.querySelector('em').textContent = pct + '%';
    el.querySelector('b').style.width = Math.min(100, pct) + '%';
    el.classList.toggle('high', pct >= 80);
    el.title = reset && reset > Date.now()
      ? 'Resets ' + reset.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }) : '';
  });
  $('#usagenote').hidden = any;
  $('#usagenote').textContent = note;
  const words = [...document.querySelectorAll('.meter:not([hidden])')].map(m => m.textContent.replace(/\s+/g, ' ').trim());
  $('#usage').setAttribute('aria-label', 'Claude usage: ' + (words.join(', ') || note));
}
async function claude(path) {
  const r = await fetch('https://claude.ai/api/' + path, { credentials: 'include', signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw Object.assign(new Error('Claude usage: HTTP ' + r.status), { status: r.status });
  return r.json();
}
async function checkUsage() {
  const last = load('usage', null);
  if (last) showUsage(last.data);
  if (last && Date.now() - last.at < 60000) return;
  try {
    const orgs = (await claude('organizations')).filter(o => o.capabilities?.includes('chat'));
    let data = null;
    for (const o of orgs) {
      data = await claude(`organizations/${o.uuid}/usage`);
      if (data?.five_hour || data?.seven_day) break;
    }
    save('usage', { at: Date.now(), data: { five_hour: data?.five_hour, seven_day: data?.seven_day } });
    showUsage(data);
  } catch (e) {
    console.warn(e);
    localStorage.removeItem('usage');
    showUsage(null, e.status === 401 || e.status === 403 ? 'Sign in to see usage' : undefined);
  }
}
setInterval(() => { if (!document.hidden) checkUsage(); }, USAGE_EVERY);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUsage(); });

const spots = load('spots', {});
const place = (w, [x, y] = [0, 0]) => { w.style.setProperty('--x', x + 'px'); w.style.setProperty('--y', y + 'px'); };
const widgets = [...document.querySelectorAll('.widget')];
function clampAll() {
  widgets.forEach(w => {
    place(w, spots[w.id]);
    if (!spots[w.id]) return;
    const [x, y] = spots[w.id];
    place(w, [Math.min(innerWidth - w.offsetWidth - 8 - w.offsetLeft, Math.max(8 - w.offsetLeft, x)),
              Math.min(innerHeight - 60 - w.offsetTop, Math.max(38 - w.offsetTop, y))]);
  });
}
widgets.forEach(w => {
  const bar = w.querySelector('.bar');
  bar.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('button') || innerWidth <= 980) return;
    const [ox, oy] = [parseFloat(w.style.getPropertyValue('--x')) || 0, parseFloat(w.style.getPropertyValue('--y')) || 0];
    bar.setPointerCapture(e.pointerId);
    document.body.classList.add('dragging');
    widgets.forEach(o => o.style.zIndex = o === w ? 1 : 0);
    const move = m => { spots[w.id] = [ox + m.clientX - e.clientX, oy + m.clientY - e.clientY]; clampAll(); };
    const stop = () => {
      bar.removeEventListener('pointermove', move);
      document.body.classList.remove('dragging'); save('spots', spots);
    };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('lostpointercapture', stop, { once: true });
  });
});
$('#tidy').addEventListener('click', () => { widgets.forEach(w => delete spots[w.id]); save('spots', spots); clampAll(); });
addEventListener('resize', clampAll);

tick(); showTimer(); clampAll(); checkUsage();
