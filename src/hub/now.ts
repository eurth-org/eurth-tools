/**
 * BUILD TIME ONLY: the hub as this build may show it. Pages import this in their frontmatter and
 * print from what it returns; nothing in src/pages or src/components reads tools.json, the
 * changelog file or the sections file itself.
 *
 * "Now" is the build's moment: EURTH_BUILD_TIME when the nightly run builds for the coming
 * midnight, otherwise the clock of the machine that builds. Never the visitor's clock.
 */
import { buildTime, everyTool, githubLinksAllowed } from '@eurth/style/build';
import changelog from '../data/changelog.json';
import sections from '../data/sections.json';
import type { Release } from './changelog.js';
import { hubAt, type Hub, type HubData } from './index.js';
import { standingIn, withStandIns, type MarkFiles } from './marks.js';
import type { SectionInfo } from './sections.js';
import type { Tool } from './tools.js';

// Every tool's own mark, as fetched into src/data/marks/ (tools/fetch-marks.mjs). This folder
// also holds the marks of tools whose doors are closed: hubAt() hands on only the others.
const markFiles = import.meta.glob<string>('../data/marks/*.svg', { query: '?raw', import: 'default', eager: true });

// The marks the hub has drawn for sites that carry only the plain yurt (tools/make-art.mjs).
const standInFiles = import.meta.glob<string>('../art/marks/*.svg', { query: '?raw', import: 'default', eager: true });

function byId(files: Record<string, string>): MarkFiles {
  return Object.fromEntries(Object.entries(files).map(([path, svg]) => [path.replace(/^.*\/|\.svg$/g, ''), svg]));
}

function marks(): MarkFiles {
  return withStandIns(byId(markFiles), byId(standInFiles));
}

/** The data files the hub is made from. */
export function hubData(): HubData {
  return { tools: everyTool() as Tool[], releases: changelog.releases as Release[], sections: sections.sections as SectionInfo[], marks: marks() };
}

export interface HubNow extends Hub {
  /** Whether pages may link to GitHub yet (from 25 December 2026). */
  github: boolean;
  /** The live tools shown with a mark the hub drew for them, by id: the footer says whose drawing it is. */
  standIns: string[];
}

export function hubNow(): HubNow {
  const at = buildTime();
  const hub = hubAt(hubData(), at);
  if (hub.heldReleases) console.info(`[hub] ${hub.heldReleases} changelog entries are held back until their day comes.`);
  const standIns = standingIn(
    hub.live.map((tool) => tool.id),
    byId(markFiles),
    byId(standInFiles),
  );
  return { ...hub, github: githubLinksAllowed(at), standIns };
}
