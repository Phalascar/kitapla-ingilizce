// Öğrenme haritası: her seviye bir bölüm; bölümde kelime paketleri, gramer
// dersleri, okuma durakları ve en sonda bir seviye sınavı var.
import { router } from 'expo-router';

import { BOOKS, GLOSSARY, type Book, type Level } from './data';
import { GRAMMAR_LEVELS, type GrammarLesson } from './grammar';
import { mc, type Question } from './quiz';
import { seededShuffle } from './seed';
import type { AppState } from './store';

export const PATH_WORDS = require('@/data/path-words.json') as Record<string, string[]>;
export const PACK_SIZE = 8;

export type NodeKind = 'words' | 'lesson' | 'read' | 'check';

export type PathNode = {
  id: string;
  kind: NodeKind;
  lvl: Level;
  title: string;
  /** gramer dersi */
  lesson?: string;
  /** okuma durağının kitabı */
  book?: string;
  /** kelime paketi sırası */
  pack?: number;
};

export type PathUnit = { lvl: Level; title: string; nodes: PathNode[] };

/** okuma durağı için o seviyenin kısa kitapları (yoksa klasikler) */
function readingList(lvl: Level): Book[] {
  const short = BOOKS.filter((b) => b.lvl === lvl && !b.cls && (b.p ?? 99) <= 16);
  return short.length >= 3 ? short : BOOKS.filter((b) => b.lvl === lvl);
}

function buildPath(): PathUnit[] {
  return GRAMMAR_LEVELS.map(({ lvl, title, lessons }) => {
    const nodes: PathNode[] = [];
    const books = readingList(lvl);
    const words = PATH_WORDS[lvl] ?? [];
    let reads = 0;
    lessons.forEach((l: GrammarLesson, i) => {
      if ((i + 1) * PACK_SIZE <= words.length) {
        nodes.push({ id: `${lvl}-w${i}`, kind: 'words', lvl, title: `Kelimeler ${i + 1}`, pack: i });
      }
      nodes.push({ id: `${lvl}-g-${l.id}`, kind: 'lesson', lvl, title: l.title, lesson: l.id });
      if (i % 3 === 2 && books.length) {
        const b = books[(reads * 7) % books.length];
        nodes.push({ id: `${lvl}-r${reads}`, kind: 'read', lvl, title: b.t, book: b.id });
        reads++;
      }
    });
    nodes.push({ id: `${lvl}-check`, kind: 'check', lvl, title: `${lvl} seviye sınavı` });
    return { lvl, title, nodes };
  });
}

export const PATH: PathUnit[] = buildPath();
export const ALL_NODES: PathNode[] = PATH.flatMap((u) => u.nodes);
const NODE_BY_ID = new Map(ALL_NODES.map((n) => [n.id, n]));
export const getNode = (id: string) => NODE_BY_ID.get(id);

/** Okuma durağı: kısa kitap bitmeli, uzun kitapta 10 sayfa okunmalı. */
export function readGoal(book: Book | undefined): number {
  return Math.min(10, Math.max(1, (book?.p ?? 1) - 1));
}

export function isNodeDone(node: PathNode, s: Pick<AppState, 'path' | 'grammar' | 'books'>): boolean {
  if (s.path[node.id]) return true;
  if (node.kind === 'lesson') return !!(node.lesson && s.grammar[node.lesson]?.done);
  if (node.kind === 'read' && node.book) {
    const p = s.books[node.book];
    const book = BOOKS.find((b) => b.id === node.book);
    return !!p && (p.finished || p.page >= readGoal(book));
  }
  return false;
}

/** Kullanıcının seviyesinden başlayarak ilk bitmemiş durak. */
export function currentNode(s: Pick<AppState, 'path' | 'grammar' | 'books' | 'level'>): PathNode | undefined {
  const start = Math.max(0, PATH.findIndex((u) => u.lvl === (s.level ?? 'A1')));
  for (const u of PATH.slice(start)) for (const n of u.nodes) if (!isNodeDone(n, s)) return n;
  return ALL_NODES.find((n) => !isNodeDone(n, s));
}

export function nodeState(
  node: PathNode,
  s: Pick<AppState, 'path' | 'grammar' | 'books' | 'level'>,
  current: PathNode | undefined,
): 'done' | 'current' | 'open' | 'locked' {
  if (isNodeDone(node, s)) return 'done';
  if (current && node.id === current.id) return 'current';
  // kullanıcının seviyesinin altındaki bölümler hep açık
  const unitIdx = PATH.findIndex((u) => u.lvl === node.lvl);
  const userIdx = PATH.findIndex((u) => u.lvl === (s.level ?? 'A1'));
  if (unitIdx < userIdx) return 'open';
  const curIdx = current ? ALL_NODES.indexOf(current) : ALL_NODES.length;
  return ALL_NODES.indexOf(node) < curIdx ? 'open' : 'locked';
}

/** Haritadaki bir durağa gidilecek ekran */
export function openNode(node: PathNode) {
  if (node.kind === 'lesson' && node.lesson) router.push({ pathname: '/grammar/[id]', params: { id: node.lesson } });
  else if (node.kind === 'read' && node.book) router.push({ pathname: '/book/[id]', params: { id: node.book } });
  else router.push({ pathname: '/path/[node]', params: { node: node.id } });
}

export const NODE_ICON: Record<NodeKind, string> = { words: '🔤', lesson: '📘', read: '📖', check: '🏁' };

// ---------- kelime paketleri ve sorular ----------

export function packWords(lvl: Level, pack: number): { w: string; tr: string }[] {
  return (PATH_WORDS[lvl] ?? []).slice(pack * PACK_SIZE, (pack + 1) * PACK_SIZE).map((w) => ({ w, tr: shortTr(GLOSSARY[w] ?? '') }));
}

export function shortTr(meaning: string): string {
  let m = meaning.split(';')[0].split(',')[0].trim();
  if (m.length > 26) m = m.replace(/\s*\([^)]*\)/g, '').trim();
  return m;
}

/** Kelime sorusu: yarısı İngilizce → Türkçe, yarısı Türkçe → İngilizce. */
export function wordQuestions(words: { w: string; tr: string }[], others: { w: string; tr: string }[], seed: string): Question[] {
  const all = [...words, ...others];
  return seededShuffle(words, seed).map((word, i) => {
    const wrong = seededShuffle(
      all.filter((x) => x.w !== word.w && x.tr !== word.tr),
      `${seed}-${word.w}`,
    ).slice(0, 3);
    const opts = seededShuffle([word, ...wrong], `${seed}-o-${word.w}`);
    const a = opts.findIndex((x) => x.w === word.w);
    return i % 2 === 0
      ? mc(`“${word.w}” ne demek?`, opts.map((x) => x.tr), a)
      : mc(`“${word.tr}” İngilizcesi hangisi?`, opts.map((x) => x.w), a);
  });
}
