/* brass pixel icons: original 16×16 block-game-style sprites drawn in code.
   BrassIcons.get(name) → data URL of a UI sprite
   BrassIcons.material(itemName) → data URL of a guessed block/item icon
   BrassIcons.color(itemName) → representative colour for an item */
window.BrassIcons = (() => {
'use strict';
const PAL = {
  k: '#1a1a1a', w: '#ffffff', l: '#d9d9d9', g: '#a0a0a0', d: '#616161',
  b: '#5b3d22', n: '#8f6236', y: '#b9844f',
  o: '#e3b04b', O: '#a87526', Y: '#ffe39a',
  r: '#d0342c', R: '#7e1d18', e: '#52a43a', E: '#2f6b25',
  u: '#3d7fe0', U: '#234e94', c: '#8fdcf0', p: '#a052d8', P: '#5e2a8c', m: '#d593ff',
  f: '#ff8a1f', F: '#ffd23f', q: '#f3eee0', Q: '#c9c0a6', s: '#c4ccd1', S: '#7e878c',
  t: '#2bb3a0', T: '#0e5c55', v: '#b6ff5a', V: '#3fae2a',
};
const cache = new Map();
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let z = Math.imul(a ^ (a >>> 15), 1 | a); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; }; }
const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rgb = hex => { const v = parseInt(hex.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
function shade(hex, f) {
  const c = v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)));
  const [r, g, b] = rgb(hex); return '#' + [c(r), c(g), c(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

/* ---------- flat sprites from pixel grids ---------- */
function grid(rows, over = {}) {
  const [c, x] = mk(16, 16);
  rows.forEach((row, j) => [...row.padEnd(16, '.').slice(0, 16)].forEach((ch, i) => {
    const col = over[ch] ?? PAL[ch];
    if (ch !== '.' && col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); }
  }));
  return c;
}
const G = {
  bed: ['', '', '', '', 'kk', 'kqk.kkkkkkkkkkkk', 'kqqkrrrrrrrrrrrk', 'kqqkrrrrrrrrrrRk', 'kkkkkkkkkkkkkkkk', 'knyyyyyyyyyyyynk', 'knbbbbbbbbbbbbnk', 'kbk..........kbk', 'kkk..........kkk'],
  cog: ['......kkkk', '......kook', '..kk..kook..kk', '..kokkkookkkok', '..kooooooooook', '...kooOOOOook', 'kkkkooOkkOookkkk', 'kooooOk..kOooook', 'kooooOk..kOooook', 'kkkkooOkkOookkkk', '...kooOOOOook', '..kooooooooook', '..kokkkookkkok', '..kk..kook..kk', '......kook', '......kkkk'],
  tally: ['', '...kkkkkkkkkk', '...kqqqqqqqqkk', '...kqqqqqqqqqk', '...kqdqdqdqdqk', '...kqdqdqdqdqk', '...kqdqdqdqdqk', '...krrrrrrrrrk', '...kqdqdqdqdqk', '...kqdqdqdqdqk', '...kqqqqqqqqqk', '...kqQQQQQQqqk', '...kqqqqqqqqqk', '...kqQQQQqqqqk', '...kkkkkkkkkkk'],
  torch: ['', '......kkkk', '......krrk', '.....krFFrk', '.....krFrrk', '......krrk', '......kbnk', '......kbnk', '......kbnk', '......kbnk', '......kbnk', '......kbnk', '......kbnk', '......kkkk'],
  book: ['', '..kkkkkkkkkkk', '..kRrrrrrrrrrk', '..kRrYYYYYYrrk', '..kRrrrrrrrrrk', '..kRrrYYYYrrrk', '..kRrrrrrrrrrk', '..kRrrrrrrrrrk', '..kRrrrrrrrrrk', '..kRrrrrrrrrrk', '..kRrrrrrrrrrk', '..kRqqqqqqqqqk', '..kRQqQqQqQqQk', '..kkkkkkkkkkkk'],
  bundle: ['', '......kkkk', '.....kyyyyk', '......kbbk', '.....kkkkkk', '....knnnnnnk', '...knyynnnnnk', '..knyynnnnnnnk', '..knynnnnnnnnk', '..knnnnnnnnnnk', '..knnnnnnnnnbk', '..kbnnnnnnnbbk', '...kbbbbbbbbk', '....kkkkkkkk'],
  list: ['', '..kkkkkkkkkkk', '..kqqqqqqqqqkk', '..kqddqddddqqk', '..kqqqqqqqqqqk', '..kqeeqddddqqk', '..kqqqqqqqqqqk', '..kquuqddddqqk', '..kqqqqqqqqqqk', '..kqrrqdddqqqk', '..kqqqqqqqqqqk', '..kqooqddddqqk', '..kqqqqqqqqqqk', '..kkkkkkkkkkkk'],
  gauge: ['', '.....kkkkkk', '...kkqqqqqqkk', '..kqqdqqqqdqqk', '..kqqqqqqqqqqk', '.kqdqqqqqqqrqdk', '.kqqqqqqqqrqqqk', '.kqqqqqqqrqqqqk', '.kqqqqqqkqqqqqk', '.kqdqqqqqqqqqdk', '..kqqqqqqqqqqk', '..kqqqqqqqqqqk', '...kkoooooOkk', '.....kkkkkk'],
  flame: ['', '.......k', '......kFk', '......kFk..k', '.....kFFfk.kk', '.....kFffkkfk', '....kFffffffk', '...kkFfffrffk', '...kFffrrrffFk', '..kFffrrRrrffk', '..kFfrrRRRrrfk', '..kFfrRRRRRrfk', '...kfrRRRRRfk', '....kkkkkkkk'],
  bucket: ['', '', '...kkkkkkkkkk', '..kSssssssssSk', '..kSuucuuuuuSk', '..kSuuuuuucuSk', '..kSUuuuuuuUSk', '...kSssssssSk', '...kSssssssSk', '...kSssssssSk', '....kSssssSk', '....kSssssSk', '.....kkkkkk'],
  cart: ['', '', '', '.kkkkkkkkkkkkkk', '.ksssssssssssSk', '.kSkkkkkkkkkkSk', '.kSssssssssssSk', '.kSssssssssssSk', '..kSSSSSSSSSSk', '..kkkkkkkkkkkk', '...kddk..kddk', '...kddk..kddk', '....kk....kk'],
  compass: ['', '.....kkkkkk', '...kksssssskk', '..ksSqqqqqqSsk', '..kSqqqqrqqqSk', '.ksqqqqqrqqqqsk', '.ksqqqqrrqqqqsk', '.ksqqqqkkqqqqsk', '.ksqqqqddqqqqsk', '.ksqqqqdqqqqqsk', '..kSqqqdqqqqSk', '..ksSqqqqqqSsk', '...kksssssskk', '.....kkkkkk'],
  orb: ['', '', '......kkkk', '....kkvvvvkk', '...kvvVvvvvvk', '...kvVvvFvvvk', '..kvvvvFFFvvvk', '..kvvvFFFFFvvk', '..kvvvvFFFvvVk', '..kvvvvvFvvVVk', '...kvvvvvvVVk', '...kVvvvvVVVk', '....kkVVVVkk', '......kkkk'],
  clock: ['', '.....kkkkkk', '...kkooooookk', '..koYuuuuuuYok', '..kouuuFuuuuok', '.koYuuuuuuuuYok', '.kouuuuuuuuuuok', '.koeeeeeeeeeeok', '.koEeeeeeeeeEok', '.koEEEEEEEEEEok', '..koEEEEEEEEok', '..koOEEEEEEOok', '...kkooooookk', '.....kkkkkk'],
  portal: ['kkkkkkkkkkkkkkkk', 'kPPPPPPPPPPPPPPk', 'kPkkkkkkkkkkkkPk', 'kPkpppmppppmpkPk', 'kPkpmppppmpppkPk', 'kPkppppmpppppkPk', 'kPkpmpppppmppkPk', 'kPkppmppmppppkPk', 'kPkpppppppmppkPk', 'kPkpmppmpppppkPk', 'kPkpppppmppmpkPk', 'kPkppmpppppppkPk', 'kPkpppmppmpppkPk', 'kPkkkkkkkkkkkkPk', 'kPPPPPPPPPPPPPPk', 'kkkkkkkkkkkkkkkk'],
  pearl: ['', '', '......kkkk', '....kkttttkk', '...kttcttttTk', '...ktccttttTk', '..kttcttttttTk', '..kttttttttTTk', '..kttttttttTTk', '..ktttttttTTTk', '...ktttttTTTk', '...kTtttTTTTk', '....kkTTTTkk', '......kkkk'],
  /* tinted item shapes: a = base, A = dark, h = highlight */
  ingot: ['', '', '', '', '.....kkkkkkk', '....khhhhhhak', '...khaaaaaaAAk', '..khaaaaaaaAAk', '.kaaaaaaaaAAk', '.kAAAAAAAAAk', '..kkkkkkkkkk'],
  nugget: ['', '', '', '', '', '', '......kkk', '.....khhak', '....khaaAAk', '....kaaAAAk', '.....kAAAk', '......kkk'],
  dust: ['', '', '', '', '', '.......k', '......kak', '.....khaAk', '....khaaaAk', '...khaaaaaAk', '..kaaaaaaaaAk', '..kAAAAAAAAAk', '...kkkkkkkkk'],
  gem: ['', '', '.....kkkkkk', '....khhhaaak', '...khhaaaaaAk', '..kkkkkkkkkkkk', '..khaaaaaaaaAk', '...khaaaaaaAk', '....khaaaaAk', '.....khaaAk', '......khAk', '.......kk'],
  rod: ['..............kk', '.............kak', '............kaAk', '...........kaAk', '..........kaAk', '.........kaAk', '........kaAk', '.......kaAk', '......kaAk', '.....kaAk', '....kaAk', '...kaAk', '..kaAk', '.kaAk', '.kAk', '..k'],
  sheet: ['', '', '', '', '...kkkkkkkkkk', '..khhhhhhhhhak', '..khaaaaaaaaAk', '..khaaaaaaaaAk', '..khaaaaaaaaAk', '..khaaaaaaaaAk', '..kaAAAAAAAAAk', '...kkkkkkkkkk'],
};

/* ---------- textures & isometric blocks ---------- */
function T(fn, seed = 1) {
  const [c, x] = mk(16, 16), r = rng(seed);
  fn((i, j, col) => { if (i < 0 || j < 0 || i > 15 || j > 15) return; x.fillStyle = col; x.fillRect(i, j, 1, 1); }, r, x);
  return c;
}
const each = f => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) f(i, j); };
const noise = (base, amt = .16) => (p, r) => each((i, j) => p(i, j, shade(base, 1 + (r() - .5) * amt * 2)));
const frame = (p, col, w = 1) => each((i, j) => { if (i < w || j < w || i > 15 - w || j > 15 - w) p(i, j, col); });
const TX = {
  noise: c => noise(c, .14),
  flat: c => noise(c, .04),
  stone: c => (p, r) => { noise(c, .1)(p, r); for (let k = 0; k < 12; k++) { const i = r() * 15 | 0, j = r() * 15 | 0; p(i, j, shade(c, .78)); p(i + 1, j, shade(c, .86)); } },
  cobble: c => (p, r) => {
    noise(c, .12)(p, r);
    [[0, 0, 6, 5], [6, 0, 10, 4], [0, 5, 5, 6], [5, 4, 7, 6], [12, 4, 4, 7], [0, 11, 8, 5], [8, 10, 8, 6]].forEach(([x0, y0, w, h]) => {
      for (let i = x0; i < x0 + w; i++) p(i, y0 + h - 1, shade(c, .6));
      for (let j = y0; j < y0 + h; j++) p(x0 + w - 1, j, shade(c, .6));
      p(x0, y0, shade(c, 1.3)); p(x0 + 1, y0, shade(c, 1.2));
    });
  },
  brick: c => (p, r) => {
    noise(c, .1)(p, r);
    each((i, j) => { const row = j >> 2; if (j % 4 === 3 || (i + (row % 2) * 4) % 8 === 7) p(i, j, shade(c, .62)); else if (j % 4 === 0) p(i, j, shade(c, 1.12)); });
  },
  plank: c => (p, r) => {
    noise(c, .07)(p, r);
    each((i, j) => { if (j % 4 === 3) p(i, j, shade(c, .7)); });
    [3, 11, 6, 14].forEach((sx, row) => { for (let y = row * 4; y < row * 4 + 3; y++) p(sx, y, shade(c, .8)); });
  },
  bark: c => (p, r) => { noise(c, .1)(p, r); each((i, j) => { if ((i + (j * 7 % 3)) % 4 === 0) p(i, j, shade(c, .7)); }); },
  rings: (bark, inner) => (p, r) => {
    noise(inner, .06)(p, r); frame(p, shade(bark, 1), 1);
    each((i, j) => { const d = Math.max(Math.abs(i - 7.5), Math.abs(j - 7.5)); if (Math.round(d) === 4 || Math.round(d) === 2) p(i, j, shade(inner, .78)); });
  },
  glass: c => (p, r, x) => {
    x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(0, 0, 16, 16);
    frame(p, shade(c, .92));
    [[3, 3], [4, 4], [4, 3], [10, 10], [11, 11], [3, 11], [12, 4]].forEach(([i, j]) => p(i, j, 'rgba(255,255,255,.75)'));
  },
  leaves: c => (p, r) => each((i, j) => { const v = r(); if (v > .12) p(i, j, shade(c, v > .8 ? 1.15 : v > .4 ? 1 : .72)); }),
  wool: c => (p, r) => { noise(c, .08)(p, r); each((i, j) => { if ((i + j * 3) % 5 === 0) p(i, j, shade(c, .9)); if ((i * 2 + j) % 7 === 0) p(i, j, shade(c, 1.08)); }); },
  ore: (base, spot) => (p, r) => { TX.stone(base)(p, r); for (let k = 0; k < 7; k++) { const i = 1 + r() * 12 | 0, j = 1 + r() * 12 | 0; p(i, j, spot); p(i + 1, j, shade(spot, .8)); p(i, j + 1, shade(spot, 1.2)); } },
  metal: c => (p, r) => {
    noise(c, .05)(p, r);
    each((i, j) => { if (i === 0 || j === 0) p(i, j, shade(c, 1.35)); else if (i === 15 || j === 15) p(i, j, shade(c, .62)); else if (i === 1 || j === 1) p(i, j, shade(c, 1.15)); });
  },
  sand: c => (p, r) => { noise(c, .09)(p, r); for (let k = 0; k < 14; k++) p(r() * 16 | 0, r() * 16 | 0, shade(c, .85)); },
};
function iso(top, left, right, h = 1) {
  const S = 64, k = S / 32, [c, x] = mk(S, S), off = (1 - h) * 15;
  const face = (tex, m, dim, crop) => {
    const [t, tx] = mk(16, 16); tx.drawImage(tex, 0, 0);
    if (dim < 1) { tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = `rgba(0,0,0,${1 - dim})`; tx.fillRect(0, 0, 16, 16); }
    x.setTransform(m[0] * k, m[1] * k, m[2] * k, m[3] * k, m[4] * k, m[5] * k);
    const sy = crop ? 16 * (1 - h) : 0, sh = crop ? 16 * h : 16;
    x.drawImage(t, 0, sy, 16, sh, -0.12, -0.12, 16.24, sh + 0.24);
  };
  face(left, [15 / 16, 7.5 / 16, 0, 15 / 16, 1, 8.5 + off], .78, true);
  face(right, [15 / 16, -7.5 / 16, 0, 15 / 16, 16, 16 + off], .6, true);
  face(top, [15 / 16, 7.5 / 16, -15 / 16, 7.5 / 16, 16, 1 + off], 1, false);
  x.setTransform(1, 0, 0, 1, 0, 0);
  return c;
}
const cube = (tex, h = 1) => iso(tex, tex, tex, h);

