/**
 * THE BLOCK ALPHABET
 *
 * Drawn for this site. Every letter is a function of its own width, so any
 * business name can be set to fill its line exactly while the strokes stay
 * the same weight: a short name gets wide letters, a long one narrow letters,
 * and neither ever looks stretched the way a scaled font does.
 *
 * Coordinates are y-down. A contour is a list of [x, y, radius?] corners.
 * The first contour is the outside; the rest are holes.
 */

export type Corner = readonly [x: number, y: number, r?: number];
export type Contour = readonly Corner[];

/** Everything a letter needs to know to draw itself. */
interface Cell {
  w: number;
  h: number;
  /** Upright stroke. */
  s: number;
  /** Level stroke. */
  b: number;
  /** Outer corner radius. */
  R: number;
  /** Inner corner radius. */
  q: number;
  cx: number;
  /** Optical middle, slightly above centre. */
  m: number;
}

interface Glyph {
  /** Width at rest, as a fraction of height. */
  width: number;
  draw: (c: Cell) => Contour[];
}

const box = (x0: number, y0: number, x1: number, y1: number, r = 0): Contour => [
  [x0, y0, r],
  [x1, y0, r],
  [x1, y1, r],
  [x0, y1, r],
];

const G: Record<string, Glyph> = {
  A: {
    width: 0.92,
    draw: ({ w, h, s, b, cx }) => {
      const t = s * 0.56;
      const lean = (cx - t) / h;
      const foot = s * 1.08;
      const bar = h * 0.19;
      const at = (y: number) => foot + (h - y) * lean;
      const top = Math.max(b * 1.1, h - (w - 2 * foot) / (2 * lean));
      const low = h - bar - b * 0.92;
      const out: Contour[] = [
        [
          [cx - t, 0],
          [cx + t, 0],
          [w, h],
          [w - foot, h],
          [w - at(h - bar), h - bar],
          [at(h - bar), h - bar],
          [foot, h],
          [0, h],
        ],
      ];
      if (low - top > 4) {
        out.push([
          [at(top), top],
          [w - at(top), top],
          [w - at(low), low],
          [at(low), low],
        ]);
      }
      return out;
    },
  },
  B: {
    width: 0.8,
    draw: ({ w, h, s, b, R, q, m }) => {
      const u = w * 0.955;
      const n = s * 0.4;
      return [
        [
          [0, 0],
          [u, 0, R],
          [u, m, R * 0.7],
          [u - n, m],
          [w, m, R * 0.7],
          [w, h, R],
          [0, h],
        ],
        [
          [s, b],
          [u - s, b, q],
          [u - s, m - b / 2, q],
          [s, m - b / 2],
        ],
        [
          [s, m + b / 2],
          [w - s, m + b / 2, q],
          [w - s, h - b, q],
          [s, h - b],
        ],
      ];
    },
  },
  C: {
    width: 0.8,
    draw: ({ w, h, s, b, R, q }) => [
      [
        [0, 0, R],
        [w, 0, R],
        [w, h * 0.37],
        [w - s, h * 0.37],
        [w - s, b, q],
        [s, b, q],
        [s, h - b, q],
        [w - s, h - b, q],
        [w - s, h * 0.63],
        [w, h * 0.63],
        [w, h, R],
        [0, h, R],
      ],
    ],
  },
  D: {
    width: 0.82,
    draw: ({ w, h, s, b, R, q }) => [
      [
        [0, 0],
        [w, 0, R * 1.25],
        [w, h, R * 1.25],
        [0, h],
      ],
      [
        [s, b],
        [w - s, b, q],
        [w - s, h - b, q],
        [s, h - b],
      ],
    ],
  },
  E: {
    width: 0.7,
    draw: ({ w, h, s, b, m }) => [
      [
        [0, 0],
        [w, 0],
        [w, b],
        [s, b],
        [s, m - b / 2],
        [w * 0.93, m - b / 2],
        [w * 0.93, m + b / 2],
        [s, m + b / 2],
        [s, h - b],
        [w, h - b],
        [w, h],
        [0, h],
      ],
    ],
  },
  F: {
    width: 0.67,
    draw: ({ w, h, s, b, m }) => [
      [
        [0, 0],
        [w, 0],
        [w, b],
        [s, b],
        [s, m - b * 0.36],
        [w * 0.92, m - b * 0.36],
        [w * 0.92, m + b * 0.64],
        [s, m + b * 0.64],
        [s, h],
        [0, h],
      ],
    ],
  },
  G: {
    width: 0.84,
    draw: ({ w, h, s, b, R, q }) => [
      [
        [0, 0, R],
        [w, 0, R],
        [w, h * 0.33],
        [w - s, h * 0.33],
        [w - s, b, q],
        [s, b, q],
        [s, h - b, q],
        [w - s, h - b, q],
        [w - s, h * 0.45 + b * 0.86],
        [Math.max(s + (w - 2 * s) * 0.45, w - s * 1.45), h * 0.45 + b * 0.86],
        [Math.max(s + (w - 2 * s) * 0.45, w - s * 1.45), h * 0.45],
        [w, h * 0.45],
        [w, h, R],
        [0, h, R],
      ],
    ],
  },
  H: {
    width: 0.84,
    draw: ({ w, h, s, b, m }) => [
      [
        [0, 0],
        [s, 0],
        [s, m - b / 2],
        [w - s, m - b / 2],
        [w - s, 0],
        [w, 0],
        [w, h],
        [w - s, h],
        [w - s, m + b / 2],
        [s, m + b / 2],
        [s, h],
        [0, h],
      ],
    ],
  },
  I: { width: 0.33, draw: ({ w, h }) => [box(0, 0, w, h)] },
  J: {
    width: 0.68,
    draw: ({ w, h, s, b, R, q }) => [
      [
        [w - s, 0],
        [w, 0],
        [w, h, R],
        [0, h, R],
        [0, h * 0.6],
        [s, h * 0.6],
        [s, h - b, q],
        [w - s, h - b, q],
      ],
    ],
  },
  K: {
    width: 0.86,
    draw: ({ w, h, s, m }) => {
      const arm = s * 1.26;
      const waist = s + (w - s) * 0.56;
      return [
        [
          [0, 0],
          [s, 0],
          [s, m - h * 0.13],
          [w - arm, 0],
          [w, 0],
          [waist, m],
          [w, h],
          [w - arm, h],
          [s, m + h * 0.16],
          [s, h],
          [0, h],
        ],
      ];
    },
  },
  L: {
    width: 0.66,
    draw: ({ w, h, s, b }) => [
      [
        [0, 0],
        [s, 0],
        [s, h - b],
        [w, h - b],
        [w, h],
        [0, h],
      ],
    ],
  },
  M: {
    width: 1.06,
    draw: ({ w, h, s, cx }) => [
      [
        [0, 0],
        [s * 1.16, 0],
        [cx, h * 0.47],
        [w - s * 1.16, 0],
        [w, 0],
        [w, h],
        [w - s, h],
        [w - s, h * 0.46],
        [cx + s * 0.28, h * 0.9],
        [cx - s * 0.28, h * 0.9],
        [s, h * 0.46],
        [s, h],
        [0, h],
      ],
    ],
  },
  N: {
    width: 0.88,
    draw: ({ w, h, s }) => [
      [
        [0, 0],
        [s * 1.12, 0],
        [w - s, h * 0.52],
        [w - s, 0],
        [w, 0],
        [w, h],
        [w - s * 1.12, h],
        [s, h * 0.48],
        [s, h],
        [0, h],
      ],
    ],
  },
  O: {
    width: 0.86,
    draw: ({ w, h, s, b, R, q }) => [box(0, 0, w, h, R * 1.2), box(s, b, w - s, h - b, q)],
  },
  P: {
    width: 0.78,
    draw: ({ w, h, s, b, R, q }) => {
      const p = h * 0.61;
      return [
        [
          [0, 0],
          [w, 0, R],
          [w, p, R],
          [s, p],
          [s, h],
          [0, h],
        ],
        [
          [s, b],
          [w - s, b, q],
          [w - s, p - b * 0.94, q],
          [s, p - b * 0.94],
        ],
      ];
    },
  },
  Q: {
    width: 0.88,
    draw: ({ w, h, s, b, R, q }) => [
      [
        [0, 0, R * 1.2],
        [w * 0.97, 0, R * 1.2],
        [w * 0.97, h * 0.76],
        [w, h * 0.84],
        [w, h],
        [0, h, R * 1.2],
      ],
      [
        [s, b, q],
        [w * 0.97 - s, b, q],
        [w * 0.97 - s, h * 0.66],
        [w * 0.97 - s * 1.35, h * 0.66],
        [w * 0.97 - s * 1.02, h - b],
        [s, h - b, q],
      ],
    ],
  },
  R: {
    width: 0.82,
    draw: ({ w, h, s, b, R, q }) => {
      const p = h * 0.545;
      const u = w * 0.975;
      return [
        [
          [0, 0],
          [u, 0, R],
          [u, p, R * 0.75],
          [u - s * 0.42, p],
          [w, p, R * 0.75],
          [w, h],
          [w - s, h],
          [w - s, p + b * 0.52, q],
          [s, p + b * 0.52],
          [s, h],
          [0, h],
        ],
        [
          [s, b],
          [u - s, b, q],
          [u - s, p - b * 0.48, q],
          [s, p - b * 0.48],
        ],
      ];
    },
  },
  S: {
    width: 0.78,
    draw: ({ w, h, s, b, R, q, m }) => [
      [
        [0, 0, R],
        [w, 0, R],
        [w, h * 0.325],
        [w - s, h * 0.325],
        [w - s, b, q],
        [s, b, q],
        [s, m - b / 2, q],
        [w, m - b / 2, R],
        [w, h, R],
        [0, h, R],
        [0, h * 0.665],
        [s, h * 0.665],
        [s, h - b, q],
        [w - s, h - b, q],
        [w - s, m + b / 2, q],
        [0, m + b / 2, R],
      ],
    ],
  },
  T: {
    width: 0.76,
    draw: ({ w, h, s, b, cx }) => [
      [
        [0, 0],
        [w, 0],
        [w, b],
        [cx + s * 0.53, b],
        [cx + s * 0.53, h],
        [cx - s * 0.53, h],
        [cx - s * 0.53, b],
        [0, b],
      ],
    ],
  },
  U: {
    width: 0.82,
    draw: ({ w, h, s, b, R, q }) => [
      [
        [0, 0],
        [s, 0],
        [s, h - b, q],
        [w - s, h - b, q],
        [w - s, 0],
        [w, 0],
        [w, h, R * 1.2],
        [0, h, R * 1.2],
      ],
    ],
  },
  V: {
    width: 0.9,
    draw: ({ w, h, s, cx }) => [
      [
        [0, 0],
        [s * 1.12, 0],
        [cx, h * 0.66],
        [w - s * 1.12, 0],
        [w, 0],
        [cx + s * 0.58, h],
        [cx - s * 0.58, h],
      ],
    ],
  },
  W: {
    width: 1.26,
    draw: ({ w, h, s, cx }) => {
      const f = s * 0.55;
      const l = w * 0.275;
      return [
        [
          [0, 0],
          [s * 1.06, 0],
          [l, h * 0.62],
          [cx - f, h * 0.06],
          [cx + f, h * 0.06],
          [w - l, h * 0.62],
          [w - s * 1.06, 0],
          [w, 0],
          [w - l + f, h],
          [w - l - f, h],
          [cx, h * 0.52],
          [l + f, h],
          [l - f, h],
        ],
      ];
    },
  },
  X: {
    width: 0.9,
    draw: ({ w, h, s, cx }) => [
      [
        [0, 0],
        [s * 1.24, 0],
        [cx, h * 0.27],
        [w - s * 1.24, 0],
        [w, 0],
        [cx + s * 0.78, h * 0.49],
        [w, h],
        [w - s * 1.24, h],
        [cx, h * 0.71],
        [s * 1.24, h],
        [0, h],
        [cx - s * 0.78, h * 0.49],
      ],
    ],
  },
  Y: {
    width: 0.88,
    draw: ({ w, h, s, cx }) => [
      [
        [0, 0],
        [s * 1.18, 0],
        [cx, h * 0.36],
        [w - s * 1.18, 0],
        [w, 0],
        [cx + s * 0.53, h * 0.62],
        [cx + s * 0.53, h],
        [cx - s * 0.53, h],
        [cx - s * 0.53, h * 0.62],
      ],
    ],
  },
  Z: {
    width: 0.76,
    draw: ({ w, h, s, b }) => [
      [
        [0, 0],
        [w, 0],
        [w, b * 1.15],
        [s * 1.28, h - b],
        [w, h - b],
        [w, h],
        [0, h],
        [0, h - b * 1.15],
        [w - s * 1.28, b],
        [0, b],
      ],
    ],
  },
  "0": {
    width: 0.8,
    draw: ({ w, h, s, b, R, q }) => [box(0, 0, w, h, R * 1.2), box(s, b, w - s, h - b, q)],
  },
  "1": {
    width: 0.5,
    draw: ({ w, h, s, b }) => [
      [
        [w - s * 1.05, 0],
        [w, 0],
        [w, h],
        [w - s * 1.05, h],
        [w - s * 1.05, b * 1.3],
        [0, b * 1.75],
        [0, b * 0.72],
      ],
    ],
  },
  "2": {
    width: 0.76,
    draw: ({ w, h, s, b, R, q, m }) => [
      [
        [0, 0, R],
        [w, 0, R],
        [w, m + b / 2, R],
        [s, m + b / 2, q],
        [s, h - b],
        [w, h - b],
        [w, h],
        [0, h],
        [0, m - b / 2, R],
        [w - s, m - b / 2, q],
        [w - s, b, q],
        [s, b, q],
        [s, h * 0.325],
        [0, h * 0.325],
      ],
    ],
  },
  "3": {
    width: 0.76,
    draw: ({ w, h, s, b, R, q, m }) => [
      [
        [0, 0, R],
        [w * 0.97, 0, R],
        [w * 0.97, m, R * 0.7],
        [w * 0.97 - s * 0.4, m],
        [w, m, R * 0.7],
        [w, h, R],
        [0, h, R],
        [0, h * 0.68],
        [s, h * 0.68],
        [s, h - b, q],
        [w - s, h - b, q],
        [w - s, m + b / 2, q],
        [s * 0.9, m + b / 2],
        [s * 0.9, m - b / 2],
        [w * 0.97 - s, m - b / 2, q],
        [w * 0.97 - s, b, q],
        [s, b, q],
        [s, h * 0.31],
        [0, h * 0.31],
      ],
    ],
  },
  "4": {
    width: 0.82,
    draw: ({ w, h, s, b }) => [
      [
        [w * 0.38, 0],
        [w - s * 0.3, 0],
        [w - s * 0.3, h * 0.6],
        [w, h * 0.6],
        [w, h * 0.6 + b],
        [w - s * 0.3, h * 0.6 + b],
        [w - s * 0.3, h],
        [w - s * 1.32, h],
        [w - s * 1.32, h * 0.6 + b],
        [0, h * 0.6 + b],
        [0, h * 0.56],
      ],
      [
        [w - s * 1.32, h * 0.3],
        [w - s * 1.32, h * 0.6],
        [w * 0.3, h * 0.6],
      ],
    ],
  },
  "5": {
    width: 0.76,
    draw: ({ w, h, s, b, R, q, m }) => [
      [
        [0, 0],
        [w * 0.95, 0],
        [w * 0.95, b],
        [s, b],
        [s, m - b * 0.62],
        [w, m - b * 0.62, R],
        [w, h, R],
        [0, h, R],
        [0, h * 0.67],
        [s, h * 0.67],
        [s, h - b, q],
        [w - s, h - b, q],
        [w - s, m + b * 0.38, q],
        [0, m + b * 0.38],
      ],
    ],
  },
  "6": {
    width: 0.78,
    draw: ({ w, h, s, b, R, q, m }) => [
      [
        [0, 0, R],
        [w, 0, R],
        [w, h * 0.3],
        [w - s, h * 0.3],
        [w - s, b, q],
        [s, b, q],
        [s, m - b * 0.62],
        [w, m - b * 0.62, R],
        [w, h, R],
        [0, h, R],
      ],
      box(s, m + b * 0.38, w - s, h - b, q),
    ],
  },
  "7": {
    width: 0.74,
    draw: ({ w, h, s, b }) => [
      [
        [0, 0],
        [w, 0],
        [w, b * 1.1],
        [s * 1.5, h],
        [s * 0.35, h],
        [w - s * 1.2, b],
        [0, b],
      ],
    ],
  },
  "8": {
    width: 0.8,
    draw: ({ w, h, s, b, R, q, m }) => {
      const i = w * 0.03;
      return [
        [
          [i, 0, R],
          [w - i, 0, R],
          [w - i, m, R * 0.7],
          [w - i - s * 0.35, m],
          [w, m, R * 0.7],
          [w, h, R],
          [0, h, R],
          [0, m, R * 0.7],
          [i + s * 0.35, m],
          [i, m, R * 0.7],
        ],
        box(s + i, b, w - s - i, m - b / 2, q),
        box(s, m + b / 2, w - s, h - b, q),
      ];
    },
  },
  "9": {
    width: 0.78,
    draw: ({ w, h, s, b, R, q, m }) => [
      [
        [0, 0, R],
        [w, 0, R],
        [w, h, R],
        [0, h, R],
        [0, h * 0.7],
        [s, h * 0.7],
        [s, h - b, q],
        [w - s, h - b, q],
        [w - s, m + b * 0.72],
        [0, m + b * 0.72, R],
      ],
      box(s, b, w - s, m - b * 0.28, q),
    ],
  },
  "&": {
    width: 0.94,
    draw: ({ w, h, s, b, R, q, m }) => {
      const a = w * 0.74;
      const n = s * 0.36;
      return [
        [
          [w * 0.04, 0, R],
          [a, 0, R],
          [a, h * 0.3],
          [a - s, h * 0.3],
          [a - s, b, q],
          [s + w * 0.04, b, q],
          [s + w * 0.04, m - b / 2, q],
          [a + s * 0.02, m - b / 2],
          [a + s * 0.02, h * 0.31],
          [w - s * 0.02, h * 0.31],
          [w - s * 0.02, m - b / 2],
          [w, m - b / 2],
          [w, m + b / 2],
          [w - s * 0.02, m + b / 2],
          [w - s * 0.02, h, R],
          [0, h, R],
          [0, m, R * 0.7],
          [w * 0.04 + n, m],
          [w * 0.04, m, R * 0.7],
        ],
        box(s, m + b / 2, a + s * 0.02, h - b, q),
      ];
    },
  },
  "'": { width: 0.26, draw: ({ w, h }) => [[[0, 0], [w, 0], [w * 0.82, h * 0.36], [w * 0.18, h * 0.36]]] },
  ".": { width: 0.3, draw: ({ w, h, b }) => [box(0, h - b * 1.15, w, h)] },
  ",": {
    width: 0.3,
    draw: ({ w, h, b }) => [[[0, h - b * 1.15], [w, h - b * 1.15], [w, h], [w * 0.5, h * 1.13], [w * 0.1, h * 1.13], [w * 0.36, h], [0, h]]],
  },
  "-": { width: 0.42, draw: ({ w, h, b }) => [box(0, h * 0.5 - b * 0.5, w, h * 0.5 + b * 0.5)] },
  "+": {
    width: 0.66,
    draw: ({ w, h, b, cx }) => {
      const y = h * 0.54;
      const a = b * 0.52;
      const l = w / 2;
      return [
        [
          [cx - a, y - l],
          [cx + a, y - l],
          [cx + a, y - a],
          [w, y - a],
          [w, y + a],
          [cx + a, y + a],
          [cx + a, y + l],
          [cx - a, y + l],
          [cx - a, y + a],
          [0, y + a],
          [0, y - a],
          [cx - a, y - a],
        ],
      ];
    },
  },
  "/": { width: 0.6, draw: ({ w, h, s }) => [[[w - s * 0.9, 0], [w, 0], [s * 0.9, h], [0, h]]] },
  "!": {
    width: 0.32,
    draw: ({ w, h, b }) => [[[0, 0], [w, 0], [w * 0.86, h * 0.66], [w * 0.14, h * 0.66]], box(w * 0.04, h - b * 1.05, w * 0.96, h)],
  },
  "?": {
    width: 0.74,
    draw: ({ w, h, s, b, R, q, m, cx }) => [
      [
        [0, 0, R],
        [w, 0, R],
        [w, m + b * 0.62, R],
        [cx + s * 0.5, m + b * 0.62],
        [cx + s * 0.5, h * 0.72],
        [cx - s * 0.5, h * 0.72],
        [cx - s * 0.5, m - b * 0.4, q],
        [w - s, m - b * 0.4, q],
        [w - s, b, q],
        [s, b, q],
        [s, h * 0.33],
        [0, h * 0.33],
      ],
      box(cx - s * 0.52, h - b * 1.0, cx + s * 0.52, h),
    ],
  },
};

