// Telling the plain yurt from a tool's own mark, however the file was written.
//
// A tool carries the plain yurt on its blue disc as favicon.svg until it has drawn a mark of its
// own, and tools pass that file through different hands: the same drawing arrives with absolute
// commands and commas, or minified into short relative ones. Compared as text those differ, the
// hub would take the second for a mark of the tool's own, and then two tools would "own" the same
// drawing: the day one of them opened, the no-hints test would find the other's mark on the page
// and stop the deploy. So drawings are compared by their corners, not their spelling.

/**
 * A path of straight lines as its corners, absolute and rounded to a tenth: the same for one
 * shape whichever commands spell it. Null for a path with curves or arcs (the yurt has none).
 * @param {string} d
 * @returns {string | null}
 */
export function corners(d) {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? [];
  const shapes = [];
  let points = [];
  let x = 0;
  let y = 0;
  let start = [0, 0];
  let command = '';
  let i = 0;
  const number = () => Number(tokens[i++]);
  const isNumber = () => i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i]);
  const close = () => {
    if (points.length) shapes.push(points);
    points = [];
  };
  while (i < tokens.length) {
    if (!isNumber()) command = tokens[i++];
    else if (command === 'M') command = 'L';
    else if (command === 'm') command = 'l';
    else if (command === '' || /z/i.test(command)) return null;
    switch (command) {
      case 'M':
      case 'm':
        close();
        x = number() + (command === 'm' ? x : 0);
        y = number() + (command === 'm' ? y : 0);
        start = [x, y];
        break;
      case 'L':
      case 'l':
        x = number() + (command === 'l' ? x : 0);
        y = number() + (command === 'l' ? y : 0);
        break;
      case 'H':
      case 'h':
        x = number() + (command === 'h' ? x : 0);
        break;
      case 'V':
      case 'v':
        y = number() + (command === 'v' ? y : 0);
        break;
      case 'Z':
      case 'z':
        [x, y] = start;
        continue;
      default:
        return null;
    }
    if (Number.isNaN(x) || Number.isNaN(y)) return null;
    points.push([x, y]);
  }
  close();
  if (!shapes.length) return null;
  return shapes
    .map((shape) => {
      const round = shape.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).map((p) => p.replace(/-0\.0/g, '0.0'));
      // A shape that walks back to where it began says its first corner twice: once is enough.
      while (round.length > 1 && round.at(-1) === round[0]) round.pop();
      return round.join(',');
    })
    .join(';');
}

/** The drawn paths of an SVG, each as its corners (null where it has curves). */
export const pathsOf = (svg) => [...svg.matchAll(/\sd\s*=\s*["']([^"']+)["']/g)].map((match) => corners(match[1]));

/**
 * Whether a drawing is only the yurt on one plain ground (a disc, a square): Eurth's own mark,
 * not the tool's.
 * @param {string} svg the drawing in question
 * @param {string} yurt the plain yurt (eurth-yurt-circle.svg)
 */
export function isPlainYurt(svg, yurt) {
  const known = new Set(pathsOf(yurt));
  const drawn = pathsOf(svg);
  const others = (svg.match(/<(circle|rect|ellipse|polygon|polyline|line|text|image|use)\b/g) ?? []).length;
  return drawn.length > 0 && drawn.every((d) => d !== null && known.has(d)) && others <= 1;
}

/** How a drawing is compared with another: its shapes, in order, whatever the spelling. */
export function likeness(svg) {
  const drawn = pathsOf(svg);
  const others = (svg.match(/<(circle|rect|ellipse|polygon|polyline|line|text|image|use)\b[^>]*>/g) ?? []).map((tag) => tag.replace(/\s+/g, ' ').toLowerCase());
  if (drawn.some((d) => d === null)) return svg.replace(/\s+/g, '').replace(/["']/g, '"').toLowerCase();
  return JSON.stringify([drawn, others.sort()]);
}

/**
 * The ids whose drawing another id shares. A mark is one tool's own; a drawing that several
 * tools carry is a placeholder from a shared template, and showing it for one of them would
 * give the look of the others away.
 * @param {{ id: string, svg: string }[]} marks
 * @returns {Set<string>}
 */
export function shared(marks) {
  const seen = new Map();
  for (const { id, svg } of marks) {
    const key = likeness(svg);
    seen.set(key, [...(seen.get(key) ?? []), id]);
  }
  return new Set([...seen.values()].filter((ids) => ids.length > 1).flat());
}
