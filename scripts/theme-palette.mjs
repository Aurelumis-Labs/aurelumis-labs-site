// Dark -> light and olive colour maps for the architecture diagrams and the inline styles on the page.
// The build turns these into CSS that applies from <html data-theme> and <html data-skin>, so the SVG sources stay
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

// Charcoal and olive theme (data-skin="olive"), same source colours.
export const OLIVE = {
  '#0c2742': '#2a2b25',
  '#0a2238': '#242520',
  '#071a2d': '#1d1e1a',
  '#0e2a2a': '#1f201c',
  '#14281f': '#14281f',
  '#12304f': '#33352e',
  '#0d2540': '#292a25',
  '#3a2f1c': '#3a2f1c',
  '#1f2a38': '#2e2f29',
  '#27496b': '#3f491e',
  '#24506f': '#40491e',
  '#2f6a8f': '#525e27',
  '#3a5a9a': '#5c692b',
  '#2a7a63': '#2a7a63',
  '#5a7088': '#777b67',
  '#5cc8ff': '#ceda81',
  '#8aa4ff': '#dce5a4',
  '#f5b64a': '#f5b64a',
  '#58d6a0': '#58d6a0',
  '#7f97b0': '#9da18e',
  '#e8f1fb': '#f3f4ef',
  '#a9c2da': '#c5c7bc',
  '#89dcff': '#dce4a4',
};

// Charcoal and olive theme in light mode.
export const OLIVE_LIGHT = {
  '#0c2742': '#f6f7f3',
  '#0a2238': '#f0f1ea',
  '#071a2d': '#e9ebe2',
  '#0e2a2a': '#e4f5ef',
  '#14281f': '#e1f4ea',
  '#12304f': '#f1f2ec',
  '#0d2540': '#f8f8f5',
  '#3a2f1c': '#fbefd3',
  '#1f2a38': '#f1f2ec',
  '#27496b': '#c4c6bb',
  '#24506f': '#cbcdc4',
  '#2f6a8f': '#b2b5a6',
  '#3a5a9a': '#d2dd89',
  '#2a7a63': '#7dbfa8',
  '#5a7088': '#8d927c',
  '#5cc8ff': '#566328',
  '#8aa4ff': '#7b8d39',
  '#f5b64a': '#b36b00',
  '#58d6a0': '#0f7f58',
  '#7f97b0': '#797d68',
  '#e8f1fb': '#22231e',
  '#a9c2da': '#606453',
  '#89dcff': '#546027',
};

const keys = Object.keys(LIGHT);
export const isMapped = (hex) => keys.includes(hex.toLowerCase());
export const mapColors = (text, map = LIGHT) => text.replace(/#[0-9a-fA-F]{6}\b/g, (h) => map[h.toLowerCase()] ?? h);
export const hasMapped = (text) => (text.match(/#[0-9a-fA-F]{6}\b/g) ?? []).some(isMapped);
