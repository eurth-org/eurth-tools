import { everyTool } from '@eurth/style/build';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { MarkFiles } from '../src/hub/marks.js';
import type { KnownMarks } from '../src/hub/spoilers.js';
import type { Tool } from '../src/hub/tools.js';

/** Every tool, as @eurth/style's tools.json has it: the list the site itself is built from. */
export const TOOLS = everyTool() as Tool[];

const marksDir = new URL('../src/data/marks/', import.meta.url);

/** Every tool's own mark as it is in src/data/marks/, by tool id: also of tools whose doors are closed. */
export const MARKS: MarkFiles = Object.fromEntries(
  readdirSync(marksDir)
    .filter((name) => name.endsWith('.svg'))
    .map((name) => [name.replace(/\.svg$/, ''), readFileSync(new URL(name, marksDir), 'utf8')]),
);

const standInsDir = new URL('../src/art/marks/', import.meta.url);

/** The marks the hub has drawn for sites that carry only the plain yurt, by tool id (src/art/marks/). */
export const STAND_INS: MarkFiles = Object.fromEntries(
  readdirSync(standInsDir)
    .filter((name) => name.endsWith('.svg'))
    .map((name) => [name.replace(/\.svg$/, ''), readFileSync(new URL(name, standInsDir), 'utf8')]),
);

const require = createRequire(import.meta.url);
const asset = (name: string) => readFileSync(require.resolve(`@eurth/style/assets/${name}`), 'utf8');

/** The marks, as the no-hints scanner wants them: every mark, and the drawings any build may carry (the yurt, the hub's own icon). */
export const KNOWN_MARKS: KnownMarks = {
  files: MARKS,
  permitted: [asset('eurth-yurt.svg'), asset('eurth-yurt-circle.svg'), readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8')],
};

/** A moment from Brussels wall time in December 2026 (UTC+1): at(13, 9, 30) is 13 December, 09:30. */
export function at(day: number, hour = 0, minute = 0, second = 0): Date {
  const two = (n: number) => String(n).padStart(2, '0');
  return new Date(`2026-12-${two(day)}T${two(hour)}:${two(minute)}:${two(second)}+01:00`);
}

/** Everything a view holds, as one text: for checking that nothing about a locked tool is in it. */
export function everythingIn(value: unknown): string {
  return JSON.stringify(value);
}

/** One tool of the snapshot by its id. */
export function findTool(id: string): Tool | undefined {
  return TOOLS.find((tool) => tool.id === id);
}
