/* brass: recipe data (vanilla 1.21 + Create 6 defaults) and item naming / icon helpers.
   via: how it's made; out: items per operation; in: ingredients per operation.
   c: 1 marks Create items (no minecraft.wiki icon). */
window.BrassItems = (() => {
'use strict';
const R = {
  /* ---- vanilla ---- */
  oak_planks: { out: 4, in: { oak_log: 1 } },
  stick: { out: 4, in: { oak_planks: 2 } },
  oak_slab: { out: 6, in: { oak_planks: 3 } },
  crafting_table: { out: 1, in: { oak_planks: 4 } },
  chest: { out: 1, in: { oak_planks: 8 } },
  barrel: { out: 1, in: { oak_planks: 6, oak_slab: 2 } },
  furnace: { out: 1, in: { cobblestone: 8 } },
  stone: { via: 'smelting', out: 1, in: { cobblestone: 1 } },
  smooth_stone: { via: 'smelting', out: 1, in: { stone: 1 } },
  stone_bricks: { out: 4, in: { stone: 4 } },
  glass: { via: 'smelting', out: 1, in: { sand: 1 } },
  glass_pane: { out: 16, in: { glass: 6 } },
  iron_ingot: { via: 'smelting', out: 1, in: { raw_iron: 1 } },
  gold_ingot: { via: 'smelting', out: 1, in: { raw_gold: 1 } },
  copper_ingot: { via: 'smelting', out: 1, in: { raw_copper: 1 } },
  iron_nugget: { out: 9, in: { iron_ingot: 1 } },
  gold_nugget: { out: 9, in: { gold_ingot: 1 } },
  iron_block: { out: 1, in: { iron_ingot: 9 } },
  copper_block: { out: 1, in: { copper_ingot: 9 } },
  torch: { out: 4, in: { stick: 1, coal: 1 } },
  redstone_torch: { out: 1, in: { stick: 1, redstone: 1 } },
  lantern: { out: 1, in: { iron_nugget: 8, torch: 1 } },
  repeater: { out: 1, in: { stone: 3, redstone_torch: 2, redstone: 1 } },
  comparator: { out: 1, in: { stone: 3, redstone_torch: 3, quartz: 1 } },
  piston: { out: 1, in: { oak_planks: 3, cobblestone: 4, iron_ingot: 1, redstone: 1 } },
  sticky_piston: { out: 1, in: { piston: 1, slime_ball: 1 } },
  observer: { out: 1, in: { cobblestone: 6, redstone: 2, quartz: 1 } },
  dropper: { out: 1, in: { cobblestone: 7, redstone: 1 } },
  bow: { out: 1, in: { stick: 3, string: 3 } },
  dispenser: { out: 1, in: { cobblestone: 7, bow: 1, redstone: 1 } },
  hopper: { out: 1, in: { iron_ingot: 5, chest: 1 } },
  rail: { out: 16, in: { iron_ingot: 6, stick: 1 } },
  powered_rail: { out: 6, in: { gold_ingot: 6, stick: 1, redstone: 1 } },
  minecart: { out: 1, in: { iron_ingot: 5 } },
  bucket: { out: 1, in: { iron_ingot: 3 } },
  iron_bars: { out: 16, in: { iron_ingot: 6 } },
  paper: { out: 3, in: { sugar_cane: 3 } },
  book: { out: 1, in: { paper: 3, leather: 1 } },
  bookshelf: { out: 1, in: { oak_planks: 6, book: 3 } },
  enchanting_table: { out: 1, in: { book: 1, diamond: 2, obsidian: 4 } },
  anvil: { out: 1, in: { iron_block: 3, iron_ingot: 4 } },
  blast_furnace: { out: 1, in: { iron_ingot: 5, furnace: 1, smooth_stone: 3 } },
  smoker: { out: 1, in: { furnace: 1, oak_log: 4 } },
  shulker_box: { out: 1, in: { shulker_shell: 2, chest: 1 } },
  beacon: { out: 1, in: { glass: 5, nether_star: 1, obsidian: 3 } },
  /* ---- create ---- */
  zinc_ingot: { c: 1, via: 'smelting', out: 1, in: { raw_zinc: 1 } },
  andesite_alloy: { c: 1, out: 1, in: { andesite: 2, iron_nugget: 2 } },
  shaft: { c: 1, out: 8, in: { andesite_alloy: 2 } },
  cogwheel: { c: 1, out: 1, in: { shaft: 1, oak_planks: 1 } },
  large_cogwheel: { c: 1, out: 1, in: { shaft: 1, oak_planks: 2 } },
  andesite_casing: { c: 1, via: 'item application', out: 1, in: { andesite_alloy: 1, stripped_oak_log: 1 } },
  brass_ingot: { c: 1, via: 'mixing (heated)', out: 2, in: { copper_ingot: 1, zinc_ingot: 1 } },
  brass_casing: { c: 1, via: 'item application', out: 1, in: { brass_ingot: 1, stripped_oak_log: 1 } },
  copper_casing: { c: 1, via: 'item application', out: 1, in: { copper_ingot: 1, stripped_oak_log: 1 } },
  iron_sheet: { c: 1, via: 'pressing', out: 1, in: { iron_ingot: 1 } },
  golden_sheet: { c: 1, via: 'pressing', out: 1, in: { gold_ingot: 1 } },
  copper_sheet: { c: 1, via: 'pressing', out: 1, in: { copper_ingot: 1 } },
  brass_sheet: { c: 1, via: 'pressing', out: 1, in: { brass_ingot: 1 } },
  rose_quartz: { c: 1, out: 1, in: { quartz: 1, redstone: 8 } },
  polished_rose_quartz: { c: 1, via: 'sanding', out: 1, in: { rose_quartz: 1 } },
  electron_tube: { c: 1, out: 1, in: { polished_rose_quartz: 1, iron_sheet: 1 } },
  precision_mechanism: { c: 1, via: 'sequenced assembly', out: 0.8, note: '≈80% success', in: { golden_sheet: 1, cogwheel: 5, large_cogwheel: 5, iron_nugget: 5 } },
  gearbox: { c: 1, out: 1, in: { andesite_casing: 1, cogwheel: 4 } },
  mechanical_press: { c: 1, out: 1, in: { shaft: 1, andesite_casing: 1, iron_block: 1 } },
  propeller: { c: 1, out: 1, in: { andesite_alloy: 1, iron_sheet: 4 } },
  encased_fan: { c: 1, out: 1, in: { shaft: 1, andesite_casing: 1, propeller: 1 } },
  hand_crank: { c: 1, out: 1, in: { andesite_alloy: 1, oak_planks: 3 } },
  mechanical_crafter: { c: 1, out: 3, in: { electron_tube: 1, brass_casing: 1, crafting_table: 1 } },
  steam_engine: { c: 1, out: 1, in: { golden_sheet: 1, andesite_alloy: 1, copper_block: 1 } },
  fluid_pipe: { c: 1, out: 4, in: { copper_sheet: 1, copper_ingot: 2 } },
  mechanical_pump: { c: 1, out: 1, in: { fluid_pipe: 1, cogwheel: 1 } },
  fluid_tank: { c: 1, out: 1, in: { copper_sheet: 2, barrel: 1 } },
  item_vault: { c: 1, out: 1, in: { iron_sheet: 2, barrel: 1 } },
  andesite_funnel: { c: 1, out: 2, in: { andesite_alloy: 1, dried_kelp: 1 } },
  brass_funnel: { c: 1, out: 2, in: { brass_ingot: 1, dried_kelp: 1, electron_tube: 1 } },
};
const CREATE_RAW = new Set(['raw_zinc']);
const NAMES = {
  comparator: 'Redstone Comparator', repeater: 'Redstone Repeater', redstone: 'Redstone Dust', quartz: 'Nether Quartz', slime_ball: 'Slimeball',
  iron_block: 'Block of Iron', copper_block: 'Block of Copper', gold_block: 'Block of Gold', diamond_block: 'Block of Diamond', emerald_block: 'Block of Emerald',
  lapis_block: 'Block of Lapis Lazuli', redstone_block: 'Block of Redstone', coal_block: 'Block of Coal', netherite_block: 'Block of Netherite',
  quartz_block: 'Block of Quartz', amethyst_block: 'Block of Amethyst', raw_iron_block: 'Block of Raw Iron', raw_gold_block: 'Block of Raw Gold',
  raw_copper_block: 'Block of Raw Copper', bamboo_block: 'Block of Bamboo', stripped_bamboo_block: 'Block of Stripped Bamboo', resin_block: 'Block of Resin',
  experience_bottle: "Bottle o' Enchanting", writable_book: 'Book and Quill', jack_o_lantern: "Jack o'Lantern",
};
const SMALL = new Set(['of', 'and', 'the', 'on', 'a', 'with', 'o\'']);
const title = s => s.split(' ').map((w, i) => i && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
/** "minecraft:oak_stairs" / "oak_stairs" → "Oak Stairs" */
function nameOf(id) {
  id = String(id).replace(/^[a-z0-9_.-]+:/, '');
  return NAMES[id] || title(id.replace(/_/g, ' '));
}
const isCreate = id => !!(R[id]?.c || CREATE_RAW.has(id));
/** inventory icon url on minecraft.wiki for an english display name (null for create / non-latin names) */
function wikiIcon(name) {
  if (!name || /[^\x20-\x7e]/.test(name)) return null;
  const t = title(String(name).trim().replace(/\s+/g, ' '));
  return 'https://minecraft.wiki/images/Invicon_' + encodeURIComponent(t.replace(/ /g, '_')).replace(/%27/g, "'") + '.png';
}
/** <img> for an item: wiki icon with a drawn fallback */
function img(name, { create = false, cls = 'px mat-ico' } = {}) {
  const fb = window.BrassIcons ? BrassIcons.material(name) : '';
  if (!create) create = isCreate(String(name).trim().toLowerCase().replace(/\s+/g, '_'));
  const src = (!create && wikiIcon(name)) || fb;
  return `<img class="${cls}" src="${src}" data-fb="${fb}" alt="" loading="lazy" draggable="false">`;
}
document.addEventListener('error', e => {
  const el = e.target;
  if (el.tagName === 'IMG' && el.dataset.fb && el.src !== el.dataset.fb) el.src = el.dataset.fb;
}, true);
return { R, nameOf, isCreate, wikiIcon, img };
})();
