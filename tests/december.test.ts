// December's red: the pairs it sets text on, held to the handbook's contrast in both themes, and
// a check that the red theme writes no colour of its own (tokens only). The calendar's card is a
// frame in the light theme, so its ground is the light theme's danger-text whatever the page wears.
import { contrast, LARGE_TEXT, NOT_TEXT, resolveColors, TEXT } from '@eurth/style';
import tokens from '@eurth/style/tokens.json' with { type: 'json' };
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const light = resolveColors(tokens, 'light');
const dark = resolveColors(tokens, 'dark');
const pick = (theme: Record<string, string>, name: string): string => {
  const value = theme[name];
  if (!value) throw new Error(`No token called ${name}`);
  return value;
};
const card = pick(light, 'danger-text');

describe("the calendar's card in December", () => {
  it.each([
    ['paper', TEXT, 'headings, numbers and states'],
    ['parchment', TEXT, 'dates and the muted lines'],
    ['cat-amber', NOT_TEXT, "today's ring"],
    ['cat-green', NOT_TEXT, 'the trees: told from the red by lightness, not only hue'],
    ['cat-silver', NOT_TEXT, 'the wire of the lights'],
  ])('%s on the red ground reaches %s:1 (%s)', (name, floor, _what) => {
    expect(contrast(pick(light, name), card)).toBeGreaterThanOrEqual(floor);
  });

  it('"Open today" is the red word on white', () => {
    expect(contrast(card, pick(light, 'paper'))).toBeGreaterThanOrEqual(TEXT);
  });

  it('through an open door, the name is charcoal on paper', () => {
    expect(contrast(pick(light, 'charcoal'), pick(light, 'paper'))).toBeGreaterThanOrEqual(TEXT);
  });
});

describe.each([
  ['light', light],
  ['Night', dark],
])('the red theme on the rest of the hub, %s', (_name, theme) => {
  it('bars and main buttons: white on cat-red, as large text', () => {
    expect(contrast(pick(theme, 'on-accent'), pick(theme, 'cat-red'))).toBeGreaterThanOrEqual(LARGE_TEXT);
    // The page you're on: the white pill with the red label.
    expect(contrast(pick(theme, 'cat-red'), pick(theme, 'on-accent'))).toBeGreaterThanOrEqual(LARGE_TEXT);
  });

  it('links and the focus ring: danger-text on both grounds', () => {
    expect(contrast(pick(theme, 'danger-text'), pick(theme, 'surface'))).toBeGreaterThanOrEqual(TEXT);
    expect(contrast(pick(theme, 'danger-text'), pick(theme, 'surface-raised'))).toBeGreaterThanOrEqual(TEXT);
  });

  it("what is chosen: the ground's colour as the label on danger-text", () => {
    expect(contrast(pick(theme, 'surface'), pick(theme, 'danger-text'))).toBeGreaterThanOrEqual(TEXT);
  });
});

describe('nothing shifts when the pictures arrive', () => {
  it('every picture in the calendar says its size, or is laid out by its box', () => {
    const source = readFileSync('src/components/Calendar.astro', 'utf8');
    const markup = source.slice(source.indexOf('<section'), source.indexOf('<style>'));
    const images = markup.match(/<img\b[^>]*>/g) ?? [];
    expect(images.length).toBeGreaterThan(5);
    // Pictures that fill a box the stylesheet sizes (the arch, the leaf, a snowflake) need no size of their own.
    const boxed = /class="door-arch"|src=\{leaf\}|src=\{leafLocked\}|flakeA/;
    for (const image of images) if (!boxed.test(image)) expect(image, image).toMatch(/\bwidth="\d+" height="\d+"/);
  });
});

describe('nothing shifts while the page arrives', () => {
  const source = readFileSync('src/components/Calendar.astro', 'utf8');
  const css = source.slice(source.indexOf('<style>'));

  it('a snowflake is fixed to the head of its strip, so a growing calendar never moves it by layout', () => {
    const rule = /\.snowfall img \{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(rule).toMatch(/\btop: 0;/);
    expect(rule).not.toMatch(/\bbottom:/);
    // What moves it is the strip's transform alone.
    expect(/@keyframes snow-fall \{[^@]*\}/.exec(css)?.[0] ?? '').toMatch(/to \{\s*transform: translateY\(100%\);/);
  });

  it('nothing in the calendar is fixed to its foot except the trees, which come last', () => {
    // Anything fixed to the foot of the calendar moves each time the calendar grows while the
    // page arrives. The row of trees is the last thing in it, so it is only placed once.
    const footed = [...css.matchAll(/([^{}]+)\{[^}]*\bbottom: 0;[^}]*\}/g)].map((rule) => (rule[1] ?? '').trim().split('\n').pop()?.trim());
    expect(footed).toEqual(['.treeline', '.snowfall span']);
    const markup = source.slice(source.indexOf('<section'), source.indexOf('<style>'));
    expect(markup.indexOf('class="treeline"')).toBeGreaterThan(markup.lastIndexOf('</ol>'));
  });
});

describe('only tokens', () => {
  const COLOUR = /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/i;
  const withoutComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

  it('december.css sets tokens to other tokens and writes no colour of its own', () => {
    const css = withoutComments(readFileSync('src/styles/december.css', 'utf8'));
    expect(css).not.toMatch(COLOUR);
    const declarations = [...css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)];
    expect(declarations.length).toBeGreaterThan(0);
    for (const [, name, value] of declarations) expect(value, name).toMatch(/^var\(--[\w-]+\)$/);
  });

  it("the calendar's stylesheet writes no colour of its own either", () => {
    const source = readFileSync('src/components/Calendar.astro', 'utf8');
    const css = withoutComments(source.slice(source.indexOf('<style>')));
    expect(css).not.toMatch(COLOUR);
  });

  it('the pictures on the red ground use the colours those pairs were checked with', () => {
    const script = readFileSync('tools/make-art.mjs', 'utf8');
    for (const name of ['cat-amber', 'cat-green', 'cat-silver', 'paper']) expect(script.toLowerCase(), name).toContain(pick(light, name).toLowerCase());
  });
});
