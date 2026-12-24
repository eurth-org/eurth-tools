# Pictures

The calendar's doors and December's trimmings are made from icons of [game-icons.net](https://game-icons.net), fetched from Wikimedia Commons on 28 November 2026. The originals are in `originals/`, untouched: one black shape each. `tools/make-art.mjs` colours them and puts them together (the stone arch, the step, the snow, the baubles and the string of lights are plain shapes added there), and writes the pictures in this folder. Run it again after changing it: `node tools/make-art.mjs`.

| Original | Author | Licence | Source | Used for |
| --- | --- | --- | --- | --- |
| `wooden-door.svg` | Lorc | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [Commons](https://commons.wikimedia.org/wiki/File:Wooden-door_-_Lorc_-_game-icons.svg) | The leaf of every door: `door-leaf.svg`, `door-leaf-locked.svg` |
| `padlock.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Padlock_-_Lorc_-_game-icons.svg) | The padlock on a locked door: `door-leaf-locked.svg` |
| `snowflake-1.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Snowflake-1_-_Lorc_-_game-icons.svg) | Falling snow in December: `snowflake-a.svg` |
| `snowflake-2.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Snowflake-2_-_Lorc_-_game-icons.svg) | Falling snow in December: `snowflake-b.svg` |
| `pine-tree.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Pine-tree_-_Lorc_-_game-icons.svg) | The Christmas trees in December: `tree.svg`, `treeline.svg` |
| `polar-star.svg` | Delapouite | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Polar-star_-_Delapouite_-_game-icons.svg) | The star on top of each tree: `tree.svg`, `treeline.svg` |
| `present.svg` | Delapouite | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Present_-_Delapouite_-_game-icons.svg) | The presents under the trees: `treeline.svg` |
| `snowman.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Snowman_-_Lorc_-_game-icons.svg) | The snowman among the trees: `treeline.svg` |
| `candle-light.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Candle-light_-_Lorc_-_game-icons.svg) | Beside the calendar's heading in December: `candle.svg` |
| `ringing-bell.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ringing-bell_-_Lorc_-_game-icons.svg) | Beside the calendar's heading in December: `bell.svg` |

What was changed: colours (the originals are black), a dark board behind the door's planks and a gold disc behind its ring, the door's iron bands and hinges coloured apart from its planks, and the padlock made small and hung on the ring. For December: a white shape behind the pine, so the gaps between its boughs read as snow, with the star set on its top and discs hung as baubles; white behind the present, so its ribbon shows; the candle's flame coloured apart from its wax; and trees, presents and the snowman set in a row on a drift of snow.

The credit is in the footer of every page that shows the doors (`src/components/ArtCredit.astro`).

## Marks for Map and Newsroom

Two sites carry only the plain yurt, so the hub draws their marks for the "Already live" cards, in `marks/` (the same script makes them). A site's own mark replaces the hub's the day it draws one.

| Original | Author | Licence | Source | Used for |
| --- | --- | --- | --- | --- |
| `globe.svg` | Stijn, for Eurth | Eurth's own | Handed over by Stijn on 24 December 2026 | Map's mark: `marks/map.svg` |
| `newspaper.svg` | Twitter, Inc and other contributors (Twemoji, `1f4f0.svg`) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [jdecked/twemoji](https://github.com/jdecked/twemoji), fetched on 24 December 2026 | Newsroom's mark: `marks/news.svg` |

What was changed: the globe's frame is drawn in to the globe (the original has wide margins) and its numbers are rounded to a tenth. The newspaper's blue picture is recoloured to Eurth blue and the Eurth yurt from @eurth/style is set in it, in white.

The newspaper's credit is in the footer of the home page while it is shown (`src/components/MarkCredit.astro`).

The tools' own marks in `src/data/marks/` are another matter: each belongs to its tool and is fetched from that tool's repository (`tools/fetch-marks.mjs`).

The hub's own mark, `mark.svg` (a blue toolbox with the yurt on its side), is nobody else's art: plain shapes and the Eurth yurt from @eurth/style, put together by the same script. `npm run images` makes the favicon, the icons and the sharing image from it.