const boxSide = (base, edge, band) => (p, r) => { noise(base, .07)(p, r); frame(p, edge); for (let i = 0; i < 16; i++) p(i, band, edge); };
const ISO = {
  chest: () => {
    const base = '#a8742f', edge = '#3b2a14';
    const side = T(boxSide(base, edge, 5), 3);
    const front = T((p, r) => { boxSide(base, edge, 5)(p, r); for (let j = 3; j < 8; j++) for (let i = 7; i < 9; i++) p(i, j, j === 7 ? '#8a8a8a' : '#e0e0e0'); }, 3);
    const top = T((p, r) => { noise(shade(base, 1.08), .07)(p, r); frame(p, edge); }, 4);
    return iso(top, front, side);
  },
  shulker: () => {
    const base = '#9a5cc6', edge = '#4f2a6d';
    const side = T(boxSide(base, edge, 6), 5);
    const top = T((p, r) => { noise(shade(base, 1.1), .07)(p, r); frame(p, edge); each((i, j) => { if (i > 4 && i < 11 && j > 4 && j < 11) p(i, j, shade(base, .85)); }); }, 6);
    return iso(top, side, side);
  },
  grass: () => iso(T(noise('#5fa63e', .14), 7), T((p, r) => { noise('#866043', .14)(p, r); for (let i = 0; i < 16; i++) { const d = 3 + (r() * 2.2 | 0); for (let j = 0; j < d; j++) p(i, j, shade('#5fa63e', 1 + (r() - .5) * .25)); } }, 8), T((p, r) => { noise('#866043', .14)(p, r); for (let i = 0; i < 16; i++) { const d = 3 + (r() * 2.2 | 0); for (let j = 0; j < d; j++) p(i, j, shade('#5fa63e', 1 + (r() - .5) * .25)); } }, 9)),
  barrel: () => {
    const side = T((p, r) => { noise('#8a5a32', .07)(p, r); each((i, j) => { if (i % 4 === 3) p(i, j, '#5c3a1e'); if (j === 2 || j === 13) p(i, j, '#4d4d4d'); }); }, 10);
    const top = T(TX.rings('#5c3a1e', '#a87545'), 11);
    return iso(top, side, side);
  },
  craft: () => {
    const top = T((p, r) => { noise('#b4874f', .07)(p, r); frame(p, '#5c3a1e'); each((i, j) => { if ((i === 5 || i === 10 || j === 5 || j === 10) && i > 1 && i < 14 && j > 1 && j < 14) p(i, j, '#6e4826'); }); }, 12);
    const side = T((p, r) => { TX.plank('#9a6a3a')(p, r); for (let i = 0; i < 16; i++) { p(i, 0, '#5c3a1e'); p(i, 1, '#b4874f'); p(i, 2, '#5c3a1e'); } [[3, 5], [3, 6], [4, 7], [5, 8], [11, 5], [12, 5], [12, 6], [10, 6], [11, 7], [11, 8], [11, 9]].forEach(([i, j]) => p(i, j, '#4a4a4a')); }, 13);
    return iso(top, side, T(TX.plank('#9a6a3a'), 14));
  },
  furnace: () => {
    const stone = '#8b8b8b', s = T(TX.stone(stone), 15), top = T(TX.stone('#a3a3a3'), 16);
    const front = T((p, r) => { TX.stone(stone)(p, r); frame(p, '#5a5a5a'); for (let j = 8; j < 14; j++) for (let i = 4; i < 12; i++) p(i, j, j > 10 ? (r() > .4 ? '#ff8a1f' : '#ffd23f') : '#1c1c1c'); for (let i = 3; i < 13; i++) p(i, 7, '#5a5a5a'); }, 17);
    return iso(top, front, s);
  },
  tank: () => {
    const side = T((p, r) => { each((i, j) => p(i, j, j > 7 ? shade('#3d7fe0', 1 + (r() - .5) * .1) : 'rgba(170,220,240,.35)')); frame(p, '#c4743f', 2); frame(p, '#8e4a2a', 1); }, 18);
    const top = T((p, r) => { noise('#2e5d9e', .06)(p, r); frame(p, '#c4743f', 2); frame(p, '#8e4a2a', 1); }, 19);
    return iso(top, side, side);
  },
  beacon: () => {
    const side = T((p, r) => { each((i, j) => p(i, j, j > 11 ? shade('#2a1d40', 1 + (r() - .5) * .2) : 'rgba(160,235,240,.45)')); frame(p, '#d8f7fb'); for (let j = 5; j < 12; j++) for (let i = 5; i < 11; i++) p(i, j, j < 7 ? '#ffffff' : '#7ff0ea'); }, 20);
    const top = T((p, r) => { each((i, j) => p(i, j, 'rgba(160,235,240,.5)')); frame(p, '#d8f7fb'); for (let j = 5; j < 11; j++) for (let i = 5; i < 11; i++) p(i, j, '#e9fffd'); }, 21);
    return iso(top, side, side);
  },
};