/** Characters the alphabet draws itself. Anything else falls back to type. */
export const hasGlyph = (ch: string) => ch in G;

export interface Letter {
  ch: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Building height for this letter, 0–1. */
  z: number;
  /** Position in the whole name, spaces excluded. */
  i: number;
}

export interface Layout {
  letters: Letter[];
  lines: string[];
  /** Tight box around the letters. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Height of one line. */
  cap: number;
  gap: number;
}

const SPACE = 0.34;

/** Scripts whose letters join up, stack or run from the right. A line stands as one block. */
const JOINED =
  /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Oriya}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Sinhala}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}\p{Script=Tibetan}\p{Script=Mongolian}]/u;
/** Scripts with capitals, which can fill the whole height of a block. */
const CAPITALS = /[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{N}]/u;

const cut = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("en", { granularity: "grapheme" }) : null;
/** What stands up on its own: a letter with its accents, or a whole joined line. */
const pieces = (line: string): string[] =>
  JOINED.test(line) ? [line] : cut ? Array.from(cut.segment(line), (s) => s.segment) : [...line];

const naturalWidth = (ch: string) => G[ch]?.width ?? (JOINED.test(ch) ? Math.max(0.8, ch.replace(/\p{M}/gu, "").length * 0.6) : 0.8);

/** Size and baseline for a letter we have to set in type. */
export const typeset = (l: Letter) => (CAPITALS.test(l.ch) ? { size: l.h * 1.36, base: l.h } : { size: l.h, base: l.h * 0.82 });

