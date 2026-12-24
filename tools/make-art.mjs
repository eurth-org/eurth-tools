// Makes the calendar's pictures in src/art/ from the originals in src/art/originals/.
//
// The originals are Lorc's and Delapouite's icons from game-icons.net (CC BY 3.0), fetched from
// Wikimedia Commons: one black shape each. This colours them, puts the door in a stone arch and
// hangs the padlock on it, and dresses the pine as a Christmas tree. Nothing figurative is drawn
// here: the arch, the step, the snow, the baubles and the string of lights are plain shapes. Who made what is in src/art/CREDITS.md, and the footer credits them.
//
//   node tools/make-art.mjs
//
// The pictures carry their own colours, because a picture can't read the page's custom
// properties. Where a token has the right colour its value is used (tokens.json).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../src/art/', import.meta.url);
const original = (name) => readFileSync(new URL(`originals/${name}.svg`, root), 'utf8');
const pathOf = (name) => {
  const d = /<path[^>]* d="([^"]+)"/.exec(original(name))?.[1];
  if (!d) throw new Error(`No path in ${name}.svg`);
  return d;
};
/** A path's subpaths, each made absolute enough to stand alone: these icons start every subpath with an absolute M. */
const subpaths = (d) => d.split(/(?=M)/).filter(Boolean);

const C = {
  wood: '#a66a35',
  woodDark: '#5a3517',
  iron: '#222222', // charcoal
  gold: '#f7941d', // cat-amber
  stone: '#808281', // cat-grey
  stoneLight: '#b3b5b4', // cat-silver
  snow: '#ffffff', // paper
  snowShade: '#cfe6f3',
  tree: '#3ab54a', // cat-green: light enough to stand out from the red ground
  red: '#ed4245', // festive-red
  blue: '#2698d4', // eurth-blue
};

const write = (name, svg) => writeFileSync(new URL(name, root), `${svg.replace(/\n\s*/g, '')}\n`);
mkdirSync(root, { recursive: true });

// ---------------------------------------------------------------------------------------------
// The door. Lorc's wooden door: four planks under a round top, two iron bands, hinges on the
// right and a ring to pull on the left. In the original the gaps between the planks and the ring
// itself are see-through, so a dark board goes behind the planks and a gold disc behind the ring.
// ---------------------------------------------------------------------------------------------
const door = pathOf('wooden-door');
// The board behind the planks: the planks' own outline, a little wider.
const BOARD = 'M92 494V166C92 78 172 14 261.5 14S431 78 431 166v328z';
// What is iron in the original: the two bands (full width) and the hinge plates on the right.
const IRON_CLIP = '<clipPath id="iron"><rect x="80" y="180" width="384" height="36"/><rect x="80" y="380" width="384" height="36"/><rect x="436" y="140" width="28" height="320"/></clipPath>';

/** The leaf of the door, to lay over the arch's opening. With the padlock for a locked door. */
function leaf({ locked }) {
  const [shackle, ...body] = subpaths(pathOf('padlock'));
  const padlock = locked
    ? `<g transform="translate(118 316) scale(.17)"><path fill="${C.stoneLight}" d="${shackle}"/><path fill="${C.gold}" d="${body.join('')}"/></g>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="76 8 392 494">
    <defs>${IRON_CLIP}</defs>
    <path fill="${C.woodDark}" d="${BOARD}"/>
    <circle cx="161.6" cy="297.5" r="40.5" fill="${C.gold}"/>
    <path fill="${C.wood}" d="${door}"/>
    <path fill="${C.iron}" clip-path="url(#iron)" d="${door}"/>
    ${padlock}
  </svg>`;
}
write('door-leaf.svg', leaf({ locked: false }));
write('door-leaf-locked.svg', leaf({ locked: true }));

// The arch the door hangs in, with its step. The opening is see-through: the page shows there.
const OPENING = BOARD.replace('494V', '500V').replace('v328z', 'v334z');
const ARCH = 'M44 500V166C44 46 150-34 261.5-34S479 46 479 166v334z';
// Joints between the stones: short lines across the arch, and one above the step on each side.
const joints = [
  [44, 400, 84, 400],
  [44, 300, 84, 300],
  [44, 200, 84, 200],
  [70, 82, 104, 104],
  [150, -8, 168, 30],
  [261.5, -34, 261.5, 6],
  [373, -8, 355, 30],
  [453, 82, 419, 104],
  [479, 200, 439, 200],
  [479, 300, 439, 300],
  [479, 400, 439, 400],
]
  .map(([x1, y1, x2, y2]) => `M${x1} ${y1}L${x2} ${y2}`)
  .join('');

