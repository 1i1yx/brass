# brass

A small toolbox of calculators for Minecraft and the Create mod. It's styled after [cobalt.tools](https://cobalt.tools) and available in English and Russian.

**Storage:** stack calculator · loot splitter · storage planner · recipe multiplier · material list visualizer (Litematica txt/csv)
**Create:** stress calculator · gear ratio finder · steam boiler planner · tank & vault sizer · fluid converter · sequenced assembly · train travel time
**World:** nether coordinates · travel time · experience calculator · tick converter · smelting & fuel · beacon pyramid · circle generator
**Counters:** named tallies with stack and shulker buttons

- Amount fields accept maths and units: `2sh + 5st + 12`, `3dc`, `1.5k` (in Russian: `2шл + 5ст`, `3бс`, `1,5к`).
- Clicking any number in a result copies it. Press `/` to search.
- Inputs and settings are saved in your browser. There are no accounts and no tracking.

## Run it

It's plain HTML, CSS and JS with no build step. All icons are original pixel art drawn in code (`icons.js`), so there are no texture files. Open `index.html`, or serve the folder with any static host (GitHub Pages works).

## Translations

All text lives in English in `app.js` and goes through `t()`. Russian strings are in `i18n.js`, keyed by the English text. To add a language, copy that file and add it to `DICT` and the language switch in `app.js`.

## Accuracy

Create values (stress, boiler and train numbers) come from the default config and may differ on servers or in modpacks. Every number can be edited in the tools.

---

# brass (русский)

Набор калькуляторов для Minecraft и мода Create в стиле cobalt.tools. Есть стаки и шалкеры, делёж добычи, планировщик хранилища, нагрузка, передачи, паровые котлы, жидкости, поэтапная сборка, поезда, координаты незера, опыт, тики, переплавка, маяки, круги и счётчики. Язык выбирается автоматически или в настройках.

Not an official Minecraft product. Not approved by or associated with Mojang, Microsoft or the creators of Create.
