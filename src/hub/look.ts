/**
 * How the hub is dressed at a given moment. Decided when the site is built, like everything
 * else: never by the visitor's clock.
 *
 *   - festive: the Christmas look (the red theme, snow, lights and trees). On from 28 November
 *     of the calendar's year, the day Stijn asked to see it on the site, to 31 December. (The
 *     suite's December yurt in the header keeps to December itself, by the visitor's clock.)
 *   - collection: the reveal is over and the home page is a plain collection of every tool.
 *     From 1 January of the year after; the calendar keeps its own page.
 */
import { wallTime } from './brussels.js';

/** The first day of the Christmas look, in the calendar's year; it runs to the end of December. */
export const FESTIVE_FROM = { month: 11, day: 28 } as const;

export interface Look {
  festive: boolean;
  collection: boolean;
}

/**
 * @param year the calendar's year (2026)
 * @param at the build's moment
 */
export function lookAt(year: number, at: Date): Look {
  const now = wallTime(at);
  const festive = now.year === year && (now.month === 12 || (now.month === FESTIVE_FROM.month && now.day >= FESTIVE_FROM.day));
  return { festive, collection: now.year > year };
}
