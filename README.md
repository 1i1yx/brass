# brass

A small toolbox of calculators for Minecraft and the Create mod. It's styled after [cobalt.tools](https://cobalt.tools) and available in English and Russian.

**Storage:** stack calculator · loot splitter · storage planner · recipe multiplier · recipe tree (vanilla + Create) · material list visualizer (Litematica txt/csv, or upload a `.litematic`, `.nbt` or `.schem`)
**Create:** stress calculator · gear ratio finder · steam boiler planner · tank & vault sizer · fluid converter · sequenced assembly · train travel time
**World:** nether coordinates · travel time · experience calculator · enchanting & anvil planner · tick converter · smelting & fuel · beacon pyramid · circle generator
**Counters:** named tallies with stack and shulker buttons

- Amount fields accept maths and units: `2sh + 5st + 12`, `3dc`, `1.5k` (in Russian: `2шл + 5ст`, `3бс`, `1,5к`).
- Fields start empty and show an example value, which is used until you type.
- Every tool has an undo button (or press Ctrl+Z outside a text field).
- Clicking any number in a result copies it. Press `/` to search.
- Inputs and settings are saved in your browser. There are no accounts and no tracking.

## Run it

It's plain HTML, CSS and JS with no build step. Serve the folder with any static host (GitHub Pages works).

Inventory icons come from the [Minecraft Wiki](https://minecraft.wiki/). The ones used in the interface are saved in `img/`. Material icons are loaded from the wiki directly. Create items, and names the wiki doesn't have, use pixel icons drawn in code (`icons.js`).

Schematic files are read in the browser (`nbt.js`) and never uploaded. Recipe data lives in `recipes.js`.

## Translations

All text lives in English in `app.js` and goes through `t()`. Russian strings are in `i18n.js`, keyed by the English text. To add a language, copy that file and add it to `DICT` and the language switch in `app.js`.

## Accuracy

Create values (stress, boiler and train numbers) come from the default config and may differ on servers or in modpacks. Every number can be edited in the tools.

---

# brass (русский)

Набор калькуляторов для Minecraft и мода Create в стиле cobalt.tools. Есть стаки и шалкеры, дерево рецептов, список материалов с загрузкой схем, зачарование и наковальня, делёж добычи, планировщик хранилища, нагрузка, передачи, паровые котлы, жидкости, поэтапная сборка, поезда, координаты незера, опыт, тики, переплавка, маяки, круги и счётчики. Язык выбирается автоматически или в настройках.

Not an official Minecraft product. Not approved by or associated with Mojang, Microsoft or the creators of Create.