/** A point on the arch's outer edge and the way straight out from it, for t from 0 (left foot of the curve) to 1 (right foot). */
function onArch(t) {
  // Two cubics: (44,166) -> (261.5,-34) -> (479,166).
  const left = [[44, 166], [44, 46], [150, -34], [261.5, -34]];
  const right = [[261.5, -34], [373, -34], [479, 46], [479, 166]];
  const [p0, p1, p2, p3] = t < 0.5 ? left : right;
  const u = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  const at = (i) => (1 - u) ** 3 * p0[i] + 3 * (1 - u) ** 2 * u * p1[i] + 3 * (1 - u) * u ** 2 * p2[i] + u ** 3 * p3[i];
  const slope = (i) => 3 * (1 - u) ** 2 * (p1[i] - p0[i]) + 6 * (1 - u) * u * (p2[i] - p1[i]) + 3 * u ** 2 * (p3[i] - p2[i]);
  const length = Math.hypot(slope(0), slope(1));
  return { x: at(0), y: at(1), nx: slope(1) / length, ny: -slope(0) / length };
}

/** Snow lying along the top of the arch: thick at the crown, thin at the ends, scalloped underneath. */
function snowCap(under, over) {
  const from = 0.2;
  const to = 0.8;
  const steps = 60;
  const top = [];
  const bottom = [];
  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    const { x, y, nx, ny } = onArch(from + (to - from) * s);
    const lie = Math.sin(Math.PI * s); // 0 at the ends, 1 at the crown
    const up = over * lie;
    const down = under * lie * (0.45 + 0.55 * Math.abs(Math.sin(s * Math.PI * 5.5)));
    top.push(`${(x + nx * up).toFixed(1)} ${(y + ny * up).toFixed(1)}`);
    bottom.push(`${(x - nx * down).toFixed(1)} ${(y - ny * down).toFixed(1)}`);
  }
  return `M${top.join('L')}L${bottom.reverse().join('L')}z`;
}

/** Snow lying on the arch and the step, for December. */
const SNOW = `<path fill="${C.snowShade}" stroke="${C.snowShade}" stroke-width="6" stroke-linejoin="round" d="${snowCap(30, 21)}"/>
  <path fill="${C.snow}" stroke="${C.snow}" stroke-width="6" stroke-linejoin="round" d="${snowCap(20, 16)}"/>
  <path fill="${C.snowShade}" d="M24 500c20-12 46-4 70-8 30-5 50 6 80 2 34-4 60 4 92 2 30-2 60-8 90-2 28 6 56-4 84 2 22 5 44-4 60 4v6H24z"/>
  <path fill="${C.snow}" d="M24 500c20-8 46-2 70-5 30-4 50 4 80 1 34-3 60 3 92 2 30-1 60-6 90-2 28 4 56-2 84 2 22 3 44-2 60 2v4H24z"/>`;