/** What the alphabet will actually set: capitals, one space at a time. */
export function normalise(raw: string): string {
  return raw
    .normalize("NFC")
    .replace(/[\u2018\u2019\u0060\u00b4]/g, "'")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\p{L}\p{N}\p{M} &'.,+/!?-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleUpperCase("en-US")
    .slice(0, 48);
}

/** Company endings nobody paints on the wall. */
const SUFFIX = /[ ,]+(LTD|LIMITED|LLC|INC|PLC|CO|CORP|PTY|PVT|\(PTY\)|PTY LTD|PVT LTD)\.?$/;
export function shorten(name: string): string {
  let out = name;
  if (out.length > 14) {
    for (let k = 0; k < 2; k++) out = out.replace(SUFFIX, "");
  }
  return out || name;
}

const measure = (line: string, tracking: number) => {
  let w = 0;
  let letters = 0;
  for (const ch of pieces(line)) {
    if (ch === " ") w += SPACE;
    else {
      w += naturalWidth(ch);
      letters++;
    }
  }
  return w + tracking * Math.max(0, letters - 1);
};

/** Every way to break words over at most `max` lines. */
function breaks(words: string[], max: number): string[][] {
  if (max <= 1 || words.length <= 1) return [[words.join(" ")]];
  const out: string[][] = [[words.join(" ")]];
  for (let i = 1; i < words.length; i++) {
    for (const rest of breaks(words.slice(i), max - 1)) {
      out.push([words.slice(0, i).join(" "), ...rest]);
    }
  }
  return out;
}

