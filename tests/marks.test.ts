import { describe, expect, it } from 'vitest';
import changelog from '../src/data/changelog.json' with { type: 'json' };
import sections from '../src/data/sections.json' with { type: 'json' };
import type { Release } from '../src/hub/changelog.js';
import { calendarAt } from '../src/hub/doors.js';
import { hubAt, type HubData } from '../src/hub/index.js';
import { liveTools } from '../src/hub/live.js';
import { lookAt } from '../src/hub/look.js';
import { markFingerprints, marksAt, markUrl, standingIn, withStandIns, type MarkFiles } from '../src/hub/marks.js';
import type { SectionInfo } from '../src/hub/sections.js';
import { describeFinding, findSpoilers, secretsAt } from '../src/hub/spoilers.js';
import { MARK_ART } from '../src/content/copy.js';
import { at, everythingIn, findTool, KNOWN_MARKS, MARKS, STAND_INS, TOOLS } from './helpers.js';

// Three made-up marks. Each carries the same yurt, as real marks do, and something of its own.
const YURT = 'M68.9,319L46,384.1L111,384.1L124.8,332.6L132.1,332.6L145.9,384.1Z';
const mark = (own: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#2698d4" d="${own}"/><path fill="#fff" d="${YURT}"/></svg>`;
const FLAG_OWN = 'M4 4h40v28H4zM4 32v28h6V32z';
const DOOR1_OWN = 'M32 6l22 10v18c0 14-10 22-22 26C20 56 10 48 10 34V16z';
const DOOR6_OWN = 'M12 44l-4-26 12 10 12-16 12 16 12-10-4 26z';
const FILES: MarkFiles = { flag: mark(FLAG_OWN), arms: mark(DOOR1_OWN), dynasty: mark(DOOR6_OWN), tools: mark('M0 0h64v64H0z') };

describe('a mark as an address for an <img>', () => {
  it('is percent-encoded, never base64, so the scanner can read what a page carries', () => {
    const url = markUrl(FILES.flag ?? '');
    expect(url).toMatch(/^data:image\/svg\+xml,%3Csvg/);
    expect(url).not.toContain('base64');
    expect(decodeURIComponent(url.replace('data:image/svg+xml,', ''))).toBe(FILES.flag);
  });
});

describe('the marks a page may show', () => {
  it('are those of launched tools only, and never the hub itself', () => {
    expect(Object.keys(marksAt(TOOLS, at(9), FILES))).toEqual(['flag']);
    expect(Object.keys(marksAt(TOOLS, at(10), FILES))).toEqual(['flag', 'arms']);
    expect(Object.keys(marksAt(TOOLS, at(14, 23, 59, 59), FILES))).toEqual(['flag', 'arms']);
    expect(Object.keys(marksAt(TOOLS, at(15), FILES))).toEqual(['flag', 'arms', 'dynasty']);
  });

  it('reach an open door and a live tool, and a locked door has no place for one', () => {
    const marks = marksAt(TOOLS, at(10), FILES);
    const calendar = calendarAt(TOOLS, at(10), marks);
    const [first, ...rest] = calendar.doors;
    expect(first).toMatchObject({ state: 'open', door: 1, mark: markUrl(FILES.arms ?? '') });
    for (const door of rest) expect(Object.keys(door)).not.toContain('mark');
    const live = liveTools(TOOLS, at(10), marks);
    expect(live.find((tool) => tool.id === 'flag')?.mark).toBe(markUrl(FILES.flag ?? ''));
    expect(live.find((tool) => tool.id === 'gov')?.mark).toBeUndefined();
  });

  it('are handed over even if every mark is passed in: a mark that is not due is dropped', () => {
    const everyMark = Object.fromEntries(Object.entries(FILES).map(([id, svg]) => [id, markUrl(svg)]));
    // calendarAt() takes what marksAt() made, so this is the wrong way to call it; it still mustn't leak.
    const sixth = calendarAt(TOOLS, at(10), everyMark).doors[5];
    expect(sixth?.state).toBe('locked');
    expect(everythingIn(sixth)).not.toContain('data:image');
  });
});

describe("what gives a mark away", () => {
  it('is what the drawing has of its own: the yurt it shares with permitted drawings is no evidence', () => {
    expect(markFingerprints(FILES.dynasty ?? '', [FILES.flag ?? ''])).toEqual([DOOR6_OWN.toLowerCase()]);
    expect(markFingerprints(FILES.dynasty ?? '', [])).toEqual([DOOR6_OWN.toLowerCase(), YURT.toLowerCase()]);
  });

  it('ignores shapes too short to tell one drawing from another', () => {
    expect(markFingerprints('<svg><path d="M0 0h8v8z"/><circle r="4"/></svg>', [])).toEqual([]);
  });

  it('is nothing at all for a mark that is only the yurt', () => {
    expect(markFingerprints(mark(YURT), [mark(FLAG_OWN)])).toEqual([]);
  });
});

describe('the scanner and marks', () => {
  const known = { files: FILES };
  const door6 = FILES.dynasty ?? '';

  it('finds a locked mark as markup, inside a data: address and through HTML escaping', () => {
    const secrets = secretsAt(TOOLS, at(13), 'tools', known);
    const escaped = markUrl(door6).replace(/&/g, '&amp;');
    for (const text of [`<p>${door6}</p>`, `<img src="${markUrl(door6)}">`, `<img src="${escaped}" alt="">`, JSON.stringify({ mark: markUrl(door6) })]) {
      const findings = findSpoilers(text, secrets);
      expect(findings.map((finding) => [finding.ref, finding.kind])).toEqual([['door 6', 'mark']]);
    }
  });

  it('lets an open door show its mark, and stops looking for a mark the day its door opens', () => {
    expect(findSpoilers(`<img src="${markUrl(FILES.arms ?? '')}">`, secretsAt(TOOLS, at(13), 'tools', known))).toEqual([]);
    expect(findSpoilers(`<img src="${markUrl(door6)}">`, secretsAt(TOOLS, at(15), 'tools', known))).toEqual([]);
  });

  it('is not fooled by the yurt that every mark carries', () => {
    expect(findSpoilers(`<img src="${markUrl(FILES.flag ?? '')}">`, secretsAt(TOOLS, at(9), 'tools', known))).toEqual([]);
  });

  it('describes a finding without showing the drawing', () => {
    const [finding] = findSpoilers(`<img src="${markUrl(door6)}">`, secretsAt(TOOLS, at(13), 'tools', known), { file: 'index.html' });
    const sentence = finding ? describeFinding(finding) : '';
    expect(sentence).toMatch(/^index\.html: the mark behind door 6 is in this file/);
    expect(sentence).not.toContain('M12');
  });
});

describe('the hub with the real marks', () => {
  const DATA: HubData = { tools: TOOLS, releases: changelog.releases as Release[], sections: sections.sections as SectionInfo[], marks: MARKS };

  it.each([9, 10, 13, 20, 24, 25])('on %i December holds no mark of a tool whose door is closed', (day) => {
    const moment = at(day);
    const findings = findSpoilers(everythingIn(hubAt(DATA, moment)), secretsAt(TOOLS, moment, 'tools', KNOWN_MARKS));
    expect(findings.map(describeFinding)).toEqual([]);
  });

  it('are sound drawings, each named after a tool', () => {
    const ids = new Set(TOOLS.filter((tool) => tool.kind !== 'hub').map((tool) => tool.id));
    for (const [id, svg] of Object.entries(MARKS)) {
      expect(ids.has(id), `${id}.svg belongs to a tool`).toBe(true);
      expect(svg).toMatch(/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/);
      expect(svg).not.toMatch(/<script|<foreignObject|\son\w+\s*=|javascript:/i);
      expect(svg.length).toBeLessThan(40_000);
    }
  });
});

describe('a mark the hub drew for a site', () => {
  const DRAWN: MarkFiles = { map: mark('M2 2h60v60H2z'), flag: mark('M9 9h9v9H9z') };

  it("stands in where a tool has none of its own, and gives way to the tool's own", () => {
    const all = withStandIns(FILES, DRAWN);
    expect(all.map).toBe(DRAWN.map);
    expect(all.flag).toBe(FILES.flag);
    expect(all.arms).toBe(FILES.arms);
  });

  it('is credited only where it is shown', () => {
    expect(standingIn(['flag', 'map', 'news'], FILES, DRAWN)).toEqual(['map']);
    expect(standingIn(['flag'], FILES, DRAWN)).toEqual([]);
  });

  it('never reaches a page before its tool has launched', () => {
    const early = withStandIns(FILES, { dynasty: mark('M1 1h62v62H1z') });
    expect(Object.keys(marksAt(TOOLS, at(9), early))).not.toContain('dynasty');
  });

  it('is drawn only for a site that was live before the calendar: never for a tool behind a door', () => {
    expect(Object.keys(STAND_INS).sort()).toEqual(['map', 'news']);
    for (const [id, svg] of Object.entries(STAND_INS)) {
      const tool = findTool(id);
      expect(tool, `${id}.svg belongs to a tool`).toBeDefined();
      expect(tool?.door, id).toBeUndefined();
      expect(Date.parse(tool?.launch ?? ''), id).toBeLessThan(at(9).getTime());
      expect(svg).toMatch(/^<svg[\s>]/);
      expect(svg).not.toMatch(/<script|<foreignObject|\son\w+\s*=|javascript:|(href|src)\s*=/i);
      expect(svg.length).toBeLessThan(8_000);
    }
    // The newspaper carries the suite's yurt; the globe has its own drawing of it.
    expect(markFingerprints(STAND_INS.news ?? '', []).some((shape) => shape.startsWith('m68.9,319l46,384.1'))).toBe(true);
  });

  it("is in the hub's own view of Map and Newsroom, and somebody else's picture has its credit", () => {
    const DATA: HubData = { tools: TOOLS, releases: [], sections: [], marks: withStandIns(MARKS, STAND_INS) };
    const live = hubAt(DATA, at(24, 12)).live;
    for (const id of standingIn(Object.keys(STAND_INS), MARKS, STAND_INS)) expect(live.find((tool) => tool.id === id)?.mark, id).toBe(markUrl(STAND_INS[id] as string));
    // The newspaper is Twemoji's (CC BY 4.0); the globe is Eurth's own.
    expect(Object.keys(MARK_ART)).toEqual(['news']);
    expect(MARK_ART.news?.licence.href).toContain('creativecommons.org/licenses/by/4.0');
  });
});

describe('how the hub is dressed', () => {
  it('wears Christmas from 28 November to 31 December of the calendar\'s year, by Brussels time', () => {
    expect(lookAt(2026, new Date('2026-11-27T23:59:59+01:00'))).toEqual({ festive: false, collection: false });
    expect(lookAt(2026, new Date('2026-11-28T00:00:00+01:00'))).toEqual({ festive: true, collection: false });
    expect(lookAt(2026, new Date('2026-11-30T23:59:59+01:00'))).toEqual({ festive: true, collection: false });
    expect(lookAt(2026, new Date('2026-10-28T12:00:00+01:00'))).toEqual({ festive: false, collection: false });
    expect(lookAt(2026, new Date('2026-12-01T00:00:00+01:00'))).toEqual({ festive: true, collection: false });
    expect(lookAt(2026, at(13))).toEqual({ festive: true, collection: false });
    expect(lookAt(2026, new Date('2026-12-31T23:59:59+01:00'))).toEqual({ festive: true, collection: false });
  });

  it('becomes a plain collection in the new year, and stays one', () => {
    expect(lookAt(2026, new Date('2027-01-01T00:00:00+01:00'))).toEqual({ festive: false, collection: true });
    expect(lookAt(2026, new Date('2027-12-13T12:00:00+01:00'))).toEqual({ festive: false, collection: true });
  });

  it('comes out of hubAt() with everything else', () => {
    expect(hubAt(DATA_PLAIN, at(13)).look).toEqual({ festive: true, collection: false });
  });
});

const DATA_PLAIN: HubData = { tools: TOOLS, releases: changelog.releases as Release[], sections: sections.sections as SectionInfo[] };
