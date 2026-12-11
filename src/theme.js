// ============================================================================
// THEME — one palette per mode, exposed to page markup as CSS variables.
// "Paper-cut sky": layered waves of cobalt, sky, tangerine, sunflower and
// coral over a deep indigo night. Text is indigo on light, cloud on dark.
// ============================================================================

export const PALETTE = {
  night: '#1A1650',
  cobalt: '#2F5BEA',
  sky: '#7CC6F2',
  tangerine: '#FF8A1E',
  sun: '#FFC23A',
  coral: '#FF5C8A',
  grape: '#7B4FD6',
  cloud: '#FFF6EA',
  // old names, still read by a few components
  yale: '#1A1650',
  poly: '#2F5BEA',
  air: '#7CC6F2',
  lav: '#FFC23A',
  pomp: '#FF5C8A',
};

export const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export const getPalette = (darkMode) =>
  darkMode
    ? {
        acc: '#FFC23A',
        accHi: '#FF8A1E',
        acc2: '#FF5C8A',
        accInk: '#1A1650',
        ink: '#FFF6EA',
        surface: 'rgba(255,255,255,0.05)',
        surfaceStrong: 'rgba(255,255,255,0.09)',
        line: 'rgba(255,246,234,0.14)',
        warpBg: '#14103F',
        stars: ['#FFC23A', '#FF8A1E', '#FF5C8A', '#7CC6F2', '#FFF6EA'],
      }
    : {
        acc: '#2F5BEA',
        accHi: '#FF8A1E',
        acc2: '#FF5C8A',
        accInk: '#FFFFFF',
        ink: '#1A1650',
        surface: 'rgba(255,255,255,0.75)',
        surfaceStrong: 'rgba(255,255,255,0.95)',
        line: 'rgba(26,22,80,0.14)',
        warpBg: '#E8EDFF',
        stars: ['#2F5BEA', '#FF8A1E', '#FF5C8A', '#FFC23A', '#7CC6F2'],
      };

export const cssVars = (p) => ({
  '--acc': p.acc,
  '--acc-soft': rgba(p.acc, 0.14),
  '--acc-line': rgba(p.acc, 0.4),
  '--acc-glow': rgba(p.acc, 0.45),
  '--acc-hi': p.accHi,
  '--acc2': p.acc2,
  '--acc-ink': p.accInk,
  '--ink': p.ink,
  '--surface': p.surface,
  '--surface-strong': p.surfaceStrong,
  '--line': p.line,
});
