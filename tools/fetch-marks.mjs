// Fetches every tool's own mark (its favicon.svg) into src/data/marks/<id>.svg.
//
// Why from the repositories and not from the sites: on the evening before a door opens, the hub
// is built for midnight while that tool's site doesn't exist yet. Its repository does.
//
// It runs before every build ("prebuild" in package.json), so each nightly build has the marks
// as they are that night. It never fails a build: a mark that can't be fetched keeps the copy
// that is committed here, and a tool with no mark of its own gets the plain yurt on the page.
//
// NO HINTS: this folder holds the marks of tools whose doors are still closed, like tools.json
// holds their names. The build takes only the marks of tools that have launched (src/hub/marks.ts
// decides, by the build's clock), and tests/no-hints.test.ts looks for the others in every build.
//
//   node tools/fetch-marks.mjs
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { everyTool } from '@eurth/style/build';

/** Where each tool's code lives, when its repository isn't eurth-<id>. */
const REPOS = { gov: 'eurth-government', cal: 'eurth-calendar', prompt: 'eurth-prompts' };
const MAX_BYTES = 40_000;
const dir = new URL('../src/data/marks/', import.meta.url);
mkdirSync(dir, { recursive: true });

/** The plain yurt on its disc: Eurth's own mark, which a tool carries until it has drawn its own. */
const plain = squash(readFileSync(new URL('../node_modules/@eurth/style/src/assets/eurth-yurt-circle.svg', import.meta.url), 'utf8'));

function squash(svg) {
  return svg.replace(/\s+/g, '').replace(/["']/g, '"').toLowerCase();
}

/** The numbers of a path, in order: the same path shares them however it is written (commas or spaces, relative or not is another matter). */
function numbers(d) {
  return (d.match(/-?\d*\.?\d+/g) ?? []).map((n) => Number(n).toFixed(1)).join(',');
}

const paths = (svg) => [...svg.matchAll(/\sd="([^"]+)"/g)].map((match) => numbers(match[1]));
const yurt = new Set(paths(readFileSync(new URL('../node_modules/@eurth/style/src/assets/eurth-yurt-circle.svg', import.meta.url), 'utf8')));

/** Whether a drawing is only the yurt on one plain ground (a disc, a square): Eurth's own mark, not the tool's. */
function isPlain(svg) {
  const drawn = paths(svg);
  const others = (svg.match(/<(circle|rect|ellipse|polygon|polyline|line|text|image|use)\b/g) ?? []).length;
  return drawn.length > 0 && drawn.every((d) => yurt.has(d)) && others <= 1;
}

function sound(svg) {
  if (svg.length > MAX_BYTES) return 'it is too big';
  if (!/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/.test(svg)) return "it isn't an SVG";
  if (/<script|<foreignObject|\son\w+\s*=|javascript:/i.test(svg)) return 'it carries script';
  if (/(href|src)\s*=\s*["'](?!#|data:image\/)/i.test(svg)) return 'it loads something from elsewhere';
  return '';
}

async function fetchText(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { 'user-agent': 'eurth-tools-build' } });
  if (!response.ok) throw new Error(`${response.status}`);
  return response.text();
}

const tools = everyTool().filter((tool) => tool.kind !== 'hub');
const results = await Promise.all(
  tools.map(async (tool) => {
    const repo = REPOS[tool.id] ?? `eurth-${tool.id}`;
    const places = [`https://raw.githubusercontent.com/eurth-org/${repo}/HEAD/public/favicon.svg`, `${tool.url}/favicon.svg`];
    for (const place of places) {
      try {
        const svg = (await fetchText(place)).trim();
        const wrong = sound(svg);
        if (wrong) return { tool, note: `skipped: ${wrong}` };
        if (squash(svg) === plain || isPlain(svg)) return { tool, plain: true };
        return { tool, svg };
      } catch {
        // Try the next place.
      }
    }
    return { tool, note: 'not found' };
  }),
);

let own = 0;
let kept = 0;
const before = new Set(readdirSync(dir).filter((name) => name.endsWith('.svg')));
for (const { tool, svg, plain: isPlain } of results) {
  const name = `${tool.id}.svg`;
  if (svg) {
    writeFileSync(new URL(name, dir), `${svg}\n`);
    own += 1;
  } else if (isPlain) {
    // It has no mark of its own (yet): don't keep an old one around.
    if (before.has(name)) rmSync(new URL(name, dir));
  } else if (before.has(name)) {
    kept += 1;
  }
}
// Numbers only: this prints in public build logs, and which tools have a mark is nobody's business yet.
console.log(`[marks] ${own} tools have a mark of their own; ${kept} kept from the last fetch; ${tools.length - own - kept} show the plain yurt.`);
