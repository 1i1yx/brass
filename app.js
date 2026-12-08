{
'use strict';

/* ================= storage & settings ================= */
const store = {
  get(k, d) { try { const v = localStorage.getItem('brass:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('brass:' + k, JSON.stringify(v)); } catch {} },
  clear() { try { Object.keys(localStorage).filter(k => k.startsWith('brass:')).forEach(k => localStorage.removeItem(k)); } catch {} },
};
const viewerTheme = document.documentElement.dataset.theme;
const DEFAULTS = { theme: 'auto', accent: 'brass', stack: 64, lang: 'auto' };
const settings = Object.assign({}, DEFAULTS, store.get('settings', {}));
const ACCENTS = { brass: ['#e3b04b', '#1a1203'], copper: ['#e07a4f', '#1c0a03'], zinc: ['#a9c1c4', '#0b1414'], andesite: ['#9aa39a', '#0d0f0d'], cobalt: ['#3b8cf7', '#fff'], rose: ['#f06d98', '#24050f'] };
function applyTheme() {
  const sys = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  const th = settings.theme === 'auto' ? (viewerTheme === 'light' || viewerTheme === 'dark' ? viewerTheme : sys) : settings.theme;
  document.documentElement.dataset.theme = th;
  const [a, ai] = ACCENTS[settings.accent] || ACCENTS.brass;
  document.documentElement.style.setProperty('--accent', a);
  document.documentElement.style.setProperty('--accent-ink', ai);
}
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', applyTheme);
applyTheme();
const saveSettings = () => { store.set('settings', settings); applyTheme(); };

/* ================= i18n ================= */
const DICT = { ru: window.BRASS_RU || {} };
const pickLang = () => settings.lang !== 'auto' ? settings.lang : (navigator.languages || [navigator.language || 'en']).some(l => /^(ru|uk|be|kk)\b/i.test(l)) ? 'ru' : 'en';
let lang = pickLang();
const missing = new Set();
window.__brassMissing = missing;
/** translate an English string; {0} {1}… are filled from args */
function t(s, ...a) {
  let r = s;
  if (lang !== 'en') { const d = DICT[lang]; if (d && s in d) r = d[s]; else missing.add(s); }
  return a.length ? r.replace(/\{(\d)\}/g, (_, i) => a[i]) : r;
}
const PL = {
  shulker: [['shulker', 'shulkers'], ['шалкер', 'шалкера', 'шалкеров']],
  stack: [['stack', 'stacks'], ['стак', 'стака', 'стаков']],
  item: [['item', 'items'], ['предмет', 'предмета', 'предметов']],
  craft: [['craft', 'crafts'], ['крафт', 'крафта', 'крафтов']],
  dchest: [['double chest', 'double chests'], ['большой сундук', 'больших сундука', 'больших сундуков']],
  block: [['block', 'blocks'], ['блок', 'блока', 'блоков']],
  step: [['step', 'steps'], ['шаг', 'шага', 'шагов']],
  level: [['level', 'levels'], ['уровень', 'уровня', 'уровней']],
};
function plural(n, key) {
  const [en, ru] = PL[key];
  if (lang === 'ru') {
    const a = Math.abs(n), i = Math.floor(a), w = !Number.isInteger(a) ? ru[1] : (i % 10 === 1 && i % 100 !== 11) ? ru[0] : ([2, 3, 4].includes(i % 10) && ![12, 13, 14].includes(i % 100)) ? ru[1] : ru[2];
    return `${fmt(n)} ${w}`;
  }
  return `${fmt(n)} ${n === 1 ? en[0] : en[1]}`;
}

/* ================= icons ================= */
const P = {
  home: '<path d="M5 12H3l9-9 9 9h-2"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M9 21v-6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6"/>',
  box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  cog: '<path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37 1 .608 2.296.07 2.572-1.065z"/><circle cx="12" cy="12" r="3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M11.5 3a17 17 0 0 0 0 18M12.5 3a17 17 0 0 1 0 18"/>',
  tally: '<path d="M6 5v14M10 5v14M14 5v14M18 5v14M3 17l18-10"/>',
  sliders: '<circle cx="14" cy="6" r="2"/><path d="M4 6h8M16 6h4"/><circle cx="8" cy="12" r="2"/><path d="M4 12h2M10 12h10"/><circle cx="17" cy="18" r="2"/><path d="M4 18h11M19 18h1"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="M21 21l-6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  undo: '<path d="M9 14l-4-4 4-4"/><path d="M5 10h11a4 4 0 0 1 0 8h-1"/>',
  upload: '<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/><path d="M7 9l5-5 5 5"/><path d="M12 4v12"/>',
  reset: '<path d="M20 11a8.1 8.1 0 0 0-15.5-2m-.5-4v4h4"/><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"/>',
  layers: '<path d="M12 4L4 8l8 4 8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
  split: '<path d="M8 3H3v5M16 3h5v5M3 3l7.536 7.536A5 5 0 0 1 12 14.07V21M21 3l-7.536 7.536A5 5 0 0 0 12 14.07"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M5 6v.01M5 12v.01M5 18v.01"/>',
  hammer: '<path d="M11.414 10l-7.383 7.418a2.091 2.091 0 0 0 0 2.967 2.11 2.11 0 0 0 2.976 0l7.407-7.385"/><path d="M18.121 15.293l2.586-2.586a1 1 0 0 0 0-1.414l-7.586-7.586a1 1 0 0 0-1.414 0L9.121 6.293a1 1 0 0 0 0 1.414l7.586 7.586a1 1 0 0 0 1.414 0z"/>',
  bolt: '<path d="M13 3v7h6l-8 11v-7H5l8-11"/>',
  gears: '<circle cx="8" cy="9" r="4"/><circle cx="17" cy="16" r="3"/><path d="M8 3v2M8 13v2M2 9h2M12 9h2M17 11.5v1M17 19.5v1M12.5 16h1M20.5 16h1"/>',
  flame: '<path d="M12 12c2-2.96 0-7-1-8 0 3.038-1.773 4.741-3 6-1.226 1.26-2 3.24-2 5a6 6 0 1 0 12 0c0-1.532-1.056-3.94-2-5-1.786 3-2.791 3-4 2z"/>',
  drop: '<path d="M7.502 19.423c2.602 2.105 6.395 2.105 8.996 0 2.602-2.105 3.262-5.708 1.566-8.546l-4.89-7.26a1.39 1.39 0 0 0-2.346 0l-4.893 7.26c-1.695 2.838-1.035 6.441 1.567 8.546z"/>',
  tank: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6a8 3 0 0 0 16 0V6"/><path d="M4 12v6a8 3 0 0 0 16 0v-6"/>',
  train: '<path d="M21 13c0-3.87-3.37-7-10-7H3"/><path d="M3 15h16a2 2 0 0 0 2-2M3 6v5h17.5M3 10v4M8 11V6M13 11V6.5M3 19h18"/>',
  repeat: '<path d="M4 12V9a3 3 0 0 1 3-3h13m-3-3l3 3-3 3"/><path d="M20 12v3a3 3 0 0 1-3 3H4m3 3l-3-3 3-3"/>',
  portal: '<path d="M7 10h14l-4-4M17 14H3l4 4"/>',
  route: '<circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M11 19h5.5a3.5 3.5 0 0 0 0-7h-8a3.5 3.5 0 0 1 0-7H13"/>',
  star: '<path d="M12 17.75l-6.172 3.245 1.179-6.873-5-4.867 6.9-1L12 2l3.086 6.253 6.9 1-5 4.867 1.179 6.873z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  pyramid: '<path d="M12 3L3 20h18z"/><path d="M6.5 13.5h11M9.3 8.5h5.4"/>',
  circle: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>',
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
const cogLogo = hole => `<svg viewBox="0 0 24 24"><g fill="currentColor"><circle cx="12" cy="12" r="7"/>${[0, 45, 90, 135].map(a => `<rect x="10.4" y="1.5" width="3.2" height="21" rx="1" transform="rotate(${a} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="3" fill="${hole}"/></svg>`;

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 2) => Number.isFinite(n) ? Number(n).toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US', { maximumFractionDigits: d }) : '—';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const muted = s => `<span style="color:var(--muted)">${s}</span>`;

/** parses "2sh + 5st + 12", "1.5k", "3dc" (and russian "2шл + 5ст", "1,5к") */
function num(str, stack = 64) {
  if (typeof str === 'number') return str;
  let s = String(str ?? '').trim().toLowerCase().replace(/(\d)[\s  ]+(?=\d)/g, '$1');
  s = lang === 'ru' ? s.replace(/(\d),(\d)/g, '$1.$2').replace(/,/g, '') : s.replace(/,/g, '');
  s = s.replace(/×|x|х/g, '*');
  if (!s) return NaN;
  const U = { dc: stack * 54, sh: stack * 27, st: stack, k: 1000, 'бс': stack * 54, 'шл': stack * 27, 'ст': stack, 'к': 1000 };
  s = s.replace(/(\d*\.?\d+)\s*(dc|sh|st|k|бс|шл|ст|к)(?![a-zа-яё])/g, (_, n, u) => `(${n}*${U[u]})`);
  if (!/^[\d+\-*/().\s]+$/.test(s)) return NaN;
  try { const v = Function('"use strict";return (' + s + ')')(); return Number.isFinite(v) ? v : NaN; } catch { return NaN; }
}
function bd(items, stack) {
  items = Math.max(0, Math.round(items));
  const sh = stack * 27;
  return { s: Math.floor(items / sh), st: Math.floor((items % sh) / stack), it: items % stack, stack };
}
function bdText({ s, st, it, stack }) {
  const p = [];
  if (s) p.push(plural(s, 'shulker'));
  if (st && stack > 1) p.push(plural(st, 'stack'));
  if (stack === 1 && st) p.push(plural(st, 'item'));
  else if (it || !p.length) p.push(plural(it, 'item'));
  return p.join(' + ');
}
/** plain copyable form of a displayed value: numbers lose grouping, text stays as is */
function plain(v) {
  const s = String(v);
  if (/^-?[\d\s  .,]+%?$/.test(s)) {
    const n = s.replace(/[\s  ]/g, '');
    return lang === 'ru' ? n.replace(',', '.') : n.replace(/,/g, '');
  }
  return s.replace(/<[^>]+>/g, '');
}
const stat = (val, label, cp) => `<div class="stat" data-copy="${esc(cp ?? plain(val))}" title="${t('click to copy')}"><b>${val}</b><span>${label}</span></div>`;
const result = inner => `<div class="result">${inner}</div>`;
const nothing = (msg = t('enter a valid number to see results')) => result(`<div class="label">${msg}</div>`);
function fmtTime(sec) {
  if (!Number.isFinite(sec)) return '—';
  const [hs, ms, ss] = lang === 'ru' ? ['ч', 'м', 'с'] : ['h', 'm', 's'];
  if (sec < 60) return `${fmt(sec, 1)}${ss}`;
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.round(sec % 60);
  return h ? `${h}${hs} ${m}${ms} ${s}${ss}` : `${m}${ms} ${s}${ss}`;
}

/** inputs start empty: the example value is only a placeholder, and tools calculate with it until you type */
const field = (label, name, val = '', o = {}) => `<label class="field ${o.cls || ''}"><span>${label}</span><input name="${name}" value="" placeholder="${esc(val)}" ${o.text ? '' : 'inputmode="decimal"'} autocomplete="off" spellcheck="false"></label>`;
/** value of a row cell, falling back to its placeholder */
const rv = (r, k) => { const v = r?.[k]; return v !== undefined && v !== null && String(v) !== '' ? v : (r?._ph?.[k] ?? ''); };
const seg = (label, name, opts, val) => `<div class="field"><span>${label}</span><div class="seg" data-name="${name}">${opts.map(([v, l]) => `<button type="button" data-v="${esc(v)}" class="${String(v) === String(val) ? 'active' : ''}">${l}</button>`).join('')}</div><input type="hidden" name="${name}" value="${esc(val)}"></div>`;
const sel = (label, name, opts, val) => `<label class="field"><span>${label}</span><select name="${name}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
const check = (label, name, val) => `<label class="check"><input type="checkbox" name="${name}" ${val ? 'checked' : ''}><span>${label}</span></label>`;
const stackSeg = (label = t('stack size')) => seg(label, 'size', [[64, '64'], [16, '16'], [1, '1']], settings.stack);
const unitHint = () => t('math and units work: <code>2sh + 5st + 12</code> · <code>3dc</code> · <code>1.5k</code> · <code>64*9</code>');

let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 1400); }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast(text.length > 24 ? t('copied to clipboard') : t('copied {0}', text)); } catch { toast(t('copy not available here')); } }

/* ================= registry ================= */
const CATS = {
  storage: { name: 'storage', icon: 'box', desc: 'stacks, shulkers, splitting & planning' },
  create: { name: 'create', icon: 'cog', desc: 'kinetics, steam, fluids & trains' },
  world: { name: 'world', icon: 'globe', desc: 'travel, xp, time, smelting & building' },
};
const TOOLS = [];
const tool = x => TOOLS.push(x);
const toolUrl = x => `#${x.cat}-${x.id}`;
/* inventory icons from minecraft.wiki, saved in img/ */
const GIFS = new Set(['travel', 'ticks']);
const pix = name => `<img class="px" src="img/${name}.${GIFS.has(name) ? 'gif' : 'png'}" alt="" draggable="false">`;
const ico = (name, color = '#555') => `<span class="ico" style="--c:${color}">${pix(name)}</span>`;
const toolIco = x => ico(x.id, x.color);
const itemImg = (name, o) => window.BrassItems ? BrassItems.img(name, o) : '';

/** editable rows list kept in ctx.rows[key] */
function rows(c, key, cols, defaults, opts = {}) {
  const toPh = row => { const o = { _ph: {} }; for (const col of cols) { if (col.options) o[col.k] = row[col.k]; else { o[col.k] = ''; o._ph[col.k] = row[col.k] ?? ''; } } return o; };
  c.rows[key] ??= defaults.map(toPh);
  const st = c.rows[key];
  const box = $(`[data-rows="${key}"]`, c.root);
  const cell = (col, r) => col.options
    ? `<select data-k="${col.k}" aria-label="${col.label}">${col.options.map(([v, l]) => `<option value="${esc(v)}" ${String(r[col.k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`
    : `<input data-k="${col.k}" value="${esc(r[col.k] ?? '')}" aria-label="${col.label}" placeholder="${esc(r._ph?.[col.k] || col.label)}" ${col.num ? 'inputmode="decimal"' : ''} autocomplete="off" spellcheck="false">`;
  const render = () => {
    box.innerHTML = `<div class="rowhead">${cols.map(col => `<span style="${col.options ? 'flex:2.2 1 0' : ''}">${col.label}</span>`).join('')}</div>`
      + st.map((r, i) => `<div class="rowline" data-i="${i}">${cols.map(col => cell(col, r)).join('')}<button type="button" class="icon-btn" data-del aria-label="${t('remove row')}">${icon('trash')}</button></div>`).join('')
      + `<button type="button" class="btn small" data-add>${icon('plus')} ${t('add')}</button>`;
  };
  box.addEventListener('input', e => {
    const el = e.target.closest('[data-k]'); if (!el) return;
    const r = st[+el.closest('[data-i]').dataset.i];
    r[el.dataset.k] = el.value;
    if (opts.onChange?.(r, el.dataset.k)) render();
    c.saveRows();
  });
  box.addEventListener('click', e => {
    if (e.target.closest('[data-add]')) st.push(toPh(opts.blank || defaults[0] || {}));
    else if (e.target.closest('[data-del]')) st.splice(+e.target.closest('[data-i]').dataset.i, 1);
    else return;
    render(); c.saveRows(); c.update();
  });
  render();
  return st;
}
/** sample row text is translated only while the user hasn't edited it */
const tr = (rowsArr, ...keys) => rowsArr.map(r => { const o = { ...r }; keys.forEach(k => { o[k] = t(r[k]); }); return o; });

/* ================= STORAGE TOOLS ================= */
tool({
  id: 'stacks', cat: 'storage', name: 'stack calculator', ico: 'layers', color: '#7b61ff',
  desc: 'turn a pile of items into shulkers, stacks and double chests — or back again.',
  html: () => `
    <div class="fields">${field(t('amount'), 'amt', '3500', { cls: 'wide', text: true })}</div>
    <p class="hint">${unitHint()}</p>
    <div class="row">${seg(t('amount is in'), 'unit', [['1', t('items')], ['st', t('stacks')], ['sh', t('shulkers')], ['dc', t('double chests')]], '1')}${stackSeg()}</div>
    <div data-out></div>`,
  run(c) {
    const st = c.stack(), mul = { 1: 1, st, sh: st * 27, dc: st * 54 }[c.raw('unit')] || 1;
    const n = c.v('amt') * mul;
    if (!Number.isFinite(n) || n < 0) return c.out(nothing());
    const items = Math.round(n), slots = Math.ceil(items / st);
    c.out(result(`<div class="label">${t('{0} items is', fmt(items))}</div><div class="big">${bdText(bd(items, st))}</div>
      <div class="stats">
        ${stat(fmt(items), t('items'))}${stat(fmt(items / st), t('stacks'))}${stat(fmt(items / (st * 27)), t('shulker boxes'))}
        ${stat(fmt(items / (st * 54)), t('double chests'))}${stat(fmt(slots), t('slots needed'))}${stat(fmt(Math.ceil(slots / 27)), t('shulkers to hold it'))}
        ${stat(fmt(items / (st * 27 * 54), 3), t('double chests of shulkers'))}${stat(fmt(items / (st * 36)), t('full inventories'))}${stat(fmt(Math.ceil(slots / 20)), t('create vault blocks'))}
      </div>`));
  },
});

tool({
  id: 'split', cat: 'storage', name: 'loot splitter', ico: 'split', color: '#2fb36a',
  desc: 'divide items evenly (or by ratio) between players, chests or shulkers.',
  html: () => `
    <div class="fields">${field(t('total to split'), 'total', '10sh + 7st', { text: true })}${field(t('split between'), 'n', '4')}
      <span data-show="ratio">${field(t('ratio (e.g. 3:2:1)'), 'ratio', '2:1:1', { text: true })}</span></div>
    <div class="row">${seg(t('mode'), 'mode', [['equal', t('equal')], ['ratio', t('ratio')]], 'equal')}${stackSeg()}</div>
    <div class="row">${check(t('hand out whole stacks only'), 'whole', false)}</div>
    <div data-out></div>`,
  run(c) {
    const st = c.stack(), total = Math.round(c.v('total')), ratio = c.raw('mode') === 'ratio';
    $('[data-show=ratio]', c.root).hidden = !ratio;
    $('[name=n]', c.root).closest('.field').hidden = ratio;
    const w = ratio ? c.raw('ratio').split(/[:;\s/]+/).map(Number).filter(x => x > 0) : Array(clamp(Math.round(c.v('n')) || 0, 0, 500)).fill(1);
    if (!Number.isFinite(total) || total < 0 || !w.length) return c.out(nothing());
    const unit = c.on('whole') ? st : 1, units = Math.floor(total / unit), sum = w.reduce((a, b) => a + b, 0);
    const shares = w.map(x => Math.floor(units * x / sum) * unit), left = total - shares.reduce((a, b) => a + b, 0);
    c.out(result(`<div class="label">${ratio ? t('by ratio {0}', w.join(':')) : t('each of {0} gets', w.length)}</div>
      <div class="big">${ratio ? t('{0} items, split {1} ways', fmt(total), w.length) : bdText(bd(shares[0], st))}</div>
      <div class="stats">${stat(fmt(ratio ? total : shares[0]), ratio ? t('total items') : t('items each'))}${stat(fmt(left), t('left over'))}${stat(bdText(bd(left, st)), t('leftover as stacks'))}</div>
      <div class="scroll"><table><thead><tr><th>#</th>${ratio ? `<th class="n">${t('weight')}</th>` : ''}<th class="n">${t('items')}</th><th>${t('as stacks')}</th></tr></thead><tbody>
      ${shares.slice(0, 60).map((s, i) => `<tr><td>${i + 1}</td>${ratio ? `<td class="n">${w[i]}</td>` : ''}<td class="n">${fmt(s)}</td><td>${bdText(bd(s, st))}</td></tr>`).join('')}
      </tbody></table></div>${shares.length > 60 ? `<p class="hint">${t('showing the first 60 shares')}</p>` : ''}`));
  },
});

tool({
  id: 'planner', cat: 'storage', name: 'storage planner', ico: 'list', color: '#e8833a',
  desc: 'list what you need to store and see the slots, shulkers, chests and vaults it takes.',
  html: () => `<div class="rows" data-rows="items"></div><p class="hint">${t('counts accept units too, like <code>3sh</code> or <code>12st</code>')}</p><div data-out></div>`,
  mount(c) {
    rows(c, 'items', [{ k: 'name', label: t('item') }, { k: 'count', label: t('count'), num: true }, { k: 'size', label: t('stacks to'), options: [[64, '64'], [16, '16'], [1, '1']] }],
      tr([{ name: 'cobblestone', count: '20000', size: 64 }, { name: 'ender pearls', count: '300', size: 16 }, { name: 'netherite tools', count: '12', size: 1 }, { name: 'iron ingots', count: '4sh', size: 64 }], 'name'),
      { blank: { name: '', count: '', size: 64 } });
  },
  run(c) {
    const list = c.rows.items.map(r => { const size = +r.size || 64, n = Math.max(0, Math.round(num(rv(r, 'count'), size))) || 0; return { ...r, name: rv(r, 'name'), n, size, slots: Math.ceil(n / size) }; });
    const slots = list.reduce((a, r) => a + r.slots, 0);
    c.out(result(`<div class="label">${t('everything fits in')}</div><div class="big">${plural(Math.ceil(slots / 27), 'shulker')} <span class="accent">·</span> ${plural(Math.ceil(slots / 54), 'dchest')}</div>
      <div class="stats">${stat(fmt(slots), t('slots'))}${stat(fmt(Math.ceil(slots / 27)), t('shulker boxes'))}${stat(fmt(Math.ceil(slots / 54)), t('double chests'))}
      ${stat(fmt(Math.ceil(Math.ceil(slots / 27) / 54)), t('double chests of shulkers'))}${stat(fmt(Math.ceil(slots / 20)), t('create vault blocks'))}${stat(slots <= 36 ? t('yes') : t('no'), t('fits in inventory?'))}</div>
      <div class="scroll"><table><thead><tr><th>${t('item')}</th><th class="n">${t('count')}</th><th class="n">${t('slots')}</th><th>${t('breakdown')}</th></tr></thead><tbody>
      ${list.map(r => `<tr><td>${esc(r.name) || muted(t('unnamed'))}</td><td class="n">${fmt(r.n)}</td><td class="n">${fmt(r.slots)}</td><td>${bdText(bd(r.n, r.size))}</td></tr>`).join('')}
      </tbody></table></div>`));
  },
});

tool({
  id: 'craft', cat: 'storage', name: 'recipe multiplier', ico: 'hammer', color: '#d1495b',
  desc: 'how many crafts, and how much of each ingredient, for any amount of output.',
  html: () => `<div class="fields">${field(t('i want'), 'want', '640')}${field(t('output per craft'), 'per', '16')}</div>
    <div class="section"><h3>${t('ingredients per craft')}</h3><div class="rows" data-rows="ing"></div></div><div data-out></div>`,
  mount(c) { rows(c, 'ing', [{ k: 'name', label: t('ingredient') }, { k: 'n', label: t('per craft'), num: true }], tr([{ name: 'iron ingot', n: '6' }, { name: 'stick', n: '1' }], 'name'), { blank: { name: '', n: '1' } }); },
  run(c) {
    const want = c.v('want'), per = c.v('per');
    if (!(want > 0) || !(per > 0)) return c.out(nothing());
    const crafts = Math.ceil(want / per);
    c.out(result(`<div class="label">${t('you need')}</div><div class="big">${plural(crafts, 'craft')}</div>
      <div class="stats">${stat(fmt(crafts), t('crafts'))}${stat(fmt(crafts * per), t('items produced'))}${stat(fmt(crafts * per - want), t('extra'))}</div>
      <div class="scroll"><table><thead><tr><th>${t('ingredient')}</th><th class="n">${t('total')}</th><th>${t('as stacks')}</th></tr></thead><tbody>
      ${c.rows.ing.map(r => { const n = crafts * (num(rv(r, 'n')) || 0); return `<tr><td>${esc(rv(r, 'name')) || '—'}</td><td class="n">${fmt(n)}</td><td>${bdText(bd(n, 64))}</td></tr>`; }).join('')}
      </tbody></table></div>`));
  },
});

/* ---------- material list visualizer ---------- */
const SAMPLE_MATS = {
  en: `+----------------------+-------+---------+-----------+
| Item                 | Total | Missing | Available |
+----------------------+-------+---------+-----------+
| Stone Bricks         | 4210  | 4210    | 0         |
| Deepslate Tiles      | 1405  | 1405    | 0         |
| Spruce Planks        | 1832  | 1200    | 632       |
| Spruce Log           | 296   | 296     | 0         |
| Glass Pane           | 640   | 640     | 0         |
| Oak Slab             | 380   | 0       | 380       |
| White Wool           | 210   | 210     | 0         |
| Andesite Alloy       | 220   | 220     | 0         |
| Copper Sheet         | 96    | 96      | 0         |
| Brass Ingot          | 64    | 64      | 0         |
| Lantern              | 48    | 48      | 0         |
| Iron Block           | 12    | 12      | 0         |
+----------------------+-------+---------+-----------+`,
  ru: `+--------------------------+-------+------------+------+
| Предмет                  | Всего | Не хватает | Есть |
+--------------------------+-------+------------+------+
| Каменные кирпичи         | 4210  | 4210       | 0    |
| Глубинносланцевая плитка | 1405  | 1405       | 0    |
| Еловые доски             | 1832  | 1200       | 632  |
| Еловое бревно            | 296   | 296        | 0    |
| Стеклянная панель        | 640   | 640        | 0    |
| Дубовая плита            | 380   | 0          | 380  |
| Белая шерсть             | 210   | 210        | 0    |
| Андезитовый сплав        | 220   | 220        | 0    |
| Медный лист              | 96    | 96         | 0    |
| Латунный слиток          | 64    | 64         | 0    |
| Фонарь                   | 48    | 48         | 0    |
| Железный блок            | 12    | 12         | 0    |
+--------------------------+-------+------------+------+`,
};
const UNIT_RE = '(?:sh|st|dc|k|шл|ст|бс|к)';
/** reads litematica txt/csv tables and loose "name count" / "64x name" lines */
function parseMaterials(text) {
  const out = new Map();
  const add = (name, total, have = 0) => {
    name = String(name).trim().replace(/^"|"$/g, '').replace(/^(minecraft|create):/i, '').replace(/_/g, ' ').replace(/[\s:=\-–—]+$/, '');
    if (!name || !(total > 0)) return;
    const k = name.toLowerCase(), e = out.get(k);
    if (e) { e.total += total; e.have += have; } else out.set(k, { key: k, name: name.charAt(0).toUpperCase() + name.slice(1), total, have, order: out.size });
  };
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || /^[+\-=|\s]+$/.test(line)) continue;
    if (line.startsWith('|')) {
      const cells = line.split('|').slice(1, -1).map(s => s.trim()), total = num(cells[1]), miss = num(cells[2]);
      if (Number.isFinite(total)) add(cells[0], total, Number.isFinite(miss) ? clamp(total - miss, 0, total) : 0);
      continue;
    }
    if (/^"[^"]*",/.test(line) || /^[^,]+,\s*"?\d+"?\s*(,|$)/.test(line)) {
      const cells = [...line.matchAll(/(?:^|,)\s*("(?:[^"]|"")*"|[^,]*)/g)].map(m => m[1].replace(/^"|"$/g, '').replace(/""/g, '"').trim());
      const total = Number(cells[1]), miss = Number(cells[2]);
      if (Number.isFinite(total) && cells[1] !== '') add(cells[0], total, Number.isFinite(miss) && cells[2] !== '' ? clamp(total - miss, 0, total) : 0);
      continue;
    }
    let m = line.match(new RegExp(`^(\\d[\\d.,]*\\s*${UNIT_RE}?)\\s*[x×х*]?\\s+(.+)$`, 'i'));
    if (m && Number.isFinite(num(m[1]))) { add(m[2], num(m[1])); continue; }
    m = line.match(new RegExp(`^(.+?)(?:\\s*[:=\\t]\\s*|\\s+[-–—x×х*]\\s*|\\s+)(\\d[\\d\\s.,]*\\s*${UNIT_RE}?)$`, 'i'));
    if (m && Number.isFinite(num(m[2]))) add(m[1], num(m[2]));
  }
  return [...out.values()].map(e => ({ ...e, total: Math.round(e.total), have: Math.round(e.have) }));
}
const ONE = /sword|pickaxe|\baxe\b|shovel|\bhoe\b|helmet|chestplate|leggings|boots|bow\b|trident|shield|elytra|saddle|totem|potion|minecart|\bboat\b|\bbed\b|water bucket|lava bucket|milk bucket|shulker box|меч|кирк|топор|лопат|мотыг|шлем|нагрудник|поножи|ботинки|\bлук\b|трезубец|щит|элитр|седло|тотем|зель|вагонетк|лодк|кроват|ведро (воды|лавы|молока)|шалкеров/;
const SIXTEEN = /ender pearl|snowball|\begg\b|\bsign\b|banner|honey bottle|armor stand|bucket|жемчуг|снежок|яйц|табличк|флаг|бутылочка мёда|стойка для брони|ведро/;
const stackOf = n => ONE.test(n) ? 1 : SIXTEEN.test(n) ? 16 : 64;

tool({
  id: 'materials', cat: 'storage', name: 'material list', ico: 'list', color: '#4fb0c6',
  desc: 'paste a schematic material list and get a pretty, checkable shopping list with block icons.',
  html: () => `
    <label class="field"><span>${t('paste a material list')}</span><textarea name="list" rows="7" spellcheck="false" data-noupdate-input placeholder="${esc(SAMPLE_MATS[lang] || SAMPLE_MATS.en)}"></textarea></label>
    <div class="drop" data-drop><input type="file" accept=".litematic,.nbt,.schem,.schematic,.txt,.csv" hidden data-file>
      <button type="button" class="btn small" data-mat="upload" data-nosnap>${icon('upload')} ${t('upload a schematic')}</button>
      <span>${t('or drop a <code>.litematic</code>, <code>.nbt</code> or <code>.schem</code> file here. it is read in your browser and never uploaded.')}</span></div>
    <p class="hint">${t('works with litematica exports (txt or csv) and simple lines like <code>stone bricks 4210</code>, <code>64x glass</code> or <code>iron ingot: 3sh</code>. the greyed-out example is used until you type.')}</p>
    <div class="row">${seg(t('sort'), 'sort', [['count', t('most first')], ['name', t('a → z')], ['list', t('list order')]], 'count')}
      ${seg(t('show'), 'view', [['grid', t('cards')], ['rows', t('compact')]], 'grid')}</div>
    <div class="row">${check(t('hide finished'), 'hide', false)}
      <button type="button" class="btn small" data-mat="clear">${t('clear')}</button>
      <button type="button" class="btn small" data-mat="copy">${t('copy list')}</button><button type="button" class="btn small" data-mat="copymiss">${t('copy what\'s missing')}</button>
      <button type="button" class="btn small" data-mat="reset">${t('reset progress')}</button></div>
    <div data-out></div>`,
  mount(c) {
    c.have = store.get('t:materials:have', {});
    const saveHave = () => store.set('t:materials:have', c.have);
    const ta = $('[name=list]', c.root);
    let tm; ta.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(c.update, 220); });
    const setList = text => { snapList(); ta.value = text; ta.dispatchEvent(new Event('input', { bubbles: true })); clearTimeout(tm); c.update(); };
    const snapList = () => ta.dispatchEvent(new Event('input', { bubbles: true }));
    const load = async file => {
      if (!file) return;
      try {
        if (/\.(txt|csv)$/i.test(file.name)) return setList(await file.text());
        if (!window.BrassNBT) throw new Error('reader missing');
        const r = await BrassNBT.count(file);
        if (!r.items.length) return toast(t('no blocks found in that file'));
        setList(r.items.map(x => `${BrassItems.nameOf(x.id)} ${x.n}`).join('\n'));
        toast(t('read {0} blocks from {1}', fmt(r.blocks), file.name));
      } catch (err) { console.warn(err); toast(t('could not read that file') + ': ' + (err.message || err)); }
    };
    const fi = $('[data-file]', c.root), dz = $('[data-drop]', c.root);
    fi.onchange = () => { load(fi.files[0]); fi.value = ''; };
    for (const el of [dz, ta]) {
      el.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); });
      el.addEventListener('dragleave', () => dz.classList.remove('over'));
      el.addEventListener('drop', e => { if (!e.dataTransfer.files.length) return; e.preventDefault(); dz.classList.remove('over'); load(e.dataTransfer.files[0]); });
    }
    c.root.addEventListener('change', e => {
      const h = e.target.closest('[data-have]'); if (!h) return;
      const it = c.items.find(x => x.key === h.dataset.have); if (!it) return;
      c.have[it.key] = clamp(Math.round(num(h.value, it.stack)) || 0, 0, it.total); saveHave(); c.update();
    });
    c.root.addEventListener('click', e => {
      const d = e.target.closest('[data-done]');
      if (d) { const it = c.items.find(x => x.key === d.dataset.done); if (it) { c.have[it.key] = it.left ? it.total : 0; saveHave(); c.update(); } return; }
      const b = e.target.closest('[data-mat]'); if (!b) return;
      const act = b.dataset.mat, lines = (list) => list.map(x => `${x.name} — ${x.left !== undefined && act === 'copymiss' ? x.left : x.total} (${bdText(bd(act === 'copymiss' ? x.left : x.total, x.stack))})`).join('\n');
      if (act === 'upload') fi.click();
      else if (act === 'clear') setList('');
      else if (act === 'reset') { c.have = {}; saveHave(); c.update(); toast(t('progress reset')); }
      else if (act === 'copy') copy(lines(c.items));
      else if (act === 'copymiss') copy(lines(c.items.filter(x => x.left > 0)) || t('nothing missing'));
    });
  },
  run(c) {
    const parsed = parseMaterials(c.raw('list'));
    c.items = parsed.map(x => {
      const n = x.name.toLowerCase(), stack = stackOf(n);
      const have = clamp(c.have?.[x.key] ?? x.have, 0, x.total);
      return { ...x, stack, have, left: x.total - have, slots: Math.ceil(x.total / stack), col: window.BrassIcons?.color(x.name) || '#888' };
    });
    if (!c.items.length) return c.out(nothing(t('paste a list above — one item per line, or a litematica table')));
    const sort = c.raw('sort'), items = c.items.slice().sort(sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : sort === 'list' ? (a, b) => a.order - b.order : (a, b) => b.total - a.total);
    const shown = c.on('hide') ? items.filter(x => x.left > 0) : items;
    const total = items.reduce((a, x) => a + x.total, 0), have = items.reduce((a, x) => a + x.have, 0), slots = items.reduce((a, x) => a + x.slots, 0);
    const leftSlots = items.reduce((a, x) => a + Math.ceil(x.left / x.stack), 0), done = items.filter(x => !x.left).length, pct = total ? have / total * 100 : 0;
    const icon64 = x => itemImg(x.name);
    const card = x => `<div class="mat ${x.left ? '' : 'done'}" style="--mc:${x.col}">
      ${icon64(x)}<div class="mat-body"><b title="${esc(x.name)}">${esc(x.name)}</b>
      <div class="mat-count">${fmt(x.total)}</div><div class="mat-sub">${bdText(bd(x.total, x.stack))}</div>
      <div class="meter"><i style="width:${x.have / x.total * 100}%;background:${x.left ? 'var(--mc)' : 'var(--green)'}"></i></div>
      <div class="mat-foot"><input data-have="${esc(x.key)}" value="${x.have}" inputmode="decimal" aria-label="${t('collected')}" title="${t('collected')}"><span>/ ${fmt(x.total)}</span>
      <button type="button" class="btn small ${x.left ? '' : 'on'}" data-done="${esc(x.key)}">${x.left ? t('done') : t('undo')}</button></div></div></div>`;
    const row = x => `<tr class="${x.left ? '' : 'done'}"><td class="mat-cell">${icon64(x)}<span>${esc(x.name)}</span></td><td class="n">${fmt(x.total)}</td><td>${bdText(bd(x.total, x.stack))}</td>
      <td class="n"><input data-have="${esc(x.key)}" value="${x.have}" inputmode="decimal" aria-label="${t('collected')}" class="mini"></td><td><button type="button" class="btn small ${x.left ? '' : 'on'}" data-done="${esc(x.key)}">${x.left ? '✓' : '↺'}</button></td></tr>`;
    c.out(result(`<div class="label">${t('{0} kinds of material', items.length)}</div><div class="big">${plural(total, 'item')} ${muted('·')} ${plural(Math.ceil(slots / 27), 'shulker')}</div>
      <div class="strip" role="img" aria-label="${t('share of each material')}">${items.map(x => `<span style="flex-grow:${x.total};background:${x.col}" title="${esc(x.name)} — ${fmt(x.total)}"></span>`).join('')}</div>
      <div class="stats">${stat(fmt(total), t('items'))}${stat(fmt(slots), t('slots'))}${stat(fmt(Math.ceil(slots / 27)), t('shulker boxes'))}
        ${stat(fmt(Math.ceil(leftSlots / 27)), t('shulkers still to gather'))}${stat(`${done} / ${items.length}`, t('materials finished'))}${stat(fmt(pct, 1) + '%', t('collected'))}</div>
      <div class="meter"><i style="width:${pct}%;background:var(--accent)"></i></div>`)
      + (c.raw('view') === 'rows'
        ? `<div class="scroll"><table class="mat-table"><thead><tr><th>${t('item')}</th><th class="n">${t('total')}</th><th>${t('as stacks')}</th><th class="n">${t('collected')}</th><th></th></tr></thead><tbody>${shown.map(row).join('')}</tbody></table></div>`
        : `<div class="mats">${shown.map(card).join('')}</div>`)
      + (!shown.length ? `<div class="empty">${t('everything is collected')}</div>` : ''));
  },
});

/* ---------- recipe tree ---------- */
const ITEM_NAME = id => t(window.BrassItems ? BrassItems.nameOf(id) : id);
const itemIco = id => itemImg(BrassItems.nameOf(id), { create: BrassItems.isCreate(id), cls: 'px tree-ico' });
tool({
  id: 'recipes', cat: 'storage', name: 'recipe tree', ico: 'tree', color: '#b0793d',
  desc: 'everything an item is made from, down to raw materials, with the crafts at each step.',
  html: () => {
    const R = window.BrassItems?.R || {};
    const opts = Object.keys(R).map(id => [id, ITEM_NAME(id)]).sort((a, b) => a[1].localeCompare(b[1]));
    return `<div class="fields">${sel(t('item'), 'item', opts, 'mechanical_crafter')}${field(t('how many'), 'n', '16')}</div>
    <div class="row">${check(t('break smelted items down to ores'), 'smelt', true)}${check(t('open the whole tree'), 'open', false)}
      <button type="button" class="btn small" data-send data-nosnap>${t('send totals to material list')}</button></div>
    <div data-out></div>
    <p class="hint">${t('recipes are the vanilla 1.21 and Create 6 defaults; modpacks often change them. wood is shown as oak.')}</p>`;
  },
  mount(c) {
    $('[data-send]', c.root).onclick = () => {
      if (!c.raws?.length) return;
      const list = c.raws.map(([id, n]) => `${BrassItems.nameOf(id)} ${n}`).join('\n');
      store.set('t:materials', { ...store.get('t:materials', {}), list });
      location.hash = toolUrl(TOOLS.find(x => x.id === 'materials'));
    };
  },
  run(c) {
    const R = BrassItems.R, target = c.raw('item'), want = Math.max(0, Math.ceil(c.v('n')));
    if (!R[target] || !(want > 0)) return c.out(nothing());
    const smelt = c.on('smelt'), leaf = id => !R[id] || (!smelt && R[id].via === 'smelting');
    /* order items so every item comes before its ingredients, then pass demand down */
    const order = [], seen = new Set();
    const visit = id => { if (seen.has(id)) return; seen.add(id); if (!leaf(id)) for (const k in R[id].in) visit(k); order.push(id); };
    visit(target); order.reverse();
    const need = { [target]: want }, crafts = {}, extra = {};
    for (const id of order) {
      if (leaf(id) || !need[id]) continue;
      const r = R[id], k = Math.ceil(need[id] / r.out - 1e-9);
      crafts[id] = k; extra[id] = Math.round((k * r.out - need[id]) * 10) / 10;
      for (const [i, q] of Object.entries(r.in)) need[i] = (need[i] || 0) + k * q;
    }
    const raws = order.filter(leaf).map(id => [id, need[id]]).sort((a, b) => b[1] - a[1]);
    c.raws = raws;
    const steps = order.filter(id => crafts[id]).reverse();
    const via = id => t(R[id].via || 'crafting');
    /* the tree itself: amounts for this branch only */
    const open = c.on('open');
    const node = (id, n, depth) => {
      const head = `<span class="tn">${itemIco(id)}<b>${fmt(n)}</b> ${esc(ITEM_NAME(id))}`;
      if (leaf(id) || depth > 12) return `<li class="leaf">${head}${R[id] && !smelt ? ` ${muted('· ' + via(id))}` : ''}</span></li>`;
      const r = R[id], k = Math.ceil(n / r.out - 1e-9);
      return `<li><details ${open || depth < 2 ? 'open' : ''}><summary>${head} ${muted(`· ${via(id)} ×${fmt(k)}${r.note ? ' · ' + t(r.note) : ''}`)}</span></summary>
        <ul>${Object.entries(r.in).map(([i, q]) => node(i, k * q, depth + 1)).join('')}</ul></details></li>`;
    };
    const items = raws.reduce((a, [, n]) => a + n, 0);
    c.out(result(`<div class="label">${t('raw materials for {0}', `${fmt(want)} × ${esc(ITEM_NAME(target))}`)}</div>
      <div class="big">${plural(items, 'item')} ${muted('·')} ${plural(steps.length, 'step')}</div>
      <div class="raws">${raws.map(([id, n]) => `<div class="raw" data-copy="${n}" title="${t('click to copy')}">${itemIco(id)}<div><b>${fmt(n)}</b><span>${esc(ITEM_NAME(id))}</span><small>${bdText(bd(n, 64))}</small></div></div>`).join('')}</div>`)
      + `<h3 class="sub">${t('tree')}</h3><ul class="tree">${node(target, want, 0)}</ul>
      <h3 class="sub">${t('crafting order')}</h3><div class="scroll"><table><thead><tr><th>${t('item')}</th><th>${t('method')}</th><th class="n">${t('times')}</th><th class="n">${t('makes')}</th><th class="n">${t('spare')}</th></tr></thead><tbody>
      ${steps.map(id => `<tr><td class="mat-cell">${itemIco(id)}<span>${esc(ITEM_NAME(id))}</span></td><td>${via(id)}</td><td class="n">${fmt(crafts[id])}</td><td class="n">${fmt(Math.floor(crafts[id] * R[id].out))}</td><td class="n">${extra[id] >= 1 ? fmt(Math.floor(extra[id])) : '—'}</td></tr>`).join('')}
      </tbody></table></div>`);
    c.root.querySelectorAll('.raw').forEach(el => el.onclick = () => copy(el.dataset.copy));
  },
});

/* ================= CREATE TOOLS ================= */
const SRC = [['crank', 'hand crank', 256], ['wheel', 'water wheel', 256], ['lwheel', 'large water wheel', 512], ['steam', 'steam engine (per boiler level)', 16384], ['creative', 'creative motor', 16384], ['custom', 'other / custom', 0]];
const USE = [['press', 'mechanical press', 8], ['crusher', 'crushing wheel', 8], ['mixer', 'mechanical mixer', 4], ['millstone', 'millstone', 4], ['saw', 'mechanical saw', 4], ['drill', 'mechanical drill', 4], ['deployer', 'deployer', 4], ['pump', 'mechanical pump', 4], ['bearing', 'mechanical bearing', 4], ['piston', 'mechanical piston', 4], ['pulley', 'rope pulley', 4], ['turntable', 'turntable', 4], ['fan', 'encased fan', 2], ['arm', 'mechanical arm', 2], ['crafter', 'mechanical crafter', 2], ['custom', 'other / custom', 0]];
tool({
  id: 'stress', cat: 'create', name: 'stress calculator', ico: 'bolt', color: '#e3b04b',
  desc: 'add up stress capacity and stress impact (su) to see if your network will overstress.',
  html: () => `<div class="section"><h3>${t('sources')}</h3><p>${t('capacity in su is fixed — gearing changes speed, not capacity.')}</p><div class="rows" data-rows="src"></div></div>
    <div class="section"><h3>${t('consumers')}</h3><p>${t('impact = count × su per rpm × rpm.')}</p><div class="rows" data-rows="use"></div></div>
    <p class="hint">${t('presets use the default config (create 0.5.1 / 6.x). servers and modpacks can change these — edit any number.')}</p>
    <div data-out></div>`,
  mount(c) {
    rows(c, 'src', [{ k: 'p', label: t('source'), options: SRC.map(([v, l]) => [v, t(l)]) }, { k: 'n', label: t('count'), num: true }, { k: 'su', label: t('su each'), num: true }],
      [{ p: 'lwheel', n: '4', su: '512' }, { p: 'crank', n: '1', su: '256' }],
      { blank: { p: 'wheel', n: '1', su: '256' }, onChange(r, k) { if (k === 'p') { const s = SRC.find(x => x[0] === r.p); if (s && s[2]) { r.su = ''; (r._ph ??= {}).su = String(s[2]); } return true; } } });
    rows(c, 'use', [{ k: 'p', label: t('machine'), options: USE.map(([v, l]) => [v, t(l)]) }, { k: 'n', label: t('count'), num: true }, { k: 'rpm', label: t('rpm'), num: true }, { k: 'imp', label: t('su / rpm'), num: true }],
      [{ p: 'press', n: '2', rpm: '32', imp: '8' }, { p: 'mixer', n: '1', rpm: '64', imp: '4' }, { p: 'fan', n: '3', rpm: '32', imp: '2' }],
      { blank: { p: 'press', n: '1', rpm: '32', imp: '8' }, onChange(r, k) { if (k === 'p') { const s = USE.find(x => x[0] === r.p); if (s && s[2]) { r.imp = ''; (r._ph ??= {}).imp = String(s[2]); } return true; } } });
  },
  run(c) {
    const cap = c.rows.src.reduce((a, r) => a + (num(rv(r, 'n')) || 0) * (num(rv(r, 'su')) || 0), 0);
    const parts = c.rows.use.map(r => ({ name: t((USE.find(x => x[0] === r.p) || [, 'machine'])[1]), su: (num(rv(r, 'n')) || 0) * (num(rv(r, 'rpm')) || 0) * (num(rv(r, 'imp')) || 0) }));
    const use = parts.reduce((a, p) => a + p.su, 0), pct = cap ? use / cap * 100 : use ? Infinity : 0;
    const col = pct > 100 ? 'var(--red)' : pct > 80 ? 'var(--yellow)' : 'var(--green)';
    const top = parts.filter(p => p.su).sort((a, b) => b.su - a.su).slice(0, 6);
    c.out(result(`<div class="label">${pct > 100 ? `<span class="warn">${t('overstressed — everything on this network stops')}</span>` : t('network load')}</div>
      <div class="big">${fmt(use)} ${muted('/')} ${fmt(cap)} su</div>
      <div class="meter"><i style="width:${clamp(pct, 0, 100)}%;background:${col}"></i></div>
      <div class="stats">${stat(fmt(cap), t('capacity (su)'))}${stat(fmt(use), t('impact (su)'))}${stat(fmt(cap - use), cap - use < 0 ? t('missing (su)') : t('headroom (su)'))}${stat(Number.isFinite(pct) ? fmt(pct, 1) + '%' : '∞', t('load'))}</div>
      ${top.length ? `<div class="bars">${top.map(p => `<div class="b"><span>${p.name}</span><div class="meter" style="margin:0"><i style="width:${use ? p.su / use * 100 : 0}%;background:var(--accent)"></i></div><span>${fmt(p.su)}</span></div>`).join('')}</div>` : ''}`));
  },
});

tool({
  id: 'rpm', cat: 'create', name: 'gear ratio finder', ico: 'gears', color: '#4f9dde',
  desc: 'find the cogwheel steps (and gearshift signal) to get from one rpm to another.',
  html: () => `<div class="fields">${field(t('input rpm'), 'in', '16')}${field(t('target rpm'), 'target', '96')}</div>
    <div class="row">${check(t('allow an adjustable chain gearshift (analog signal)'), 'gs', true)}</div><div data-out></div>`,
  run(c) {
    const inp = c.v('in'), target = c.v('target'), gs = c.on('gs'), rpm = t('rpm');
    if (!(inp > 0) || !(target > 0)) return c.out(nothing());
    let best = null;
    const ratios = gs ? [...Array(16).keys()].flatMap(s => [[s, 1 + s / 15], [-s, 1 / (1 + s / 15)]]) : [[0, 1]];
    for (let n = -9; n <= 9; n++) for (const [s, r] of ratios) {
      const out = inp * 2 ** n * r; if (out > 256.0001) continue;
      const err = Math.abs(out - target), cost = Math.abs(n) + (s ? 1 : 0);
      if (!best || err < best.err - 1e-9 || (Math.abs(err - best.err) < 1e-9 && cost < best.cost)) best = { n, s, r, out, err, cost };
    }
    if (!best) return c.out(nothing(t('input is already above the 256 rpm limit')));
    const chips = [`<span class="chip">${fmt(inp)} ${rpm}</span>`];
    for (let i = 0; i < Math.abs(best.n); i++) chips.push(`<span class="arrow">→</span><span class="chip">${best.n > 0 ? t('large → small cog ×2') : t('small → large cog ÷2')}</span>`);
    if (best.s) chips.push(`<span class="arrow">→</span><span class="chip">${t('gearshift @ signal {0}', Math.abs(best.s))} (${best.s > 0 ? '×' : '÷'}${fmt(1 + Math.abs(best.s) / 15, 3)})</span>`);
    chips.push(`<span class="arrow">=</span><span class="chip accent">${fmt(best.out, 2)} ${rpm}</span>`);
    const ladder = [...Array(19).keys()].map(i => i - 9).map(n => inp * 2 ** n).filter(v => v >= 1 / 8 && v <= 256);
    c.out(result(`<div class="label">${best.err < 1e-6 ? t('exact match') : t('closest you can get (off by {0} rpm)', fmt(best.err, 2))}</div>
      <div class="big">${fmt(best.out, 2)} ${rpm}</div><div class="chips">${chips.join('')}</div>
      <p class="hint">${best.s ? t('the gearshift multiplies by 1 + signal/15 when driven from one side and divides when driven from the other.') + ' ' : ''}${t('a rotation speed controller (brass) can also output any exact speed up to 256 rpm.')}</p>
      <div class="stats">${ladder.map(v => stat(fmt(v, 3), v === inp ? t('input') : v > inp ? `×${fmt(v / inp)}` : `÷${fmt(inp / v)}`)).join('')}</div>`));
  },
});

tool({
  id: 'boiler', cat: 'create', name: 'steam boiler planner', ico: 'flame', color: '#e5533d',
  desc: 'work out a boiler\'s level from its size, heat and water — and the power it makes.',
  html: () => `<div class="fields">${field(t('fluid tank blocks'), 'tanks', '36')}${field(t('blaze burners (kindled)'), 'blaze', '0')}${field(t('blaze burners (superheated)'), 'sup', '4')}
    ${field(t('water in (mB/t)'), 'water', '120')}${field(t('steam engines attached'), 'eng', '8')}</div>
    <div class="row">${check(t('infinite water (e.g. hose pulley in a large source)'), 'inf', false)}</div>
    <p class="hint">${t('per level: 4 tank blocks, 1 heat (superheated = 2), 10 mB/t water, 1 engine → 16,384 su. max level 18.')}</p><div data-out></div>`,
  run(c) {
    const tanks = c.v('tanks') || 0, heat = (c.v('blaze') || 0) + 2 * (c.v('sup') || 0), wtr = c.on('inf') ? 999 : c.v('water') || 0, eng = Math.max(0, Math.floor(c.v('eng') || 0));
    const lim = { size: Math.floor(tanks / 4), heat: Math.floor(heat), water: Math.floor(wtr / 10) };
    const level = clamp(Math.min(lim.size, lim.heat, lim.water), 0, 18), active = Math.min(level, eng), su = active * 16384;
    const by = Object.entries(lim).sort((a, b) => a[1] - b[1])[0][0];
    const need = l => t('{0} tanks · {1} heat · {2} mB/t · {3} engines', l * 4, l, l * 10, l);
    const lvl = t('lvl');
    const bar = (label, v) => `<div class="b"><span>${label}</span><div class="meter" style="margin:0"><i style="width:${clamp(v / 18 * 100, 0, 100)}%;background:${v === level && v < 18 ? 'var(--accent)' : 'var(--muted)'}"></i></div><span>${lvl} ${Math.min(v, 18)}</span></div>`;
    const tips = (eng > level ? t('{0} engine(s) are idle — they share the boiler\'s level.', eng - level) + ' ' : level > eng ? t('add {0} engine(s) to use the full level.', level - eng) + ' ' : '')
      + t('next level needs: {0}.', level < 18 ? need(level + 1) : '—') + ' ' + t('a max boiler needs {0} (e.g. 3×3×8 tank, 9 superheated burners).', need(18));
    c.out(result(`<div class="label">${t('boiler level')}</div><div class="big">${t('level {0}', level)} ${muted('→')} ${fmt(su)} su</div>
      <div class="bars">${bar(t('size'), lim.size)}${bar(t('heat'), lim.heat)}${bar(t('water'), Math.min(lim.water, 18))}${bar(t('engines'), eng)}</div>
      <div class="stats">${stat(level, t('boiler level'))}${stat(fmt(su), t('stress capacity (su)'))}${stat(active + ' / ' + eng, t('engines running'))}${stat(level < 18 ? t(by) : t('maxed'), t('bottleneck'))}</div>
      <p class="hint">${tips}</p>`));
  },
});

tool({
  id: 'tanks', cat: 'create', name: 'tank & vault sizer', ico: 'tank', color: '#3fb5b0',
  desc: 'capacity of multiblock fluid tanks and item vaults by size.',
  html: () => `<div class="row" style="margin-top:0">${seg(t('type'), 'type', [['tank', t('fluid tank')], ['vault', t('item vault')]], 'tank')}${seg(t('width'), 'w', [[1, '1×1'], [2, '2×2'], [3, '3×3']], 3)}</div>
    <div class="fields" style="margin-top:14px">${field(t('height / length (blocks)'), 'h', '8')}</div>${stackSeg(t('item stack size (vaults)'))}<div data-out></div>`,
  run(c) {
    const vault = c.raw('type') === 'vault', w = +c.raw('w') || 1, maxH = vault ? w * 3 : 32;
    $('[name=size]', c.root).closest('.field').hidden = !vault;
    const h = Math.floor(c.v('h'));
    if (!(h > 0)) return c.out(nothing());
    const blocks = w * w * h;
    const warn = h > maxH ? `<p class="hint warn">${vault ? t('default max length is 3× the width ({0} blocks) — this won\'t connect as one vault.', maxH) : t('default max height is 32 ({0} blocks) — this won\'t connect as one tank.', maxH)}</p>` : '';
    const dims = `${w}×${w}×${h}`;
    if (vault) {
      const st = c.stack(), slots = blocks * 20, items = slots * st;
      c.out(result(`<div class="label">${t('{0} item vault ({1})', dims, plural(blocks, 'block'))}</div><div class="big">${t('{0} slots · {1} items', fmt(slots), fmt(items))}</div>
        <div class="stats">${stat(fmt(slots), t('slots'))}${stat(fmt(items), t('items'))}${stat(fmt(slots / 27), t('shulker boxes worth'))}${stat(fmt(slots / 54), t('double chests worth'))}${stat(fmt(blocks), t('vault blocks'))}</div>${warn}`));
    } else {
      const mb = blocks * 8000;
      c.out(result(`<div class="label">${t('{0} fluid tank ({1})', dims, plural(blocks, 'block'))}</div><div class="big">${fmt(mb / 1000)} ${t('buckets')}</div>
        <div class="stats">${stat(fmt(mb), t('millibuckets'))}${stat(fmt(mb / 1000), t('buckets'))}${stat(fmt(mb / 250), t('bottles'))}${stat(fmt(blocks), t('tank blocks'))}${stat(fmt(Math.floor(blocks / 4)), t('boiler size level'))}</div>${warn}`));
    }
  },
});

tool({
  id: 'fluids', cat: 'create', name: 'fluid converter', ico: 'drop', color: '#3a7bd5',
  desc: 'convert between mB, buckets, bottles and tanks, and time how long a pump takes.',
  html: () => `<div class="fields">${field(t('amount'), 'amt', '64', { text: true })}${field(t('flow rate (mB/t, optional)'), 'rate', '')}</div>
    <div class="row">${seg(t('unit'), 'unit', [['1', t('mB')], ['1000', t('buckets')], ['250', t('bottles')], ['8000', t('tank blocks')]], '1000')}</div><div data-out></div>`,
  run(c) {
    const mb = c.v('amt') * (+c.raw('unit') || 1), rate = c.v('rate');
    if (!Number.isFinite(mb) || mb < 0) return c.out(nothing());
    const time = rate > 0 ? mb / rate / 20 : NaN;
    c.out(result(`<div class="label">${t('equals')}</div><div class="big">${fmt(mb)} ${t('mB')}</div>
      <div class="stats">${stat(fmt(mb), t('millibuckets'))}${stat(fmt(mb / 1000), t('buckets'))}${stat(fmt(mb / 250), t('bottles'))}${stat(fmt(mb / 8000), t('tank blocks'))}${stat(fmt(mb / 1000 / 16), t('stacks of buckets'))}
      ${rate > 0 ? stat(fmtTime(time), t('to move at {0} mB/t', fmt(rate)), String(Math.round(time * 10) / 10)) : ''}</div>`));
  },
});

tool({
  id: 'seq', cat: 'create', name: 'sequenced assembly', ico: 'repeat', color: '#9b59b6',
  desc: 'materials for a sequenced assembly run, with loops and the chance of scrap.',
  html: () => `<div class="fields">${field(t('outputs wanted'), 'want', '32')}${field(t('loops'), 'loops', '5')}${field(t('success chance %'), 'chance', '80')}${field(t('base item'), 'base', t('golden sheet'), { text: true })}</div>
    <div class="section"><h3>${t('steps in one loop')}</h3><p>${t('items each step consumes per pass (pressing/sawing steps cost 0, but still take a pass).')}</p><div class="rows" data-rows="steps"></div></div>
    <p class="hint">${t('preset: precision mechanism — golden sheet, 5 loops, cogwheel → large cogwheel → iron nugget, ~80% success.')}</p><div data-out></div>`,
  mount(c) { rows(c, 'steps', [{ k: 'name', label: t('step / item') }, { k: 'n', label: t('per pass'), num: true }], tr([{ name: 'cogwheel', n: '1' }, { name: 'large cogwheel', n: '1' }, { name: 'iron nugget', n: '1' }], 'name'), { blank: { name: '', n: '1' } }); },
  run(c) {
    const want = c.v('want'), loops = Math.max(1, Math.round(c.v('loops') || 1)), ch = clamp(c.v('chance') || 100, 0.1, 100) / 100;
    if (!(want > 0)) return c.out(nothing());
    const starts = Math.ceil(want / ch), base = esc(c.raw('base') || t('base item'));
    c.out(result(`<div class="label">${t('expect to start about')}</div><div class="big">${fmt(starts)} × ${base}</div>
      <div class="stats">${stat(fmt(starts), base)}${stat(fmt(starts * loops * c.rows.steps.length), t('deployer / machine passes'))}${stat(fmt(starts - want), t('expected scrap'))}${stat(fmt(ch * 100, 1) + '%', t('success chance'))}</div>
      <div class="scroll"><table><thead><tr><th>${t('step item')}</th><th class="n">${t('total')}</th><th>${t('as stacks')}</th></tr></thead><tbody>
      ${c.rows.steps.map(r => { const n = starts * loops * (num(rv(r, 'n')) || 0); return `<tr><td>${esc(rv(r, 'name')) || '—'}</td><td class="n">${fmt(n)}</td><td>${bdText(bd(n, 64))}</td></tr>`; }).join('')}
      </tbody></table></div><p class="hint">${t('scrap is random, so this is an average — keep ~10% spare.')}</p>`));
  },
});

tool({
  id: 'train', cat: 'create', name: 'train travel time', ico: 'train', color: '#5a8f29',
  desc: 'how long a create train takes for a route, including speeding up, braking and stops.',
  html: () => `<div class="fields">${field(t('route length (blocks)'), 'd', '3000')}${field(t('top speed (b/s)'), 'v', '28')}${field(t('acceleration (b/s²)'), 'a', '3')}${field(t('stops on the way'), 's', '2')}${field(t('wait per stop (s)'), 'w', '5')}</div>
    <p class="hint">${t('defaults match create\'s default config (top speed 28 b/s ≈ 100 km/h). fuel-burning trains and slow curves change this.')}</p><div data-out></div>`,
  run(c) {
    const D = c.v('d'), v = c.v('v'), a = c.v('a'), stops = Math.max(0, Math.round(c.v('s') || 0)), wait = Math.max(0, c.v('w') || 0), bs = t('b/s');
    if (!(D > 0) || !(v > 0) || !(a > 0)) return c.out(nothing());
    const segs = stops + 1, d = D / segs, da = v * v / (2 * a);
    let tseg, peak = v;
    if (2 * da >= d) { tseg = 2 * Math.sqrt(d / a); peak = Math.sqrt(a * d); } else tseg = 2 * v / a + (d - 2 * da) / v;
    const total = segs * tseg + stops * wait;
    c.out(result(`<div class="label">${t('door to door')}</div><div class="big">${fmtTime(total)}</div>
      <div class="stats">${stat(fmtTime(total), t('total time'), String(Math.round(total * 10) / 10))}${stat(fmt(D / total, 1) + ' ' + bs, t('average speed'))}${stat(fmt(peak, 1) + ' ' + bs, t('peak speed'))}
      ${stat(fmtTime(D / 5.612), t('sprinting instead'))}${stat(fmtTime(D / 8 / 5.612), t('sprinting via nether'))}</div>
      ${peak < v ? `<p class="hint">${t('segments are too short to reach top speed.')}</p>` : ''}`));
  },
});

/* ================= WORLD TOOLS ================= */
tool({
  id: 'nether', cat: 'world', name: 'nether coordinates', ico: 'portal', color: '#c0392b',
  desc: 'convert overworld and nether coordinates for linked portals (1 : 8).',
  html: () => `<div class="row" style="margin-top:0">${seg(t('from'), 'dir', [['ow', t('overworld → nether')], ['ne', t('nether → overworld')]], 'ow')}</div>
    <div class="fields" style="margin-top:14px">${field('x', 'x', '1200', { text: true })}${field('y', 'y', '64', { text: true })}${field('z', 'z', '-340', { text: true })}</div><div data-out></div>`,
  run(c) {
    const ow = c.raw('dir') === 'ow', x = c.v('x'), y = c.v('y'), z = c.v('z');
    if (![x, z].every(Number.isFinite)) return c.out(nothing());
    const f = ow ? 1 / 8 : 8, nx = Math.floor(x * f), nz = Math.floor(z * f), ny = Number.isFinite(y) ? (ow ? clamp(Math.round(y), 1, 122) : Math.round(y)) : '~';
    c.out(result(`<div class="label">${ow ? t('build your nether portal at') : t('build your overworld portal at')}</div><div class="big">${nx}, ${ny}, ${nz}</div>
      <div class="stats">${stat(nx, 'x', String(nx))}${stat(ny, 'y', String(ny))}${stat(nz, 'z', String(nz))}${stat(`${nx} ${ny} ${nz}`, t('copy as /tp'), `/tp @s ${nx} ${ny} ${nz}`)}</div>
      <p class="hint">${ow ? t('portals link to the nearest portal within 16 blocks of the converted spot in the nether. keep nether portals under the bedrock roof (y &lt; 128).') : t('portals link to the nearest portal within 128 blocks of the converted spot. keep nether portals under the bedrock roof (y &lt; 128).')}</p>`));
  },
});

const SPEEDS = [['walking', 4.317], ['sprinting', 5.612], ['sprint-jumping', 7.127], ['horse (average)', 9.7], ['horse (fastest)', 14.2], ['minecart', 8], ['boat on water', 8], ['boat on packed ice', 40], ['boat on blue ice', 72.7], ['create train', 28], ['elytra + rockets', 33.5]];
const DIRS = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
tool({
  id: 'travel', cat: 'world', name: 'travel time', ico: 'route', color: '#16a085',
  desc: 'distance between two points and how long each way of travelling takes.',
  html: () => `<div class="fields">${field(t('from x'), 'x1', '0', { text: true })}${field(t('from z'), 'z1', '0', { text: true })}${field(t('to x'), 'x2', '2500', { text: true })}${field(t('to z'), 'z2', '-1800', { text: true })}</div>
    <div class="row">${check(t('travel through the nether (÷8 distance)'), 'nether', false)}</div><div data-out></div>`,
  run(c) {
    const dx = c.v('x2') - c.v('x1'), dz = c.v('z2') - c.v('z1'), bs = t('b/s');
    if (![dx, dz].every(Number.isFinite)) return c.out(nothing());
    const d = Math.hypot(dx, dz) / (c.on('nether') ? 8 : 1);
    const ang = Math.atan2(-dx, dz) * 180 / Math.PI;
    const dir = t(DIRS[Math.round(((ang % 360) + 360) % 360 / 45) % 8]);
    c.out(result(`<div class="label">${c.on('nether') ? t('nether distance') : t('straight-line distance')}</div><div class="big">${plural(Math.round(d), 'block')} ${muted(t('heading {0}', dir))}</div>
      <div class="stats">${stat(fmt(Math.abs(dx), 0), 'Δx')}${stat(fmt(Math.abs(dz), 0), 'Δz')}${stat(fmt(ang, 1) + '°', t('yaw to face'))}</div>
      <table><thead><tr><th>${t('method')}</th><th class="n">${t('speed')}</th><th class="n">${t('time')}</th></tr></thead><tbody>
      ${SPEEDS.map(([n, s]) => `<tr><td>${t(n)}</td><td class="n">${fmt(s, 3)} ${bs}</td><td class="n">${fmtTime(d / s)}</td></tr>`).join('')}</tbody></table>
      <p class="hint">${t('speeds are typical values in blocks per second; real times vary with terrain, food and lag.')}</p>`));
  },
});

const xpAt = L => L <= 16 ? L * L + 6 * L : L <= 31 ? 2.5 * L * L - 40.5 * L + 360 : 4.5 * L * L - 162.5 * L + 2220;
tool({
  id: 'xp', cat: 'world', name: 'experience calculator', ico: 'star', color: '#7cb342',
  desc: 'experience points between levels, and how many bottles or mob kills that is.',
  html: () => `<div class="fields">${field(t('from level'), 'a', '0')}${field(t('to level'), 'b', '30')}</div><div data-out></div>`,
  run(c) {
    const a = Math.max(0, Math.floor(c.v('a'))), b = Math.max(0, Math.floor(c.v('b')));
    if (![a, b].every(Number.isFinite) || b > 24791) return c.out(nothing());
    const lo = Math.min(a, b), hi = Math.max(a, b), pts = xpAt(hi) - xpAt(lo);
    c.out(result(`<div class="label">${t('level {0} → {1}', lo, hi)}</div><div class="big">${t('{0} xp points', fmt(pts))}</div>
      <div class="stats">${stat(fmt(pts), t('points'))}${stat(fmt(xpAt(hi)), t('total points at level {0}', hi))}${stat(fmt(Math.ceil(pts / 7)), t('bottles o\' enchanting (avg 7)'))}
      ${stat(fmt(Math.ceil(pts / 10)), t('blaze kills (10 xp)'))}${stat(fmt(Math.ceil(pts / 5)), t('enderman kills (5 xp)'))}${stat(fmt(Math.ceil(pts / 0.7)), t('iron ingots smelted (0.7 xp)'))}</div>
      <p class="hint">${t('each level above 30 costs far more points than the last — enchant at 30 and keep your levels low.')}</p>`));
  },
});

/* ---------- enchanting & anvil ---------- */
/* key: [english name, max level, book cost multiplier] */
const ENCH = {
  protection: ['Protection', 4, 1], fire_protection: ['Fire Protection', 4, 1], blast_protection: ['Blast Protection', 4, 2], projectile_protection: ['Projectile Protection', 4, 1],
  thorns: ['Thorns', 3, 4], respiration: ['Respiration', 3, 2], aqua_affinity: ['Aqua Affinity', 1, 2], swift_sneak: ['Swift Sneak', 3, 4],
  feather_falling: ['Feather Falling', 4, 1], depth_strider: ['Depth Strider', 3, 2], frost_walker: ['Frost Walker', 2, 2], soul_speed: ['Soul Speed', 3, 4],
  sharpness: ['Sharpness', 5, 1], smite: ['Smite', 5, 1], bane_of_arthropods: ['Bane of Arthropods', 5, 1], knockback: ['Knockback', 2, 1],
  fire_aspect: ['Fire Aspect', 2, 2], looting: ['Looting', 3, 2], sweeping_edge: ['Sweeping Edge', 3, 2],
  efficiency: ['Efficiency', 5, 1], silk_touch: ['Silk Touch', 1, 4], fortune: ['Fortune', 3, 2],
  power: ['Power', 5, 1], punch: ['Punch', 2, 2], flame: ['Flame', 1, 2], infinity: ['Infinity', 1, 4],
  multishot: ['Multishot', 1, 2], piercing: ['Piercing', 4, 1], quick_charge: ['Quick Charge', 3, 1],
  impaling: ['Impaling', 5, 2], riptide: ['Riptide', 3, 2], loyalty: ['Loyalty', 3, 1], channeling: ['Channeling', 1, 4],
  density: ['Density', 5, 1], breach: ['Breach', 4, 2], wind_burst: ['Wind Burst', 3, 2],
  luck_of_the_sea: ['Luck of the Sea', 3, 2], lure: ['Lure', 3, 2],
  unbreaking: ['Unbreaking', 3, 1], mending: ['Mending', 1, 2],
};
const EXCL = [['protection', 'fire_protection', 'blast_protection', 'projectile_protection'], ['sharpness', 'smite', 'bane_of_arthropods', 'density', 'breach'],
  ['silk_touch', 'fortune'], ['infinity', 'mending'], ['depth_strider', 'frost_walker'], ['riptide', 'loyalty'], ['riptide', 'channeling'], ['multishot', 'piercing']];
const ARMOR = ['protection', 'fire_protection', 'blast_protection', 'projectile_protection', 'thorns'], TOOLX = ['efficiency', 'silk_touch', 'fortune'], UM = ['unbreaking', 'mending'];
const GEAR = {
  sword: ['Diamond Sword', ['sharpness', 'smite', 'bane_of_arthropods', 'knockback', 'fire_aspect', 'looting', 'sweeping_edge', ...UM]],
  pickaxe: ['Diamond Pickaxe', [...TOOLX, ...UM]], axe: ['Diamond Axe', [...TOOLX, 'sharpness', 'smite', 'bane_of_arthropods', ...UM]],
  shovel: ['Diamond Shovel', [...TOOLX, ...UM]], hoe: ['Diamond Hoe', [...TOOLX, ...UM]],
  helmet: ['Diamond Helmet', [...ARMOR, 'respiration', 'aqua_affinity', ...UM]], chestplate: ['Diamond Chestplate', [...ARMOR, ...UM]],
  leggings: ['Diamond Leggings', [...ARMOR, 'swift_sneak', ...UM]], boots: ['Diamond Boots', [...ARMOR, 'feather_falling', 'depth_strider', 'frost_walker', 'soul_speed', ...UM]],
  bow: ['Bow', ['power', 'punch', 'flame', 'infinity', ...UM]], crossbow: ['Crossbow', ['multishot', 'piercing', 'quick_charge', ...UM]],
  trident: ['Trident', ['impaling', 'riptide', 'loyalty', 'channeling', ...UM]], mace: ['Mace', ['density', 'breach', 'smite', 'bane_of_arthropods', 'wind_burst', 'fire_aspect', ...UM]],
  fishing_rod: ['Fishing Rod', ['luck_of_the_sea', 'lure', ...UM]], other: ['Elytra', UM],
};
/* sensible defaults: max level, first of each exclusive group */
const ENCH_DEF = { fire_protection: 0, blast_protection: 0, projectile_protection: 0, smite: 0, bane_of_arthropods: 0, breach: 0, silk_touch: 0, infinity: 0, frost_walker: 0, riptide: 0, piercing: 0, knockback: 0 };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const enchName = (k, l) => `${t(ENCH[k][0])}${ENCH[k][1] > 1 ? ' ' + ROMAN[l] : ''}`;
const pen = w => 2 ** w - 1;

/** cheapest order to put all books on the item. books: [{k, l, v}], prior: work count of the item. returns steps or null */
function anvilPlan(books, prior, cap) {
  const n = books.length, FULL = (1 << n) - 1;
  const val = new Array(1 << n).fill(0);
  for (let m = 1; m <= FULL; m++) { const b = 31 - Math.clz32(m & -m); val[m] = val[m & (m - 1)] + books[b].v; }
  /* book[m] / item[m]: Map work → {cost, from} for merging book set m alone, or the item plus book set m */
  const bk = Array.from({ length: 1 << n }, () => new Map()), it = Array.from({ length: 1 << n }, () => new Map());
  const put = (map, w, cost, from) => { const e = map.get(w); if (!e || cost < e.cost) map.set(w, { cost, from }); };
  for (let i = 0; i < n; i++) put(bk[1 << i], 0, 0, null);
  put(it[0], prior, 0, null);
  for (let m = 1; m <= FULL; m++) {
    /* books merged among themselves */
    if (m & (m - 1)) for (let a = (m - 1) & m; a; a = (a - 1) & m) {
      const b = m ^ a; if (!b) continue;
      for (const [wa, ea] of bk[a]) for (const [wb, eb] of bk[b]) {
        const step = val[b] + pen(wa) + pen(wb); if (step >= cap) continue;
        put(bk[m], Math.max(wa, wb) + 1, ea.cost + eb.cost + step, { a, b, wa, wb, step, book: true });
      }
    }
    /* item (holding a) + a merged book b */
    for (let b = m; b; b = (b - 1) & m) {
      const a = m ^ b;
      for (const [wa, ea] of it[a]) for (const [wb, eb] of bk[b]) {
        const step = val[b] + pen(wa) + pen(wb); if (step >= cap) continue;
        put(it[m], Math.max(wa, wb) + 1, ea.cost + eb.cost + step, { a, b, wa, wb, step, book: false });
      }
    }
  }
  let best = null;
  for (const [w, e] of it[FULL]) if (!best || e.cost < best.e.cost || (e.cost === best.e.cost && w < best.w)) best = { w, e };
  if (!best) return null;
  const steps = [];
  const walkBook = (m, w) => { const e = bk[m].get(w); if (!e.from) return; walkBook(e.from.a, e.from.wa); walkBook(e.from.b, e.from.wb); steps.push({ left: e.from.a, right: e.from.b, cost: e.from.step, book: true }); };
  const walkItem = (m, w) => { const e = it[m].get(w); if (!e.from) return; walkItem(e.from.a, e.from.wa); walkBook(e.from.b, e.from.wb); steps.push({ left: e.from.a, right: e.from.b, cost: e.from.step, book: false }); };
  walkItem(FULL, best.w);
  return { steps, total: best.e.cost, work: best.w };
}

tool({
  id: 'enchant', cat: 'world', name: 'enchanting & anvil', ico: 'anvil', color: '#6d5bd0',
  desc: 'the cheapest order to combine enchanted books on an anvil, with the level cost of every step.',
  html: () => `<div class="fields">${sel(t('item'), 'gear', Object.entries(GEAR).map(([k, [n]]) => [k, t(k === 'other' ? 'elytra / shield / other' : k.replace('_', ' '))]), 'sword')}
      ${field(t('times the item was already on an anvil'), 'prior', '0')}</div>
    <div class="fields ench">${Object.entries(ENCH).map(([k, [, max]]) => `<div data-ench="${k}">${sel(t(ENCH[k][0]), 'e_' + k, [[0, '—'], ...Array.from({ length: max }, (_, i) => [i + 1, max > 1 ? ROMAN[i + 1] : '✓'])], ENCH_DEF[k] ?? max)}</div>`).join('')}</div>
    <div class="row">${check(t('allow steps of 40+ levels (creative only)'), 'creative', false)}</div>
    <div data-out></div>
    <p class="hint">${t('assumes one enchanted book per enchantment. anvil costs grow with every use, so the order matters — the plan below is the cheapest possible.')}</p>`,
  run(c) {
    const gear = GEAR[c.raw('gear')] ? c.raw('gear') : 'sword', [gname, list] = GEAR[gear], ok = new Set(list);
    c.root.querySelectorAll('[data-ench]').forEach(el => { el.hidden = !ok.has(el.dataset.ench); });
    const prior = clamp(Math.floor(c.v('prior')) || 0, 0, 10);
    const books = list.map(k => ({ k, l: +c.raw('e_' + k) || 0 })).filter(b => b.l > 0).map(b => ({ ...b, v: b.l * ENCH[b.k][2] }));
    if (!books.length) return c.out(nothing(t('pick at least one enchantment')));
    const clash = EXCL.map(g => books.filter(b => g.includes(b.k))).filter(g => g.length > 1);
    if (clash.length) return c.out(result(`<div class="label">${t('these enchantments cannot go on the same item')}</div><div class="big">${clash.map(g => g.map(b => esc(t(ENCH[b.k][0]))).join(' + ')).join(' · ')}</div>`));
    if (books.length > 10) return c.out(nothing(t('too many books at once')));
    const creative = c.on('creative');
    let plan = anvilPlan(books, prior, creative ? Infinity : 40), tooExp = false;
    if (!plan) { plan = anvilPlan(books, prior, Infinity); tooExp = true; }
    const label = m => books.filter((_, i) => m >> i & 1).map(b => enchName(b.k, b.l)).join(', ');
    const itemName = esc(t(gear === 'other' ? 'item' : gear.replace('_', ' ')));
    const levels = plan.steps.map(s => s.cost), maxStep = Math.max(...levels);
    const xpPts = levels.reduce((a, l) => a + xpAt(l), 0);
    c.out(result(`<div class="label">${t('{0} steps on the anvil', plan.steps.length)}</div>
      <div class="big">${t('{0} levels in total', fmt(plan.total))}</div>
      <div class="stats">${stat(fmt(plan.total), t('levels'))}${stat(fmt(maxStep), t('most expensive step'))}${stat(fmt(xpPts), t('xp points if you start each step at that level'))}${stat(fmt(plan.work), t('anvil uses on the finished item'))}</div>
      ${tooExp ? `<p class="warn">${t('too expensive! in survival at least one step costs 40 levels or more. drop an enchantment, or apply some with an enchanting table first.')}</p>` : ''}`)
      + `<ol class="steps">${plan.steps.map(s => `<li class="${!creative && s.cost >= 40 ? 'bad' : ''}"><div class="anv">
          <span class="side">${s.book ? itemImg('Enchanted Book', { cls: 'px tree-ico' }) : itemImg(gname, { cls: 'px tree-ico' })}<span>${s.book ? `${t('book')}: ${label(s.left)}` : `${itemName}${s.left ? ` (${label(s.left)})` : ''}`}</span></span>
          <span class="plus">+</span>
          <span class="side">${itemImg('Enchanted Book', { cls: 'px tree-ico' })}<span>${t('book')}: ${label(s.right)}</span></span></div>
          <b class="cost">${plural(s.cost, 'level')}</b></li>`).join('')}</ol>`);
  },
});

const TUNITS = [['t', 'game ticks', 1], ['rt', 'redstone ticks', 2], ['s', 'seconds', 20], ['m', 'minutes', 1200], ['h', 'hours', 72000], ['d', 'mc days', 24000]];
tool({
  id: 'ticks', cat: 'world', name: 'tick converter', ico: 'clock', color: '#607d8b',
  desc: 'convert game ticks, redstone ticks, real time and minecraft days.',
  html: () => `<div class="fields">${field(t('amount'), 'amt', '6000', { text: true })}</div>
    <div class="row">${seg(t('unit'), 'unit', TUNITS.map(([k, n]) => [k, t(n)]), 't')}</div><div data-out></div>`,
  run(c) {
    const u = TUNITS.find(x => x[0] === c.raw('unit')) || TUNITS[0], ticks = c.v('amt') * u[2];
    if (!Number.isFinite(ticks)) return c.out(nothing());
    const tod = ((ticks % 24000) + 24000) % 24000, clock = (tod / 1000 + 6) % 24, hh = Math.floor(clock), mm = Math.floor((clock - hh) * 60);
    c.out(result(`<div class="label">${t('at 20 ticks per second')}</div><div class="big">${fmtTime(ticks / 20)} ${muted('·')} ${t('{0} ticks', fmt(ticks))}</div>
      <div class="stats">${TUNITS.map(([, n, m]) => stat(fmt(ticks / m, 3), t(n))).join('')}${stat(fmt(ticks / 8, 2), t('repeater max delays (4rt)'))}${stat(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, t('in-game clock (/time set {0})', Math.round(tod)))}</div>`));
  },
});

const FUEL = [['coal', 'coal / charcoal', 8], ['block', 'block of coal', 80], ['lava', 'lava bucket', 100], ['blaze', 'blaze rod', 12], ['kelp', 'dried kelp block', 20], ['plank', 'planks / logs', 1.5], ['stick', 'stick', 0.5], ['bamboo', 'bamboo', 0.25]];
tool({
  id: 'smelt', cat: 'world', name: 'smelting & fuel', ico: 'flame', color: '#f39c12',
  desc: 'time to smelt a batch across several furnaces, and how much fuel to bring.',
  html: () => `<div class="fields">${field(t('items to smelt'), 'n', '20st', { text: true })}${field(t('furnaces in parallel'), 'f', '8')}${sel(t('fuel'), 'fuel', FUEL.map(([k, n, v]) => [k, `${t(n)} (${fmt(v)})`]), 'coal')}</div>
    <div class="row">${seg(t('furnace type'), 'type', [['10', t('furnace')], ['5', t('blast furnace / smoker')]], '10')}</div><div data-out></div>`,
  run(c) {
    const n = Math.round(c.v('n')), f = Math.max(1, Math.round(c.v('f') || 1)), sec = +c.raw('type') || 10, fu = FUEL.find(x => x[0] === c.raw('fuel')) || FUEL[0];
    if (!(n > 0)) return c.out(nothing());
    const per = Math.ceil(n / f), fuelPer = Math.ceil(per / fu[2]), fuel = fuelPer * Math.min(f, n);
    c.out(result(`<div class="label">${t('with {0} furnace(s)', f)}</div><div class="big">${fmtTime(per * sec)}</div>
      <div class="stats">${stat(fmtTime(per * sec), t('total time'), String(per * sec))}${stat(fmt(per), t('items per furnace'))}${stat(fmt(fuel), t('{0} needed', t(fu[1])))}${stat(fmt(fuelPer), t('fuel per furnace'))}${stat(fmtTime(n * sec), t('with one furnace'))}</div>
      <p class="hint">${t('each fuel smelts the same number of items in every furnace type; blast furnaces and smokers just burn it twice as fast.')}</p>`));
  },
});

const BEACON = [['iron', 'iron blocks', 'ingots'], ['gold', 'gold blocks', 'ingots'], ['emerald', 'emerald blocks', 'emeralds'], ['diamond', 'diamond blocks', 'diamonds'], ['netherite', 'netherite blocks', 'ingots']];
const EFFECTS = ['speed, haste', 'resistance, jump boost', 'strength', 'regeneration + level ii'];
tool({
  id: 'beacon', cat: 'world', name: 'beacon pyramid', ico: 'pyramid', color: '#00acc1',
  desc: 'blocks (and ingots) needed for each beacon tier.',
  html: () => `<div class="row" style="margin-top:0">${seg(t('tier'), 'tier', [1, 2, 3, 4].map(n => [n, t('tier {0}', n)]), 4)}</div>
    <div class="fields" style="margin-top:14px">${sel(t('material'), 'mat', BEACON.map(([k, n]) => [k, t(n)]), 'iron')}</div><div data-out></div>`,
  run(c) {
    const tier = +c.raw('tier') || 4, m = BEACON.find(x => x[0] === c.raw('mat')) || BEACON[0];
    const layers = [...Array(tier).keys()].map(i => (2 * (i + 1) + 1) ** 2), blocks = layers.reduce((a, b) => a + b, 0);
    c.out(result(`<div class="label">${t('tier {0} beacon', tier)}</div><div class="big">${fmt(blocks)} ${muted('×')} ${t(m[1])}</div>
      <div class="bars">${layers.slice().reverse().map((b, i) => `<div class="b"><span>${t('layer {0}', i + 1)}</span><div style="display:flex;justify-content:center"><div class="meter" style="margin:0;width:${b / 81 * 100}%"><i style="width:100%;background:var(--accent)"></i></div></div><span>${b}</span></div>`).join('')}</div>
      <div class="stats">${stat(fmt(blocks), t('blocks'))}${stat(fmt(blocks * 9), t(m[2]))}${stat(bdText(bd(blocks, 64)), t('blocks as stacks'))}${stat(t(EFFECTS[tier - 1]), t('unlocks'))}</div>`));
  },
});

tool({
  id: 'circle', cat: 'world', name: 'circle generator', ico: 'circle', color: '#8e44ad',
  desc: 'pixel circles for builds — filled or outline, with block counts per row.',
  html: () => `<div class="fields">${field(t('diameter (blocks)'), 'd', '21')}</div>
    <div class="row">${seg(t('style'), 'mode', [['outline', t('outline')], ['thick', t('thick outline')], ['filled', t('filled')]], 'outline')}</div><div data-out></div>`,
  run(c) {
    const d = Math.round(c.v('d'));
    if (!(d >= 1 && d <= 256)) return c.out(nothing(t('pick a diameter from 1 to 256')));
    const mode = c.raw('mode'), r = d / 2, inside = (x, y) => (x + .5 - r) ** 2 + (y + .5 - r) ** 2 <= r * r + r * 0.15;
    const g = [...Array(d)].map((_, y) => [...Array(d)].map((_, x) => inside(x, y)));
    const edge = (x, y) => g[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !g[y + b]?.[x + a]);
    const edge8 = (x, y) => g[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([a, b]) => !g[y + b]?.[x + a]);
    const on = g.map((row, y) => row.map((v, x) => mode === 'filled' ? v : mode === 'thick' ? edge8(x, y) || edge(x, y) : edge(x, y)));
    const count = on.flat().filter(Boolean).length, widths = g.slice(0, Math.ceil(d / 2)).map(row => row.filter(Boolean).length);
    c.out(result(`<div class="label">${d}×${d} ${mode === 'filled' ? t('disc') : t('ring')}</div><div class="big">${plural(count, 'block')}</div>
      <div class="stats">${stat(fmt(count), t('blocks'))}${stat(bdText(bd(count, 64)), t('as stacks'))}${stat(d % 2 ? t('single block') : '2×2', t('center'))}</div>
      <div class="canvas-wrap"><canvas width="10" height="10" aria-label="${t('circle preview')}"></canvas></div>
      <p class="hint">${t('row widths from the top: {0}', widths.join(', '))}</p>`));
    const cv = $('canvas', c.root), wrap = cv.parentElement, css = getComputedStyle(document.documentElement);
    const cell = Math.max(3, Math.floor(Math.min(wrap.clientWidth - 24, 560) / d)), size = cell * d, dpr = window.devicePixelRatio || 1;
    cv.width = size * dpr; cv.height = size * dpr; cv.style.width = cv.style.height = size + 'px';
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    x.fillStyle = css.getPropertyValue('--btn'); x.fillRect(0, 0, size, size);
    on.forEach((row, yy) => row.forEach((v, xx) => { if (v) { x.fillStyle = css.getPropertyValue('--accent'); x.fillRect(xx * cell, yy * cell, cell, cell); } }));
    if (cell >= 6) { x.strokeStyle = css.getPropertyValue('--stroke'); x.lineWidth = 1; for (let i = 0; i <= d; i++) { x.beginPath(); x.moveTo(i * cell + .5, 0); x.lineTo(i * cell + .5, size); x.moveTo(0, i * cell + .5); x.lineTo(size, i * cell + .5); x.stroke(); } }
    x.strokeStyle = css.getPropertyValue('--muted'); x.globalAlpha = .5; x.beginPath(); x.moveTo(size / 2, 0); x.lineTo(size / 2, size); x.moveTo(0, size / 2); x.lineTo(size, size / 2); x.stroke();
  },
});

/* ================= tool mounting ================= */
const UNDO = new Map();
let undoCtl = null;
const undoBtn = () => { const b = $('#undo'); if (b) b.disabled = !(undoCtl && undoCtl.depth()); };
const undoButton = () => `<button type="button" class="btn small undo-btn" id="undo" data-nosnap disabled title="${t('undo')} (ctrl+z)">${icon('undo')} ${t('undo')}</button>`;
function mountTool(tl, root) {
  const saved = store.get('t:' + tl.id, {});
  const c = {
    root, t: tl,
    rows: store.get('t:' + tl.id + ':rows', {}),
    raw: n => { const el = $(`[name="${n}"]`, root); if (!el) return ''; return el.value.trim() === '' && el.placeholder ? el.placeholder : el.value; },
    on: n => !!$(`[name="${n}"]`, root)?.checked,
    stack: () => +c.raw('size') || settings.stack || 64,
    v: n => num(c.raw(n), c.stack()),
    out: html => { $('[data-out]', root).innerHTML = html; },
    saveRows: () => store.set('t:' + tl.id + ':rows', c.rows),
    update: () => { try { tl.run(c); } catch (e) { console.error(e); c.out(nothing(t('something went wrong with these inputs'))); } },
  };
  root.innerHTML = tl.html();
  for (const [k, v] of Object.entries(saved)) {
    const el = $(`[name="${k}"]`, root); if (!el) continue;
    if (el.type === 'checkbox') el.checked = !!v; else if (el.type === 'hidden' || v !== el.placeholder) el.value = v;
    $(`.seg[data-name="${k}"]`, root)?.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.v === String(v)));
  }
  const persist = () => { const o = {}; root.querySelectorAll('[name]').forEach(el => { o[el.name] = el.type === 'checkbox' ? el.checked : el.value; }); store.set('t:' + tl.id, o); };
  /* undo: snapshot the saved state at the start of each burst of edits */
  const sk = 't:' + tl.id, snapNow = () => JSON.stringify([store.get(sk, {}), store.get(sk + ':rows', {}), store.get(sk + ':have', null)]);
  const hist = UNDO.get(tl.id) || []; UNDO.set(tl.id, hist);
  let lastSnap = 0;
  const snap = () => {
    const now = Date.now(), quiet = now - lastSnap > 800; lastSnap = now;
    if (!quiet) return;
    const s = snapNow(); if (hist[hist.length - 1] !== s) { hist.push(s); if (hist.length > 60) hist.shift(); }
    undoBtn();
  };
  root.addEventListener('input', snap, true);
  root.addEventListener('change', e => { if (e.target.closest('[data-have]')) snap(); }, true);
  root.addEventListener('click', e => { if (e.target.closest('button:not([data-nosnap]), .seg button')) snap(); }, true);
  undoCtl = {
    depth: () => hist.length,
    undo: () => {
      let s = hist.pop(); if (s === snapNow()) s = hist.pop();
      if (!s) return undoBtn();
      const [v, r, h] = JSON.parse(s); store.set(sk, v); store.set(sk + ':rows', r); if (h !== null) store.set(sk + ':have', h);
      const y = content.scrollTop; route(); content.scrollTop = y; toast(t('undone'));
    },
  };
  tl.mount?.(c);
  root.addEventListener('input', e => {
    if (e.target.name) persist();
    if (e.target.closest('[data-have], [data-noupdate-input]')) return;
    c.update();
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('.seg button');
    if (b) {
      const s = b.closest('.seg'), inp = $(`input[name="${s.dataset.name}"]`, root);
      inp.value = b.dataset.v; s.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
      persist(); c.update(); return;
    }
    const st = e.target.closest('.stat'); if (st) copy(st.dataset.copy);
  });
  c.update();
}

/* ================= pages ================= */
const content = $('#content');
const narrow = () => matchMedia('(max-width: 760px)').matches;
const TABS = [['', 'home', 'home'], ['storage', 'storage', 'box'], ['create', 'create', 'cog'], ['world', 'world', 'globe'], ['counter', 'counter', 'tally']];
const tabLabel = n => (DICT[lang] && DICT[lang]['tab:' + n]) || t(n);
function sidebar(active) {
  $('#sidebar').innerHTML = `<a class="logo" href="#" aria-label="${t('brass home')}">${cogLogo('var(--side)')}</a>`
    + TABS.map(([h, n, i]) => `<a class="tab ${active === (h || 'home') ? 'active' : ''}" href="#${h}">${pix(h || 'home')}<span>${tabLabel(n)}</span></a>`).join('')
    + `<div class="spacer"></div>`
    + [['prefs', 'settings', 'sliders'], ['about', 'about', 'info']].map(([h, n, i]) => `<a class="tab ${active === h ? 'active' : ''}" href="#${h}">${pix(n)}<span>${tabLabel(n)}</span></a>`).join('');
}
const solo = (sprite, color, title, sub, body, extra = '') => `<div class="page solo" style="grid-template-columns:minmax(0,1fr)"><section class="panel" ${sprite === 'counter' ? 'style="max-width:1100px"' : ''}>
  <div class="panel-head">${ico(sprite, color)}<div><h1>${title}</h1><p>${sub}</p></div>${extra}</div>${body}</section></div>`;

function renderHome() {
  const f = store.get('homefilter', 'all');
  content.innerHTML = `<div class="home">
    <div class="wordmark">${cogLogo('var(--sheet)')}brass</div>
    <p class="tagline">${t('calculators & helpers for minecraft and create')}</p>
    <label class="searchbar">${icon('search')}<input id="q" placeholder="${t('what do you need to work out?')}" autocomplete="off" spellcheck="false"><kbd>/</kbd></label>
    <div class="seg" id="cf">${[['all', t('all')], ...Object.keys(CATS).map(k => [k, t(k)])].map(([v, l]) => `<button type="button" data-v="${v}" class="${v === f ? 'active' : ''}">${l}</button>`).join('')}</div>
    <div class="grid" id="res"></div>
    <div class="fineprint">${t('not an official minecraft product. not approved by or associated with mojang, microsoft or the create team.')}</div></div>`;
  let cat = f;
  const draw = () => {
    const q = $('#q').value.trim().toLowerCase();
    const hay = x => [x.name, x.desc, x.cat, t(x.name), t(x.desc), t(x.cat)].join(' ').toLowerCase();
    const list = TOOLS.filter(x => (cat === 'all' || x.cat === cat) && (!q || hay(x).includes(q)));
    const counterHay = ['counter tally count', t('counters'), t('tally anything — mobs, trades, blocks mined — with stack-aware buttons.')].join(' ').toLowerCase();
    $('#res').innerHTML = (list.map(x => `<a class="card" href="${toolUrl(x)}">${toolIco(x)}<span><b>${t(x.name)}</b><small>${t(x.desc)}</small><span class="tag">${t(x.cat)}</span></span></a>`).join('')
      + ((!q || counterHay.includes(q)) && cat === 'all' ? `<a class="card" href="#counter">${ico('counter', '#8a8a8a')}<span><b>${t('counters')}</b><small>${t('tally anything — mobs, trades, blocks mined — with stack-aware buttons.')}</small><span class="tag">${t('counter')}</span></span></a>` : ''))
      || `<div class="empty">${t('no tools match “{0}”', esc(q))}</div>`;
  };
  $('#q').addEventListener('input', draw);
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('#res a'); if (a) location.hash = a.getAttribute('href'); } });
  $('#cf').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.v; store.set('homefilter', cat); $('#cf').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b)); draw(); });
  draw();
  if (!narrow()) $('#q').focus({ preventScroll: true });
}

function renderCat(key, id) {
  const cat = CATS[key], list = TOOLS.filter(x => x.cat === key);
  let tl = list.find(x => x.id === id);
  if (!tl && !narrow()) tl = list.find(x => x.id === store.get('last:' + key)) || list[0];
  if (tl) store.set('last:' + key, tl.id);
  content.innerHTML = `<div class="page ${id && tl ? 'has-tool' : ''}">
    <nav class="subnav"><h2>${t(cat.name)}</h2><p>${t(cat.desc)}</p>
      ${list.map(x => `<a class="navitem ${x === tl ? 'active' : ''}" href="${toolUrl(x)}">${toolIco(x)}<span>${t(x.name)}</span></a>`).join('')}</nav>
    <section class="panel">${tl ? `<a class="btn small back" href="#${key}">${icon('back')} ${t(cat.name)}</a>
      <div class="panel-head">${toolIco(tl)}<div><h1>${t(tl.name)}</h1><p>${t(tl.desc)}</p></div>${undoButton()}</div><div id="tool"></div>` : ''}</section></div>`;
  if (tl) { mountTool(tl, $('#tool')); $('#undo').onclick = () => undoCtl?.undo(); undoBtn(); }
}

function renderCounter() {
  const list = store.get('counters', [{ name: t('diamonds'), n: 0, size: 64 }, { name: t('villager trades'), n: 0, size: 64 }]);
  const save = () => store.set('counters', list);
  const keep = () => { COUNTER_UNDO.push(JSON.stringify(list)); if (COUNTER_UNDO.length > 100) COUNTER_UNDO.shift(); undoBtn(); };
  undoCtl = { depth: () => COUNTER_UNDO.length, undo: () => { const s = COUNTER_UNDO.pop(); if (!s) return; list.splice(0, list.length, ...JSON.parse(s)); save(); draw(); undoBtn(); toast(t('undone')); } };
  content.innerHTML = solo('counter', '#8a8a8a', t('counters'), t('tap the number to add one. everything is saved in this browser.'),
    `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn accent" id="addc">${icon('plus')} ${t('new counter')}</button><button class="btn" id="resetall">${icon('reset')} ${t('reset all to 0')}</button></div>
    <div class="counters" id="cl"></div>`, undoButton());
  $('#undo').onclick = () => undoCtl?.undo();
  const card = (c, i) => `<div class="counter" data-i="${i}">
    <div class="top"><input data-name value="${esc(c.name)}" aria-label="${t('counter name')}" placeholder="${t('name')}"><button class="icon-btn" data-act="del" aria-label="${t('delete counter')}">${icon('trash')}</button></div>
    <div class="count" data-act="+1" title="${t('click to add 1')}">${fmt(c.n)}</div>
    <div class="sub">${c.size > 1 && Math.abs(c.n) >= c.size ? bdText(bd(Math.abs(c.n), c.size)) : '&nbsp;'}</div>
    <div class="btns"><button class="btn" data-act="-st">−${c.size}</button><button class="btn" data-act="-1">−1</button><button class="btn plus" data-act="+1">+1</button><button class="btn" data-act="+st">+${c.size}</button></div>
    <div class="foot"><button class="btn small" data-act="+sh">${t('+1 shulker')}</button><button class="btn small" data-act="zero">${t('reset')}</button><span style="flex:1"></span>
      <select data-size aria-label="${t('stack size')}">${[64, 16, 1].map(s => `<option value="${s}" ${s === c.size ? 'selected' : ''}>${t('stacks of {0}', s)}</option>`).join('')}</select></div></div>`;
  const draw = () => { $('#cl').innerHTML = list.map(card).join('') || `<div class="empty">${t('no counters yet')}</div>`; };
  $('#cl').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const i = +b.closest('[data-i]').dataset.i, c = list[i], a = b.dataset.act;
    keep();
    if (a === 'del') list.splice(i, 1);
    else if (a === 'zero') c.n = 0;
    else c.n += { '+1': 1, '-1': -1, '+st': c.size, '-st': -c.size, '+sh': c.size * 27 }[a] || 0;
    save(); draw();
  });
  $('#cl').addEventListener('input', e => {
    const i = +e.target.closest('[data-i]')?.dataset.i; if (Number.isNaN(i)) return;
    if (e.target.matches('[data-name]')) list[i].name = e.target.value;
    if (e.target.matches('[data-size]')) { keep(); list[i].size = +e.target.value; save(); draw(); return; }
    save();
  });
  $('#addc').onclick = () => { keep(); list.push({ name: t('counter {0}', list.length + 1), n: 0, size: settings.stack }); save(); draw(); $('#cl .counter:last-child input').select(); };
  $('#resetall').onclick = () => { keep(); list.forEach(c => { c.n = 0; }); save(); draw(); toast(t('all counters reset')); };
  draw(); undoBtn();
}
const COUNTER_UNDO = [];

function renderPrefs() {
  const segH = (name, opts, val) => `<div class="seg" data-pref="${name}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${String(v) === String(val) ? 'active' : ''}">${l}</button>`).join('')}</div>`;
  const dot = k => `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${ACCENTS[k][0]};margin-right:7px"></span>`;
  content.innerHTML = solo('settings', '#d0342c', t('settings'), t('saved in this browser only.'), `
    <div class="section"><h3>${t('language')}</h3><p>${t('auto follows your browser language.')}</p>${segH('lang', [['auto', t('auto')], ['en', 'english'], ['ru', 'русский']], settings.lang)}</div>
    <div class="section"><h3>${t('theme')}</h3><p>${t('auto follows your system.')}</p>${segH('theme', [['auto', t('auto')], ['light', t('light')], ['dark', t('dark')]], settings.theme)}</div>
    <div class="section"><h3>${t('accent')}</h3><p>${t('pick your favourite create material.')}</p>${segH('accent', Object.keys(ACCENTS).map(k => [k, dot(k) + t(k)]), settings.accent)}</div>
    <div class="section"><h3>${t('default stack size')}</h3><p>${t('used by tools and new counters unless you pick another.')}</p>${segH('stack', [[64, '64'], [16, '16'], [1, '1']], settings.stack)}</div>
    <div class="section"><h3>${t('data')}</h3><p>${t('forget every saved input, row and counter.')}</p><button class="btn danger" id="wipe">${icon('trash')} ${t('clear saved data')}</button><span id="wipeq" hidden style="margin-left:10px">${t('sure?')} <button class="btn small danger" id="wipey">${t('yes, clear')}</button> <button class="btn small" id="wipen">${t('cancel')}</button></span></div>`);
  content.querySelectorAll('[data-pref]').forEach(s => s.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = s.dataset.pref; settings[k] = k === 'stack' ? +b.dataset.v : b.dataset.v;
    s.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b)); saveSettings();
    if (k === 'lang') { setLang(); route(); }
  }));
  $('#wipe').onclick = () => { $('#wipeq').hidden = false; };
  $('#wipen').onclick = () => { $('#wipeq').hidden = true; };
  $('#wipey').onclick = () => { store.clear(); Object.assign(settings, DEFAULTS); applyTheme(); setLang(); route(); toast(t('saved data cleared')); };
}

function renderAbout() {
  content.innerHTML = `<div class="page solo" style="grid-template-columns:minmax(0,1fr)"><section class="panel">
    <div class="panel-head">${ico('about', '#d0342c')}<div><h1>${t('about brass')}</h1><p>${t('a small toolbox for block game maths.')}</p></div></div>
    <div class="prose">
      <p>${t('brass is a set of quick calculators for minecraft and the create mod: stacks and shulkers, splitting loot, storage plans, counters, stress, gearing, boilers, fluids, sequenced assembly, trains and more.')}</p>
      <p>${t('no accounts, no ads, no tracking. everything runs in your browser and your inputs are remembered locally so tools open where you left off.')}</p>
      <p>${t('tips: press <code>/</code> to search on the home page · every number in a result can be clicked to copy it · amount fields understand math and units like <code>2sh + 5st</code>.')}</p>
      <p class="muted">${t('create values come from the default config and may differ on servers or modpacks. vanilla speeds and rates are typical values for java edition.')}</p>
      <p class="muted">${t('not an official minecraft product. not approved by or associated with mojang, microsoft, or the creators of create.')}</p>
    </div></section></div>`;
}

function setLang() {
  lang = pickLang();
  document.documentElement.lang = lang;
}
function route() {
  undoCtl = null;
  const h = decodeURIComponent(location.hash.slice(1));
  const [a, ...rest] = h.split('-'), b = rest.join('-');
  const tabKey = CATS[a] ? a : ['counter', 'prefs', 'about'].includes(h) ? h : 'home';
  sidebar(tabKey);
  content.scrollTop = 0;
  if (CATS[a]) return renderCat(a, b);
  if (h === 'counter') return renderCounter();
  if (h === 'prefs') return renderPrefs();
  if (h === 'about') return renderAbout();
  renderHome();
}
addEventListener('hashchange', route);
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !e.target.closest?.('input:not([type=checkbox]), textarea, select')) { e.preventDefault(); undoCtl?.undo(); return; }
  if ((e.key === '/' || e.code === 'Slash') && !e.target.closest('input, select, textarea')) { e.preventDefault(); if (location.hash && location.hash !== '#') location.hash = ''; setTimeout(() => $('#q')?.focus(), 0); }
});
let lastNarrow = narrow();
addEventListener('resize', () => { if (narrow() !== lastNarrow) { lastNarrow = narrow(); route(); } });
setLang();
route();
}