function arch({ snow }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 -60 483 588">
    <path fill="${C.stone}" fill-rule="evenodd" d="${ARCH}${OPENING}"/>
    <path fill="none" stroke="${C.stoneLight}" stroke-width="5" d="${joints}"/>
    <rect x="24" y="500" width="475" height="24" fill="${C.stoneLight}"/>
    ${snow ? SNOW : ''}
  </svg>`;
}
write('door-arch.svg', arch({ snow: false }));
write('door-arch-snow.svg', arch({ snow: true }));

// ---------------------------------------------------------------------------------------------
// December's trimmings. The calendar stands on a deep red ground then, so everything here is in
// colours that show on red by their lightness, not only their hue: white, gold and a light green.
// ---------------------------------------------------------------------------------------------
const plain = (name, fill) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="${fill}" d="${pathOf(name)}"/></svg>`;
write('snowflake-a.svg', plain('snowflake-1', C.snow));
write('snowflake-b.svg', plain('snowflake-2', C.snow));
write('bell.svg', plain('ringing-bell', C.gold));

// A Christmas tree: Lorc's pine, which has gaps cut between its boughs. A white shape behind it
// fills those gaps, which reads as snow lying on the boughs. Delapouite's star stands on top, and
// a few plain discs hang as baubles. In the 512 square of the pine.
const SNOW_BEHIND = 'M249 60L312 124 334 184 327 218 368 264 340 290 386 334 364 352 398 410 200 400 190 340 232 200 236 120z';
const BAUBLES = [
  [236, 168, C.gold],
  [298, 262, C.red],
  [214, 300, C.gold],
  [372, 318, C.gold],
  [268, 372, C.red],
  [186, 392, C.red],
  [404, 402, C.gold],
];
const treeBody = ({ baubles = BAUBLES } = {}) =>
  `<path fill="${C.snow}" d="${SNOW_BEHIND}"/>
  <path fill="${C.tree}" d="${pathOf('pine-tree')}"/>
  ${baubles.map(([x, y, fill]) => `<circle cx="${x}" cy="${y}" r="15" fill="${fill}" stroke="${C.snow}" stroke-width="5"/>`).join('')}
  <g transform="translate(193 -42) scale(.22)"><path fill="${C.gold}" stroke="${C.snow}" stroke-width="18" stroke-linejoin="round" d="${pathOf('polar-star')}"/></g>`;
write('tree.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="70 -50 360 550">${treeBody()}</svg>`);

// An advent candle: Lorc's, its flame in gold and the candle itself in white.
write(
  'candle.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="120 10 280 420">
    <defs><clipPath id="flame"><rect x="0" y="0" width="512" height="272"/></clipPath><clipPath id="wax"><rect x="0" y="272" width="512" height="250"/></clipPath></defs>
    <path fill="${C.gold}" clip-path="url(#flame)" d="${pathOf('candle-light')}"/>
    <path fill="${C.snow}" clip-path="url(#wax)" d="${pathOf('candle-light')}"/>
  </svg>`,
);

// The foot of the calendar: a row of Christmas trees in the snow, with presents under them and a
// snowman. One tile, made to repeat sideways: the snow starts and ends at the same height.
const TILE = { w: 760, h: 230, ground: 196 };
const place = (x, size, body) => `<g transform="translate(${x - 300 * size} ${TILE.ground - 478 * size}) scale(${size})">${body}</g>`;
const present = (x, size, fill) =>
  `<g transform="translate(${x - 256 * size} ${TILE.ground + 4 - 471 * size}) scale(${size})"><path fill="${C.snow}" d="M100 196h312v280H100z"/><path fill="${fill}" stroke="${C.snow}" stroke-width="14" stroke-linejoin="round" paint-order="stroke" d="${pathOf('present')}"/></g>`;
const snowman = (x, size) => `<g transform="translate(${x - 256 * size} ${TILE.ground - 478 * size}) scale(${size})"><path fill="${C.snow}" d="${pathOf('snowman')}"/></g>`;
const DRIFT = `M0 ${TILE.ground}c40-14 80-14 120-4 50 12 90 10 140-2 46-11 84-8 126 2 44 10 92 8 134-4 40-11 82-10 120 0 42 11 80 12 120 8V${TILE.h}H0z`;
const DRIFT_SHADE = `M0 ${TILE.ground - 7}c40-14 80-14 120-4 50 12 90 10 140-2 46-11 84-8 126 2 44 10 92 8 134-4 40-11 82-10 120 0 42 11 80 12 120 8V${TILE.h}H0z`;
write(
  'treeline.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TILE.w} ${TILE.h}">
    ${place(96, 0.3, treeBody())}
    ${place(330, 0.22, treeBody({ baubles: BAUBLES.filter((_, i) => i % 2) }))}
    ${place(452, 0.36, treeBody())}
    ${place(676, 0.26, treeBody({ baubles: BAUBLES.filter((_, i) => i % 2 === 0) }))}
    ${snowman(228, 0.2)}
    <path fill="${C.snowShade}" d="${DRIFT_SHADE}"/>
    <path fill="${C.snow}" d="${DRIFT}"/>
    ${present(160, 0.085, C.gold)}
    ${present(524, 0.1, C.tree)}
    ${present(566, 0.07, C.gold)}
  </svg>`,
);

// A string of lights along the calendar's head: a wire that dips between its hooks, and bulbs in
// gold, white and green (plain shapes). One tile, made to repeat sideways.
const BULBS = [C.gold, C.snow, C.tree];
const wireY = (x) => 6 + 22 * Math.sin((Math.PI * (x % 120)) / 120); // dips 22 between hooks 120 apart
const bulbs = [20, 60, 100, 140, 180, 220, 260, 300, 340]
  .map((x, i) => {
    const y = wireY(x);
    return `<rect x="${x - 3}" y="${(y - 1).toFixed(1)}" width="6" height="7" fill="${C.stoneLight}"/><ellipse cx="${x}" cy="${(y + 14).toFixed(1)}" rx="7" ry="9.5" fill="${BULBS[i % 3]}"/>`;
  })
  .join('');
write(
  'lights.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 56">
    <path fill="none" stroke="${C.stoneLight}" stroke-width="2.5" d="M0 6Q60 50 120 6T240 6T360 6"/>
    ${bulbs}
  </svg>`,
);

// ---------------------------------------------------------------------------------------------
// The hub's own mark: a blue toolbox with the Eurth yurt on its side (Stijn's idea, 29 November
// 2026: "Tools = toolbox. Instant recognition."). Plain shapes: a handle, a lid and a box. The
// yurt is the suite's own drawing, placed as it is and only coloured white. A white edge runs
// round the whole box, unseen on white and what makes the box out on Night. It is the mark in
// the header, the favicon, the home-screen icons and the mark on the sharing image
// (tools/make-images.mjs).
// ---------------------------------------------------------------------------------------------
const yurtArt = /<g[^>]*>[\s\S]*<\/g>/.exec(readFileSync(new URL('../node_modules/@eurth/style/src/assets/eurth-yurt.svg', import.meta.url), 'utf8'))?.[0];
if (!yurtArt) throw new Error('No yurt in @eurth/style');
/** The yurt, so wide, with its middle at a point. Its own box is 257.2 square; the yurt in it is 164.8 wide around (129, 128.6). */
const yurtAt = (cx, cy, width, fill) => {
  const scale = width / 164.8;
  return `<g transform="translate(${(cx - 129 * scale).toFixed(2)} ${(cy - 128.6 * scale).toFixed(2)}) scale(${scale.toFixed(4)})">${yurtArt.replace('currentColor', fill)}</g>`;
};
const MARK = { blue: C.blue, deep: '#1b6fa0' /* eurth-blue-deep */, edge: 14 };
const HANDLE = 'M178 176v-44a26 26 0 0 1 26-26h104a26 26 0 0 1 26 26v44';
const BOX = '<rect x="64" y="216" width="384" height="232" rx="26"';
const LID = '<rect x="44" y="168" width="424" height="84" rx="26"';
write(
  'mark.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="16 30 480 480">
    <g fill="${C.snow}" stroke="${C.snow}" stroke-width="${MARK.edge * 2}" stroke-linejoin="round">
      <path fill="none" stroke-width="${30 + MARK.edge * 2}" d="${HANDLE}"/>
      ${BOX}/>${LID}/>
    </g>
    <path fill="none" stroke="${MARK.deep}" stroke-width="30" stroke-linejoin="round" d="${HANDLE}"/>
    ${BOX} fill="${MARK.blue}"/>
    ${LID} fill="${MARK.deep}"/>
    ${yurtAt(256, 351, 222, C.snow)}
  </svg>`,
);

// ---------------------------------------------------------------------------------------------
// Marks for sites that carry only the plain yurt: Map and Newsroom, on their "Already live"
// cards. They go in marks/, apart from src/data/marks/, which the nightly fetch rewrites: there a
// mark of a site that serves the plain yurt is removed. A site's own mark wins the day it draws
// one (src/hub/marks.ts).
//
// Map: Eurth's globe on its stand, Stijn's own drawing. Its four shapes as they are, numbers
// rounded to a tenth, and the frame drawn in to the globe (the original has wide margins).
// Newsroom: Twemoji's newspaper (CC BY 4.0), its blue picture in Eurth blue with the yurt in it.
// ---------------------------------------------------------------------------------------------
mkdirSync(new URL('marks/', root), { recursive: true });
const hex = (...rgb) => `#${rgb.map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`;
const tenth = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n) * 10) / 10));
const globe = [...original('globe').matchAll(/<path d="([^"]+)" style="fill:rgb\((\d+),(\d+),(\d+)\);"\/>/g)];
if (globe.length !== 4) throw new Error('The globe should be four shapes: the sphere, the ring on its stand, and the yurt in two parts');
write(
  'marks/map.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="11.5 8.5 174 174">
    <g fill-rule="evenodd" transform="translate(-19 -1)">${globe.map(([, d, r, g, b]) => `<path fill="${hex(r, g, b)}" d="${tenth(d)}"/>`).join('')}</g>
  </svg>`,
);

const NEWS_BLUE = '#55ACEE'; // the picture on Twemoji's page: 12 wide, 10 high, its middle at (9, 16)
const newspaper = original('newspaper').trim();
if (!newspaper.includes(NEWS_BLUE) || !newspaper.endsWith('</svg>')) throw new Error("The newspaper isn't the drawing this was written for");
write('marks/news.svg', newspaper.replace(NEWS_BLUE, C.blue).replace(/<\/svg>$/, `${yurtAt(9, 16, 8.6, C.snow)}</svg>`));

// Where the leaf and the opening sit inside the arch's picture, as percentages for the CSS.
const VB = { x: 20, y: -60, w: 483, h: 588 };
const pct = (n) => `${Math.round(n * 10000) / 100}%`;
const box = (x, y, w, h) => ({ left: pct((x - VB.x) / VB.w), top: pct((y - VB.y) / VB.h), width: pct(w / VB.w), height: pct(h / VB.h) });
console.log('leaf', box(76, 8, 392, 494));
console.log('opening', box(92, 14, 339, 486), 'arch rise', pct(152 / 486));
console.log('ratio', `${VB.w} / ${VB.h}`);