/** Stable little random numbers, so a name always gets the same skyline. */
export function seeded(seed: string) {
  let a = 2166136261;
  for (let i = 0; i < seed.length; i++) a = Math.imul(a ^ seed.charCodeAt(i), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface LayoutOptions {
  maxLines?: number;
  align?: "left" | "center";
  tracking?: number;
  leading?: number;
  /** How far a letter may widen or narrow from rest. */
  stretch?: [number, number];
}

/** Set a name inside a box, choosing the line breaks that fill it best. */
export function layout(name: string, boxW: number, boxH: number, opts: LayoutOptions = {}): Layout {
  const { maxLines = 3, align = "left", tracking = 0.075, leading = 0.13, stretch = [0.66, 1.55] } = opts;
  const words = name.split(" ").filter(Boolean);
  const limit = Math.min(maxLines, Math.max(1, words.length));
  let best: { lines: string[]; cap: number; score: number } | null = null;

  for (const lines of breaks(words, limit)) {
    const n = lines.length;
    const natural = lines.map((l) => Math.max(0.2, measure(l, tracking)));
    // Tallest letters that still let the longest line fit when squeezed.
    const byHeight = boxH / (n + leading * (n - 1));
    const byWidth = Math.min(...natural.map((w) => boxW / (w * stretch[0])));
    const cap = Math.min(byHeight, byWidth);
    let ink = 0;
    for (const w of natural) ink += Math.min(boxW, w * cap * stretch[1]) * cap;
    const uneven = Math.max(...natural) / Math.min(...natural);
    const score = ink * (1 - Math.min(0.35, (uneven - 1) * 0.07));
    if (!best || score > best.score) best = { lines, cap, score };
  }

  const { lines, cap } = best!;
  const gap = cap * leading;
  const rand = seeded(name);
  const letters: Letter[] = [];
  let widest = 0;
  let i = 0;
  const total = lines.length * cap + (lines.length - 1) * gap;
  const y0 = (boxH - total) / 2;

  lines.forEach((line, row) => {
    const natural = measure(line, tracking);
    const f = Math.min(stretch[1], Math.max(stretch[0], boxW / (natural * cap)));
    const lineW = natural * cap * f;
    let x = align === "center" ? (boxW - lineW) / 2 : 0;
    widest = Math.max(widest, lineW);
    for (const ch of pieces(line)) {
      if (ch === " ") {
        x += SPACE * cap * f;
        continue;
      }
      const w = naturalWidth(ch) * cap * f;
      letters.push({ ch, x, y: y0 + row * (cap + gap), w, h: cap, z: 0.62 + rand() * 0.38, i: i++ });
      x += w + tracking * cap * f;
    }
  });

  return {
    letters,
    lines,
    x: align === "center" ? (boxW - widest) / 2 : 0,
    y: y0,
    w: widest,
    h: total,
    cap,
    gap,
  };
}

/** The contours of one letter, in its own cell. */
export function contours(ch: string, w: number, h: number): Contour[] {
  const f = w / (naturalWidth(ch) * h);
  const s = h * 0.268 * Math.pow(f, 0.55);
  const b = h * 0.212;
  const R = Math.min(h * 0.24, w * 0.32);
  const cell: Cell = { w, h, s: Math.min(s, w * 0.42), b, R, q: h * 0.045, cx: w / 2, m: h * 0.485 };
  return (G[ch] ?? G.O)!.draw(cell);
}

type PathSink = Pick<CanvasPath, "moveTo" | "lineTo" | "arcTo" | "closePath">;

/** Trace a rounded contour, starting from the middle of its first edge. */
export function trace(p: PathSink, c: Contour, ox = 0, oy = 0) {
  const n = c.length;
  const at = (i: number) => c[(i + n) % n]!;
  const mx = (at(-1)[0] + at(0)[0]) / 2;
  const my = (at(-1)[1] + at(0)[1]) / 2;
  p.moveTo(ox + mx, oy + my);
  for (let i = 0; i < n; i++) {
    const [x, y, r = 0] = at(i);
    const nxt = at(i + 1);
    const prv = at(i - 1);
    if (r > 0) {
      const a = Math.hypot(x - prv[0], y - prv[1]);
      const z = Math.hypot(nxt[0] - x, nxt[1] - y);
      const rr = Math.max(0, Math.min(r, a * (prv[2] ? 0.5 : 1), z * (nxt[2] ? 0.5 : 1)));
      p.arcTo(ox + x, oy + y, ox + (x + nxt[0]) / 2, oy + (y + nxt[1]) / 2, rr);
    } else {
      p.lineTo(ox + x, oy + y);
    }
  }
  p.closePath();
}

/** SVG path data for a letter. Used where a drawing must exist without scripts. */
export function svgPath(ch: string, x: number, y: number, w: number, h: number): string {
  let d = "";
  let px = 0;
  let py = 0;
  const f = (n: number) => (Math.round(n * 10) / 10).toString();
  const sink: PathSink = {
    moveTo: (a, b) => {
      d += `M${f(a)} ${f(b)}`;
      px = a;
      py = b;
    },
    lineTo: (a, b) => {
      d += `L${f(a)} ${f(b)}`;
      px = a;
      py = b;
    },
    arcTo: (x1, y1, x2, y2, r) => {
      const a1 = Math.hypot(px - x1, py - y1) || 1;
      const a2 = Math.hypot(x2 - x1, y2 - y1) || 1;
      const ux = (px - x1) / a1;
      const uy = (py - y1) / a1;
      const vx = (x2 - x1) / a2;
      const vy = (y2 - y1) / a2;
      const cos = Math.max(-1, Math.min(1, ux * vx + uy * vy));
      const half = Math.acos(cos) / 2;
      if (r < 0.05 || half < 0.02 || half > 1.55) {
        sink.lineTo(x1, y1);
        return;
      }
      const t = r / Math.tan(half);
      sink.lineTo(x1 + ux * t, y1 + uy * t);
      const ex = x1 + vx * t;
      const ey = y1 + vy * t;
      const sweep = ux * vy - uy * vx < 0 ? 1 : 0;
      d += `A${f(r)} ${f(r)} 0 0 ${sweep} ${f(ex)} ${f(ey)}`;
      px = ex;
      py = ey;
    },
    closePath: () => {
      d += "Z";
    },
  };
  for (const c of contours(ch, w, h)) trace(sink, c, x, y);
  return d;
}
