# Pictures

The calendar's doors and December's trimmings are made from icons of [game-icons.net](https://game-icons.net), fetched from Wikimedia Commons on 28 November 2026. The originals are in `originals/`, untouched: one black shape each. `tools/make-art.mjs` colours them and puts them together (the stone arch, the step and the snow are plain shapes added there), and writes the pictures in this folder. Run it again after changing it: `node tools/make-art.mjs`.

| Original | Author | Licence | Source | Used for |
| --- | --- | --- | --- | --- |
| `wooden-door.svg` | Lorc | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [Commons](https://commons.wikimedia.org/wiki/File:Wooden-door_-_Lorc_-_game-icons.svg) | The leaf of every door: `door-leaf.svg`, `door-leaf-locked.svg` |
| `padlock.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Padlock_-_Lorc_-_game-icons.svg) | The padlock on a locked door: `door-leaf-locked.svg` |
| `snowflake-1.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Snowflake-1_-_Lorc_-_game-icons.svg) | Falling snow in December: `snowflake-a.svg` |
| `snowflake-2.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Snowflake-2_-_Lorc_-_game-icons.svg) | Falling snow in December: `snowflake-b.svg` |
| `pine-tree.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Pine-tree_-_Lorc_-_game-icons.svg) | Beside the calendar's heading in December: `pine.svg` |
| `ringing-bell.svg` | Lorc | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ringing-bell_-_Lorc_-_game-icons.svg) | Beside the calendar's heading in December: `bell.svg` |

What was changed: colours (the originals are black), a dark board behind the door's planks and a gold disc behind its ring, the door's iron bands and hinges coloured apart from its planks, and the padlock made small and hung on the ring.

The credit is in the footer of every page that shows the doors (`src/components/ArtCredit.astro`).

The tools' own marks in `src/data/marks/` are another matter: each belongs to its tool and is fetched from that tool's repository (`tools/fetch-marks.mjs`).
