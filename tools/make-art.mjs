// Makes the calendar's pictures in src/art/ from the originals in src/art/originals/.
//
// The originals are Lorc's and Delapouite's icons from game-icons.net (CC BY 3.0), fetched from
// Wikimedia Commons: one black shape each. This colours them, puts the door in a stone arch and
// hangs the padlock on it. Nothing figurative is drawn here: the arch, the step and the snow are
// plain shapes. Who made what is in src/art/CREDITS.md, and the footer credits them.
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
  green: '#1f7a3a',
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
// December's trimmings: each icon in one or two flat colours.
// ---------------------------------------------------------------------------------------------
const plain = (name, fill) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="${fill}" d="${pathOf(name)}"/></svg>`;
write('snowflake-a.svg', plain('snowflake-1', C.snowShade));
write('snowflake-b.svg', plain('snowflake-2', C.snowShade));
write('pine.svg', plain('pine-tree', C.green));
write('bell.svg', plain('ringing-bell', C.gold));

// Where the leaf and the opening sit inside the arch's picture, as percentages for the CSS.
const VB = { x: 20, y: -60, w: 483, h: 588 };
const pct = (n) => `${Math.round(n * 10000) / 100}%`;
const box = (x, y, w, h) => ({ left: pct((x - VB.x) / VB.w), top: pct((y - VB.y) / VB.h), width: pct(w / VB.w), height: pct(h / VB.h) });
console.log('leaf', box(76, 8, 392, 494));
console.log('opening', box(92, 14, 339, 486), 'arch rise', pct(152 / 486));
console.log('ratio', `${VB.w} / ${VB.h}`);
