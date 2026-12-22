// WCAG contrast ratio of two #rrggbb colours.
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
export const ratio = ([x, y]) => { const [hi, lo] = [light(x), light(y)].sort((m, n) => n - m); return `${((hi + 0.05) / (lo + 0.05)).toFixed(1)}:1`; };
