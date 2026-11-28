/**
 * How the hub is dressed at a given moment. Decided when the site is built, like everything
 * else: never by the visitor's clock.
 *
 *   - festive: the Christmas look (snow on the doors, a few trimmings). On through December of
 *     the calendar's year, the same days as the suite's December yurt.
 *   - collection: the reveal is over and the home page is a plain collection of every tool.
 *     From 1 January of the year after; the calendar keeps its own page.
 */
import { wallTime } from './brussels.js';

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
  return { festive: now.year === year && now.month === 12, collection: now.year > year };
}
