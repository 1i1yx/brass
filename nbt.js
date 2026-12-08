/* brass: read .litematic, vanilla/Create structure .nbt and Sponge .schem files in the browser
   and count the items needed to build them. BrassNBT.count(file) → Promise<{ blocks, items: [{id, ns, n}] }> */
window.BrassNBT = (() => {
'use strict';
async function bytesOf(file) {
  let buf = new Uint8Array(await file.arrayBuffer());
  if (buf[0] === 0x1f && buf[1] === 0x8b) {
    if (!('DecompressionStream' in window)) throw new Error('this browser cannot unzip schematic files');
    const stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
    buf = new Uint8Array(await new Response(stream).arrayBuffer());
  }
  return buf;
}

/* ---------- NBT (big-endian, Java edition) ---------- */
function parse(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), td = new TextDecoder();
  let o = 0;
  const str = () => { const n = dv.getUint16(o); o += 2; const s = td.decode(buf.subarray(o, o + n)); o += n; return s; };
  const read = t => {
    switch (t) {
      case 1: return dv.getInt8(o++);
      case 2: { const v = dv.getInt16(o); o += 2; return v; }
      case 3: { const v = dv.getInt32(o); o += 4; return v; }
      case 4: { const v = dv.getInt32(o) * 4294967296 + dv.getUint32(o + 4); o += 8; return v; }
      case 5: { const v = dv.getFloat32(o); o += 4; return v; }
      case 6: { const v = dv.getFloat64(o); o += 8; return v; }
      case 7: { const n = dv.getInt32(o); o += 4; const v = buf.subarray(o, o + n); o += n; return v; }
      case 8: return str();
      case 9: { const et = dv.getUint8(o++), n = dv.getInt32(o); o += 4; const a = []; for (let i = 0; i < n; i++) a.push(read(et)); return a; }
      case 10: { const obj = {}; for (;;) { const tt = dv.getUint8(o++); if (tt === 0) break; const k = str(); obj[k] = read(tt); } return obj; }
      case 11: { const n = dv.getInt32(o); o += 4; const a = new Int32Array(n); for (let i = 0; i < n; i++) { a[i] = dv.getInt32(o); o += 4; } return a; }
      case 12: { // long array → 32-bit words, low word first, so the bit stream stays in order
        const n = dv.getInt32(o); o += 4; const w = new Uint32Array(n * 2);
        for (let i = 0; i < n; i++) { w[2 * i + 1] = dv.getUint32(o); w[2 * i] = dv.getUint32(o + 4); o += 8; }
        return { words: w };
      }
      default: throw new Error('unknown NBT tag ' + t);
    }
  };
  if (dv.getUint8(o++) !== 10) throw new Error('not an NBT file');
  str();
  return read(10);
}

/* ---------- block state → item ---------- */
const SKIP = new Set(['air', 'cave_air', 'void_air', 'structure_void', 'water', 'lava', 'bubble_column', 'fire', 'soul_fire', 'piston_head', 'moving_piston',
  'nether_portal', 'end_portal', 'end_gateway', 'frosted_ice', 'light']);
const MAP = {
  redstone_wire: 'redstone', tripwire: 'string', carrots: 'carrot', potatoes: 'potato', beetroots: 'beetroot_seeds', wheat: 'wheat_seeds',
  melon_stem: 'melon_seeds', attached_melon_stem: 'melon_seeds', pumpkin_stem: 'pumpkin_seeds', attached_pumpkin_stem: 'pumpkin_seeds', cocoa: 'cocoa_beans',
  sweet_berry_bush: 'sweet_berries', cave_vines: 'glow_berries', cave_vines_plant: 'glow_berries', kelp_plant: 'kelp', bamboo_sapling: 'bamboo',
  twisting_vines_plant: 'twisting_vines', weeping_vines_plant: 'weeping_vines', tall_seagrass: 'seagrass', powder_snow: 'powder_snow_bucket',
  farmland: 'dirt', dirt_path: 'dirt', big_dripleaf_stem: 'big_dripleaf', torchflower_crop: 'torchflower_seeds', pitcher_crop: 'pitcher_pod',
  wall_torch: 'torch', soul_wall_torch: 'soul_torch', redstone_wall_torch: 'redstone_torch', water_cauldron: 'cauldron', lava_cauldron: 'cauldron', powder_snow_cauldron: 'cauldron',
};
function toItem(ns, id, props) {
  if (ns === 'minecraft' && SKIP.has(id)) return null;
  if (props.half === 'upper' || props.part === 'head') return null; // doors, tall plants, beds
  if (props.type === 'double' && /slab/.test(id)) return [[id, 2]];
  let mult = 1;
  if (props.candles) mult = +props.candles; else if (props.pickles) mult = +props.pickles; else if (props.eggs) mult = +props.eggs; else if (id === 'snow' && props.layers) mult = +props.layers;
  if (ns === 'minecraft') {
    if (MAP[id]) return [[MAP[id], mult]];
    if (id.startsWith('potted_')) return [['flower_pot', 1], [id.slice(7), 1]];
    id = id.replace(/_wall_hanging_sign$/, '_hanging_sign').replace(/_wall_(sign|banner|head|skull|fan)$/, '_$1');
  }
  return [[id, mult]];
}

function addCounts(counts, name, props, n) {
  if (!n) return;
  const [ns, id] = name.includes(':') ? name.split(':') : ['minecraft', name];
  const items = toItem(ns, id, props || {});
  if (!items) return;
  for (const [iid, m] of items) { const k = ns + ':' + iid; counts.set(k, (counts.get(k) || 0) + n * m); }
}

function litematic(root, counts) {
  let blocks = 0;
  for (const reg of Object.values(root.Regions || {})) {
    const pal = reg.BlockStatePalette || [], s = reg.Size || {};
    const vol = Math.abs((s.x || 0) * (s.y || 0) * (s.z || 0));
    const words = reg.BlockStates?.words;
    if (!words || !pal.length) continue;
    const bits = Math.max(2, Math.ceil(Math.log2(pal.length))), mask = 2 ** bits - 1, per = new Float64Array(pal.length);
    for (let i = 0; i < vol; i++) {
      const b = i * bits, wi = Math.floor(b / 32), off = b - wi * 32;
      let v = words[wi] >>> off;
      if (off + bits > 32) v |= words[wi + 1] << (32 - off);
      per[(v & mask) >>> 0]++;
    }
    pal.forEach((p, i) => { if (!/(^|:)(air|cave_air|void_air)$/.test(p.Name)) blocks += per[i]; addCounts(counts, p.Name, p.Properties, per[i]); });
  }
  return blocks;
}
function structure(root, counts) {
  const pal = root.palette || root.palettes?.[0] || [], per = new Float64Array(pal.length);
  for (const b of root.blocks || []) per[b.state]++;
  let blocks = 0;
  pal.forEach((p, i) => { if (!/(^|:)air$/.test(p.Name)) blocks += per[i]; addCounts(counts, p.Name, p.Properties, per[i]); });
  return blocks;
}
function schem(root, counts) {
  const r = root.Schematic || root, blk = r.Blocks || r, pal = blk.Palette || r.Palette, data = blk.Data || r.BlockData;
  if (!pal || !data) throw new Error('unsupported .schem layout');
  const inv = []; for (const [k, v] of Object.entries(pal)) inv[v] = k;
  const per = new Float64Array(inv.length);
  for (let i = 0; i < data.length;) { let v = 0, s = 0, byte; do { byte = data[i++]; v |= (byte & 127) << s; s += 7; } while (byte & 128); per[v]++; }
  let blocks = 0;
  inv.forEach((k, i) => {
    const m = String(k).match(/^([^[]+)(?:\[(.*)\])?$/), props = {};
    (m?.[2] || '').split(',').filter(Boolean).forEach(p => { const [a, b] = p.split('='); props[a] = b; });
    if (!/(^|:)air$/.test(m?.[1])) blocks += per[i];
    addCounts(counts, m?.[1] || k, props, per[i]);
  });
  return blocks;
}

async function count(file) {
  const root = parse(await bytesOf(file)), counts = new Map();
  let blocks;
  if (root.Regions) blocks = litematic(root, counts);
  else if (root.blocks && (root.palette || root.palettes)) blocks = structure(root, counts);
  else if (root.Schematic || root.Palette || root.BlockData) blocks = schem(root, counts);
  else throw new Error('unrecognised schematic format');
  const items = [...counts].map(([k, n]) => { const [ns, id] = k.split(':'); return { ns, id, n }; }).sort((a, b) => b.n - a.n);
  return { blocks, items };
}
return { count, parse };
})();
