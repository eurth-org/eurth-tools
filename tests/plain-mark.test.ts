// The plain yurt is the plain yurt however its file was written, and a drawing that two tools
// share is nobody's own mark. Both matter for the nightly builds: see tools/plain-mark.mjs.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { corners, isPlainYurt, shared } from '../tools/plain-mark.mjs';
import { MARKS } from './helpers.js';

const YURT = readFileSync('node_modules/@eurth/style/src/assets/eurth-yurt-circle.svg', 'utf8');
/** The same yurt as a minifier writes it: short relative commands, no commas, no closing corner. */
const MINIFIED =
  '<svg viewBox="0 0 257.2 257.2" xmlns="http://www.w3.org/2000/svg"><circle cx="128.6" cy="128.6" fill="#2698d4" r="128.6"/><g fill="#fff" transform="translate(.6 -193.986)"><path d="m68.9 319-22.9 65.1h65l13.8-51.5h7.3l13.8 51.5h64.9l-22.9-65.1z"/><path d="m110.4 261.1-4 7 13.8 8-46.7 27h110l-46.7-27 13.8-8-4-7-18 10.6z"/></g></svg>';

describe('corners', () => {
  it('are the same for one shape, whichever commands spell it', () => {
    expect(corners('M10,10L20,10L20,20L10,20L10,10Z')).toBe(corners('m10 10h10v10h-10z'));
    expect(corners('M0 0 5 0 5 5z')).toBe(corners('M0,0 L5,0 L5,5 Z'));
    expect(corners('M.5.5l1-1')).toBe('0.5 0.5,1.5 -0.5');
  });

  it('keep the shapes of one path apart', () => {
    expect(corners('M0 0h1v1zm5 5h1v1z')).toBe('0.0 0.0,1.0 0.0,1.0 1.0;5.0 5.0,6.0 5.0,6.0 6.0');
  });

  it('are not given for a path with curves, or for nonsense', () => {
    expect(corners('M0 0C1 1 2 2 3 3')).toBeNull();
    expect(corners('M0 0a5 5 0 0 1 5 5')).toBeNull();
    expect(corners('')).toBeNull();
    expect(corners('10 10')).toBeNull();
  });
});

describe('the plain yurt', () => {
  it('is known as itself, and minified', () => {
    expect(isPlainYurt(YURT, YURT)).toBe(true);
    expect(isPlainYurt(MINIFIED, YURT)).toBe(true);
  });

  it("is not what any tool's own mark is taken for", () => {
    for (const [id, svg] of Object.entries(MARKS)) expect(isPlainYurt(svg, YURT), id).toBe(false);
  });

  it('with something drawn beside it is a mark of its own', () => {
    expect(isPlainYurt(MINIFIED.replace('</g>', '<path d="M0 0h40v40h-40z"/></g>'), YURT)).toBe(false);
  });
});

describe('a drawing two tools share', () => {
  it('is found, however each copy is spelled', () => {
    const square = '<svg viewBox="0 0 9 9"><path d="M1,1L8,1L8,8L1,8L1,1Z"/></svg>';
    const same = '<svg viewBox="0 0 9 9"><path d="m1 1h7v7h-7z"/></svg>';
    const other = '<svg viewBox="0 0 9 9"><path d="m1 1h7v7z"/></svg>';
    expect([...shared([{ id: 'a', svg: square }, { id: 'b', svg: other }, { id: 'c', svg: same }])].sort()).toEqual(['a', 'c']);
    expect(shared([{ id: 'a', svg: square }, { id: 'b', svg: other }]).size).toBe(0);
  });

  it('is not among the marks kept here: each is one tool\'s own', () => {
    expect(shared(Object.entries(MARKS).map(([id, svg]) => ({ id, svg }))).size).toBe(0);
  });
});
