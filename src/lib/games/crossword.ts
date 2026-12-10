// Çapraz bulmaca üretici: kelimeleri ortak harflerinden kesiştirerek yerleştirir.
import { shuffle, type PoolWord } from './pool';

export type Dir = 'a' | 'd'; // a: soldan sağa (across), d: yukarıdan aşağı (down)

export type Entry = PoolWord & { row: number; col: number; dir: Dir; num: number };

export type Crossword = {
  rows: number;
  cols: number;
  /** çözüm harfleri; boş kare null */
  solution: (string | null)[][];
  entries: Entry[];
};

const SIZE = 15;

type Grid = (string | null)[][];

function cellsOf(w: string, row: number, col: number, dir: Dir) {
  return [...w].map((ch, i) => ({ ch, r: dir === 'd' ? row + i : row, c: dir === 'a' ? col + i : col }));
}

/** Kelime bu konuma konabilir mi? Konabiliyorsa kesişme sayısını döndürür, yoksa -1. */
function fit(grid: Grid, w: string, row: number, col: number, dir: Dir): number {
  const dr = dir === 'd' ? 1 : 0;
  const dc = dir === 'a' ? 1 : 0;
  const endR = row + dr * (w.length - 1);
  const endC = col + dc * (w.length - 1);
  if (row < 0 || col < 0 || endR >= SIZE || endC >= SIZE) return -1;
  // kelimenin hemen önü ve arkası boş olmalı
  const before = grid[row - dr]?.[col - dc];
  const after = grid[endR + dr]?.[endC + dc];
  if (before || after) return -1;
  let crossings = 0;
  for (const { ch, r, c } of cellsOf(w, row, col, dir)) {
    const cur = grid[r][c];
    if (cur) {
      if (cur !== ch) return -1;
      crossings++;
      continue;
    }
    // boş karenin yanları (kelimeye dik yönde) boş olmalı: yan yana yapışık kelime olmasın
    const side1 = grid[r + dc]?.[c + dr];
    const side2 = grid[r - dc]?.[c - dr];
    if (side1 || side2) return -1;
  }
  return crossings;
}

function place(grid: Grid, w: string, row: number, col: number, dir: Dir) {
  for (const { ch, r, c } of cellsOf(w, row, col, dir)) grid[r][c] = ch;
}

/**
 * Verilen kelimelerden en çok `target` tanesini yerleştiren bir bulmaca üretir.
 * Birkaç deneme yapıp en çok kelime sığanı seçer.
 */
export function buildCrossword(words: PoolWord[], target = 8): Crossword {
  let best: { placed: Omit<Entry, 'num'>[]; grid: Grid } | null = null;
  for (let attempt = 0; attempt < 12; attempt++) {
    const grid: Grid = Array.from({ length: SIZE }, () => Array<string | null>(SIZE).fill(null));
    const placed: Omit<Entry, 'num'>[] = [];
    // uzun kelimeler önce: kesişme şansı artar
    const queue = shuffle(words).sort((a, b) => b.w.length - a.w.length + (Math.random() - 0.5) * 3);
    const first = queue.shift()!;
    const r0 = Math.floor(SIZE / 2);
    const c0 = Math.floor((SIZE - first.w.length) / 2);
    place(grid, first.w, r0, c0, 'a');
    placed.push({ ...first, row: r0, col: c0, dir: 'a' });

    for (const word of queue) {
      if (placed.length >= target) break;
      let bestFit: { row: number; col: number; dir: Dir; score: number } | null = null;
      for (const p of placed) {
        const dir: Dir = p.dir === 'a' ? 'd' : 'a';
        for (let i = 0; i < p.w.length; i++) {
          for (let j = 0; j < word.w.length; j++) {
            if (p.w[i] !== word.w[j]) continue;
            const pr = p.dir === 'd' ? p.row + i : p.row;
            const pc = p.dir === 'a' ? p.col + i : p.col;
            const row = dir === 'd' ? pr - j : pr;
            const col = dir === 'a' ? pc - j : pc;
            const score = fit(grid, word.w, row, col, dir);
            if (score > 0 && (!bestFit || score + Math.random() * 0.5 > bestFit.score)) {
              bestFit = { row, col, dir, score };
            }
          }
        }
      }
      if (bestFit) {
        place(grid, word.w, bestFit.row, bestFit.col, bestFit.dir);
        placed.push({ ...word, row: bestFit.row, col: bestFit.col, dir: bestFit.dir });
      }
    }
    if (!best || placed.length > best.placed.length) best = { placed, grid };
    if (placed.length >= target) break;
  }

  // boş kenarları kırp
  const { placed, grid } = best!;
  let minR = SIZE, maxR = 0, minC = SIZE, maxC = 0;
  grid.forEach((line, r) =>
    line.forEach((ch, c) => {
      if (!ch) return;
      minR = Math.min(minR, r);
      maxR = Math.max(maxR, r);
      minC = Math.min(minC, c);
      maxC = Math.max(maxC, c);
    }),
  );
  const solution = grid.slice(minR, maxR + 1).map((line) => line.slice(minC, maxC + 1));

  // numaralar: soldan sağa, yukarıdan aşağı başlangıç karesine göre
  const starts = [...new Set(placed.map((p) => `${p.row - minR}:${p.col - minC}`))].sort((a, b) => {
    const [ar, ac] = a.split(':').map(Number);
    const [br, bc] = b.split(':').map(Number);
    return ar - br || ac - bc;
  });
  const entries: Entry[] = placed
    .map((p) => {
      const row = p.row - minR;
      const col = p.col - minC;
      return { ...p, row, col, num: starts.indexOf(`${row}:${col}`) + 1 };
    })
    .sort((a, b) => a.num - b.num || (a.dir === 'a' ? -1 : 1));

  return { rows: solution.length, cols: solution[0].length, solution, entries };
}

/** Bir girişin kareleri. */
export function entryCells(e: Entry) {
  return cellsOf(e.w, e.row, e.col, e.dir).map(({ r, c }) => ({ r, c }));
}