/* ---------- UI registry ---------- */
const UI = {
  home: () => grid(G.bed), storage: () => ISO.chest(), create: () => grid(G.cog), world: () => ISO.grass(), counter: () => grid(G.tally),
  settings: () => grid(G.torch), about: () => grid(G.book),
  shulker: () => ISO.shulker(), bundle: () => grid(G.bundle), barrel: () => ISO.barrel(), craft: () => ISO.craft(), list: () => grid(G.list),
  gauge: () => grid(G.gauge), cog2: () => grid(G.cog, { o: PAL.s, O: PAL.S }), flame: () => grid(G.flame), tank: () => ISO.tank(), bucket: () => grid(G.bucket),
  mechanism: () => grid(G.cog, { o: '#f4d35e', O: '#b8860b' }), cart: () => grid(G.cart), portal: () => grid(G.portal), compass: () => grid(G.compass),
  orb: () => grid(G.orb), clock: () => grid(G.clock), furnace: () => ISO.furnace(), beacon: () => ISO.beacon(), pearl: () => grid(G.pearl),
};
function get(name) {
  if (!cache.has(name)) { try { cache.set(name, (UI[name] || UI.list)().toDataURL()); } catch { cache.set(name, ''); } }
  return cache.get(name);
}

/* ---------- material guessing (english + russian names) ---------- */
const DYES = [
  [/light blue|голуб/, '#58b4e0'], [/light gray|light grey|светло-сер/, '#9d9d97'], [/white|бел(?!к)/, '#e9ecec'], [/orange|оранж/, '#f07613'],
  [/magenta|пурпур/, '#bd44b3'], [/yellow|жёлт|желт/, '#f8c527'], [/lime|лайм/, '#70b919'], [/pink|розов/, '#ed8dac'], [/gray|grey|сер(?!еб)/, '#3e4447'],
  [/cyan|бирюз/, '#158991'], [/purple|фиолет/, '#792aac'], [/blue|син(?!т)/, '#35399d'], [/brown|коричн/, '#724728'], [/green|зелён|зелен/, '#546d1b'],
  [/red|красн/, '#a12722'], [/black|чёрн|черн/, '#141519'],
];
const MATS = [
  [/leaves|листв/, '#4a8f2c'], [/stone brick|каменн\S* кирпич|smooth stone|гладк\S* камен/, '#8a8a8a'], [/mossy|замшел/, '#6f7f55'],
  [/dark oak|тёмн\S* дуб|темн\S* дуб/, '#4a3420'], [/spruce|ел(ь|ов|ев)/, '#735433'], [/birch|берёз|берез/, '#d4c27f'], [/jungle|тропич/, '#b07a52'],
  [/acacia|акаци/, '#b4613a'], [/mangrove|мангр/, '#7a3a33'], [/cherry|вишн/, '#e6b3b0'], [/bamboo|бамбук/, '#c9b45a'], [/crimson|багров/, '#7a3b54'],
  [/warped|искажён|искажен/, '#2d7a73'], [/oak|дуб/, '#b08a53'], [/deepslate|глубинн|сланц/, '#4f4f57'], [/blackstone|чернокамен/, '#2e2930'],
  [/andesite|андезит/, '#8b8f8b'], [/diorite|диорит/, '#d0d0d0'], [/granite|гранит/, '#9a6a55'], [/netherite|незерит/, '#4a4246'],
  [/nether brick|незерск\S* кирпич|адск\S* кирпич/, '#3a1d22'], [/netherrack|незеррак|адский камень/, '#7a2f2f'], [/end stone|эндерняк|камень края/, '#dcdc9e'],
  [/purpur|пурпур\S* блок/, '#a979a9'], [/prismarine|призмарин/, '#5fa89a'], [/obsidian|обсидиан/, '#1e1430'], [/quartz|кварц/, '#ece6dc'],
  [/brass|латун/, '#e3b04b'], [/zinc|цинк/, '#a9c1c4'], [/copper|мед(н|ь)/, '#c46e43'], [/iron|желез/, '#d8d8d8'], [/gold|золот/, '#f4d03f'],
  [/diamond|алмаз/, '#5ee0e0'], [/emerald|изумруд/, '#3ccf6a'], [/redstone|редстоун/, '#c81e1e'], [/lapis|лазурит/, '#2a4fb5'], [/amethyst|аметист/, '#9a6ad6'],
  [/coal|угол|уголь|угольн/, '#2b2b2b'], [/sandstone|песчаник/, '#d9c98f'], [/red sand|красн\S* песок/, '#b9652e'], [/sand|песок|песч/, '#dbcf9b'],
  [/gravel|гравий/, '#8a8580'], [/clay|глин/, '#a2a7b4'], [/terracotta|терракот/, '#985e43'], [/mud|грязь|грязев/, '#5d4a3f'], [/dirt|земл/, '#866043'],
  [/snow|снег|снеж/, '#f4f8fb'], [/packed ice|плотн\S* лёд|плотн\S* лед/, '#8db4f0'], [/blue ice|син\S* лёд|син\S* лед/, '#74a8f5'], [/ice|лёд|лед(?!я)/, '#9ecbff'],
  [/slime|слиз/, '#7bc86a'], [/honey|мёд|медов/, '#f0a830'], [/glowstone|светокамен/, '#f8d070'], [/sea lantern|морск\S* фонар/, '#cfe8e0'],
  [/lantern|фонар/, '#d9a34a'], [/torch|факел/, '#f7c04a'], [/brick|кирпич/, '#985040'], [/moss|мох|мши/, '#5d7a2e'],
  [/glass|стекл/, '#bfe6f0'], [/stone|камен|камн/, '#8a8a8a'], [/cobble|булыжн/, '#7b7b7b'], [/wool|шерст/, '#e9ecec'],
];
const WOOD = /oak|spruce|birch|jungle|acacia|mangrove|cherry|bamboo|crimson|warped|дуб|ел[ьое]|берёз|берез|тропич|акаци|мангр|вишн|бамбук|багров|искаж/;
function colorOf(n) {
  for (const [re, c] of DYES) if (re.test(n) && /wool|шерст|concrete|бетон|carpet|ковёр|ковер|terracotta|терракот|glass|стекл|dye|краситель|candle|свеч|bed|кроват/.test(n)) return c;
  for (const [re, c] of MATS) if (re.test(n)) return c;
  for (const [re, c] of DYES) if (re.test(n)) return c;
  const h = hash(n) % 360; return `hsl(${h} 35% 55%)`;
}
const toHex = col => { if (col[0] === '#') return col; const [c, x] = mk(1, 1); x.fillStyle = col; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join(''); };
function kindOf(n) {
  const block = /block|блок/.test(n);
  if (/ingot|слит|alloy|сплав/.test(n)) return 'ingot';
  if (/nugget|самород/.test(n)) return 'nugget';
  if (/dust|пыль|порошок/.test(n) || /^redstone$|^редстоун$/.test(n)) return 'dust';
  if (/sheet|plate|лист(?!в)/.test(n)) return 'sheet';
  if (/stick|rod|shaft|палк|стерж|вал$/.test(n)) return 'rod';
  if (!block && /^(diamond|emerald|lapis lazuli|amethyst shard|quartz|nether quartz|алмаз|изумруд|лазурит|кварц|осколок аметиста)$/.test(n)) return 'gem';
  if (/slab|плит[аы](?![а-яё])|полублок/.test(n)) return 'slab';
  if (/glass|стекл/.test(n)) return 'glass';
  if (/leaves|листв/.test(n)) return 'leaves';
  if (/\blog\b|\bwood\b|stem|hyphae|бревн|древесин|ствол/.test(n)) return 'log';
  if (/plank|досок|доски/.test(n)) return 'plank';
  if (/wool|шерст|carpet|ковёр|ковер/.test(n)) return 'wool';
  if (/concrete|бетон/.test(n)) return 'concrete';
  if (/\bore\b|руда/.test(n)) return 'ore';
  if (/brick|tiles|кирпич|плитк/.test(n)) return 'brick';
  if (/cobble|булыжн/.test(n)) return 'cobble';
  if (/grass block|дёрн|дерн/.test(n)) return 'grass';
  if (/sand|gravel|песок|гравий|snow|снег|concrete powder|сухой бетон/.test(n)) return 'sand';
  if (block && /iron|gold|diamond|emerald|netherite|copper|lapis|redstone|coal|brass|zinc|quartz|amethyst|желез|золот|алмаз|изумруд|незерит|мед|лазурит|редстоун|угол|уголь|латун|цинк|кварц|аметист/.test(n)) return 'metal';
  if (WOOD.test(n)) return 'plank';
  return 'stone';
}
function material(name) {
  const n = String(name || '').toLowerCase().replace(/^minecraft:|^create:/, '').replace(/_/g, ' ').trim();
  const kind = kindOf(n), col = toHex(colorOf(n)), key = 'm:' + kind + col;
  if (cache.has(key)) return cache.get(key);
  const seed = hash(key);
  let c;
  const tint = shape => grid(G[shape], { a: col, A: shade(col, .65), h: shade(col, 1.35) });
  switch (kind) {
    case 'ingot': case 'nugget': case 'dust': case 'sheet': case 'rod': case 'gem': c = tint(kind); break;
    case 'slab': c = cube(T((WOOD.test(n) ? TX.plank : TX.stone)(col), seed), .5); break;
    case 'glass': c = cube(T(TX.glass(col), seed)); break;
    case 'leaves': c = cube(T(TX.leaves(col), seed)); break;
    case 'log': { const bark = T(TX.bark(shade(col, .7)), seed); c = iso(T(TX.rings(shade(col, .55), col), seed + 1), bark, bark); break; }
    case 'plank': c = cube(T(TX.plank(col), seed)); break;
    case 'wool': c = cube(T(TX.wool(col), seed)); break;
    case 'concrete': c = cube(T(TX.flat(col), seed)); break;
    case 'ore': c = cube(T(TX.ore('#8a8a8a', col), seed)); break;
    case 'brick': c = cube(T(TX.brick(col), seed)); break;
    case 'cobble': c = cube(T(TX.cobble(col), seed)); break;
    case 'grass': c = ISO.grass(); break;
    case 'sand': c = cube(T(TX.sand(col), seed)); break;
    case 'metal': c = cube(T(TX.metal(col), seed)); break;
    default: c = cube(T(TX.stone(col), seed));
  }
  let url = ''; try { url = c.toDataURL(); } catch {}
  cache.set(key, url);
  return url;
}
const color = name => toHex(colorOf(String(name || '').toLowerCase().replace(/_/g, ' ')));
return { get, material, color };
})();
