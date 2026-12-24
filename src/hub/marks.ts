/**
 * The tools' own marks (their logos), as a page may show them at a given moment. BUILD TIME ONLY.
 *
 * No hints: src/data/marks/ holds the mark of every tool that has drawn one, also of tools whose
 * doors are still closed. A page gets the marks of tools that have launched at the build's moment
 * and no others, each as a data: address for an <img>, so a mark is never markup in the page and
 * never a file with a telling name. A tool without a mark of its own simply has none here, and
 * the page shows the plain yurt.
 */
import { hasLaunched, type Tool } from './tools.js';

/** A mark's SVG text by tool id: what src/data/marks/ holds. */
export type MarkFiles = Readonly<Record<string, string>>;

/**
 * An SVG as an address for an <img>. Percent-encoded on purpose, never base64: the no-hints
 * scanner reads through percent-encoding, and must be able to see what a page carries.
 */
export function markUrl(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`;
}

/** The marks a page may show at this moment: those of launched tools, by tool id. */
export function marksAt(tools: readonly Tool[], at: Date, files: MarkFiles): Record<string, string> {
  const marks: Record<string, string> = {};
  for (const tool of tools) {
    const svg = files[tool.id];
    if (svg && tool.kind !== 'hub' && hasLaunched(tool, at)) marks[tool.id] = markUrl(svg);
  }
  return marks;
}

/**
 * Every mark by tool id: each tool's own, and where a tool has none, the one the hub has drawn
 * for it (src/art/marks/). The hub draws only for sites that were live before the calendar and
 * carry the plain yurt; a tool's own mark wins the day it draws one.
 */
export function withStandIns(own: MarkFiles, standIns: MarkFiles): MarkFiles {
  return { ...standIns, ...own };
}

/** Which of these tools are shown with a mark the hub drew: for crediting whose drawing it is. */
export function standingIn(ids: readonly string[], own: MarkFiles, standIns: MarkFiles): string[] {
  return ids.filter((id) => Boolean(standIns[id]) && !own[id]);
}

const TELLING = /\b(?:d|points|transform)\s*=\s*(?:"([^"]+)"|'([^']+)')/g;
const MIN_LENGTH = 16;

/** The parts of a drawing that make it this drawing: its path data, points and transforms, tidied. */
function shapes(svg: string): string[] {
  return [...svg.matchAll(TELLING)].map((match) => (match[1] ?? match[2] ?? '').replace(/\s+/g, ' ').trim().toLowerCase()).filter((shape) => shape.length >= MIN_LENGTH);
}

/**
 * What to look for in a build to know a mark is in it: the shapes of the drawing that no
 * permitted drawing shares. Most marks carry the Eurth yurt, and so do pages that may be shown,
 * so the yurt alone is never a fingerprint.
 * @param svg the mark that must not be found
 * @param permitted drawings that may be in the build: launched tools' marks, the yurt itself
 */
export function markFingerprints(svg: string, permitted: readonly string[]): string[] {
  const allowed = new Set(permitted.flatMap(shapes));
  return [...new Set(shapes(svg))].filter((shape) => !allowed.has(shape));
}
