// Dark -> light colour map for the architecture diagrams and the inline styles on the page.
// The build turns this into CSS that applies when <html data-theme="light">, so the SVG sources stay
// untouched. Every colour used in a diagram must appear here (a test enforces it).
export const LIGHT = {
  // surfaces
  '#0c2742': '#eef5fc', // tile fill
  '#0a2238': '#e3edf8', // band / zone fill
  '#071a2d': '#d9e6f4', // deep zone fill
  '#0e2a2a': '#e4f5ef', // green-tinted tile
  '#14281f': '#e1f4ea',
  // gradient stops
  '#12304f': '#e4eefa',
  '#0d2540': '#f1f6fc',
  '#3a2f1c': '#fbefd3',
  '#1f2a38': '#e9eef5',
  // outlines
  '#27496b': '#a9c0d8',
  '#24506f': '#b3c9de',
  '#2f6a8f': '#8fb0cc',
  '#3a5a9a': '#8ea5d8',
  '#2a7a63': '#7dbfa8',
  '#5a7088': '#6f879f',
  // accents (darkened for contrast on light surfaces)
  '#5cc8ff': '#0a78bd',
  '#8aa4ff': '#4a5fd1',
  '#f5b64a': '#b36b00',
  '#58d6a0': '#0f7f58',
  '#7f97b0': '#5a728b',
  // text
  '#e8f1fb': '#0b1f33',
  '#a9c2da': '#425b75',
  '#89dcff': '#0a62b8',
};

const keys = Object.keys(LIGHT);
export const isMapped = (hex) => keys.includes(hex.toLowerCase());
export const mapColors = (text) => text.replace(/#[0-9a-fA-F]{6}\b/g, (h) => LIGHT[h.toLowerCase()] ?? h);
export const hasMapped = (text) => (text.match(/#[0-9a-fA-F]{6}\b/g) ?? []).some(isMapped);
