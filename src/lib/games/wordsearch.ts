// Kelime avı: kelimeleri harf tablosuna gizler, kalan kareleri rastgele harflerle doldurur.
import { shuffle, type PoolWord } from './pool';

export type Cell = { r: number; c: number };
export type Hidden = PoolWord & { cells: Cell[] };
export type WordSearch = { size: number; letters: string[][]; words: Hidden[] };

const EASY_DIRS = [
  [0, 1],
  [1, 0],
  [1, 1],
];
const ALL_DIRS = [...EASY_DIRS, [0, -1], [-1, 0], [-1, -1], [1, -1], [-1, 1]];

// İngilizcedeki harf sıklığına yakın dolgu (bulmaca daha doğal görünür)
const FILL = 'eeeeeeeeeeettttttttaaaaaaaoooooooiiiiiiinnnnnnnsssssshhhhhhrrrrrrddddllllcccuuummmwwffggyyppbbvkjxqz';

export function buildWordSearch(words: PoolWord[], size: number, hard: boolean, target = 7): WordSearch {
  const dirs = hard ? ALL_DIRS : EASY_DIRS;
  const grid: (string | null)[][] = Array.from({ length: size }, () => Array<string | null>(size).fill(null));
  const hidden: Hidden[] = [];

  for (const word of words.filter((x) => x.w.length <= size)) {
    if (hidden.length >= target) break;
    const tries = shuffle(
      Array.from({ length: size * size * dirs.length }, (_, i) => ({
        r: Math.floor(i / (size * dirs.length)),
        c: Math.floor(i / dirs.length) % size,
        d: dirs[i % dirs.length],
      })),
    );
    for (const { r, c, d } of tries) {
      const cells = [...word.w].map((_, i) => ({ r: r + d[0] * i, c: c + d[1] * i }));
      const ok = cells.every(
        ({ r: rr, c: cc }, i) => rr >= 0 && cc >= 0 && rr < size && cc < size && (!grid[rr][cc] || grid[rr][cc] === word.w[i]),
      );
      if (!ok) continue;
      cells.forEach(({ r: rr, c: cc }, i) => (grid[rr][cc] = word.w[i]));
      hidden.push({ ...word, cells });
      break;
    }
  }

  const letters = grid.map((line) => line.map((ch) => ch ?? FILL[Math.floor(Math.random() * FILL.length)]));
  return { size, letters, words: hidden };
}

/** İki kare arasında düz (yatay, dikey ya da çapraz) bir çizgi varsa kareleri döndürür. */
export function lineBetween(a: Cell, b: Cell): Cell[] | null {
  const dr = Math.sign(b.r - a.r);
  const dc = Math.sign(b.c - a.c);
  const len = Math.max(Math.abs(b.r - a.r), Math.abs(b.c - a.c));
  if (len === 0) return null;
  if (a.r !== b.r && a.c !== b.c && Math.abs(b.r - a.r) !== Math.abs(b.c - a.c)) return null;
  return Array.from({ length: len + 1 }, (_, i) => ({ r: a.r + dr * i, c: a.c + dc * i }));
}

export const sameCells = (x: Cell[], y: Cell[]) =>
  x.length === y.length &&
  (x.every((p, i) => p.r === y[i].r && p.c === y[i].c) || x.every((p, i) => p.r === y[y.length - 1 - i].r && p.c === y[y.length - 1 - i].c));
