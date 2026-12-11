// Gramer Yolu: her seviye bir bölüm; bölümde gramer dersleri (videosu olanlarda önce
// story tarzı video), araya ödül sandıkları ve en sonda bir seviye sınavı var. (Kelimeler kendi yolunda: lib/vocab.ts)
import { router } from 'expo-router';

import { videoForLesson, videoKey } from '@/data/grammar-videos';

import { type Level } from './data';
import { GRAMMAR_LEVELS, type LessonProgress } from './grammar';
import { mc, type Question } from './quiz';
import { seededShuffle } from './seed';
import type { AppState } from './store';
import type { VWord } from './vocab';

export type NodeKind = 'lesson' | 'video' | 'chest' | 'check';

export type PathNode = {
  id: string;
  kind: NodeKind;
  lvl: Level;
  title: string;
  /** gramer dersi */
  lesson?: string;
  /** gramer videosu (dersten önceki durak) */
  video?: string;
};

export type PathUnit = { lvl: Level; title: string; nodes: PathNode[] };

/** her kaç dersten sonra bir sandık */
const CHEST_EVERY = 4;

function buildPath(): PathUnit[] {
  return GRAMMAR_LEVELS.map(({ lvl, title, lessons }) => {
    const nodes: PathNode[] = [];
    lessons.forEach((l, i) => {
      const v = videoForLesson(l.id);
      if (v) nodes.push({ id: `${lvl}-v-${v.id}`, kind: 'video', lvl, title: v.en, lesson: l.id, video: v.id });
      nodes.push({ id: `${lvl}-g-${l.id}`, kind: 'lesson', lvl, title: l.title, lesson: l.id });
      if ((i + 1) % CHEST_EVERY === 0 && i + 1 < lessons.length) {
        nodes.push({ id: `${lvl}-chest${(i + 1) / CHEST_EVERY}`, kind: 'chest', lvl, title: 'Ödül sandığı' });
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

type PathState = Pick<AppState, 'path' | 'grammar' | 'level' | 'games'>;

export function isNodeDone(node: PathNode, s: Pick<AppState, 'path' | 'grammar' | 'games'>): boolean {
  if (s.path[node.id]) return true;
  const lessonDone = !!(node.lesson && s.grammar[node.lesson]?.done);
  if (node.kind === 'lesson') return lessonDone;
  // videosu izlenmiş ya da dersi zaten bitirilmiş
  if (node.kind === 'video') return lessonDone || !!(node.video && s.games[videoKey(node.video)]);
  return false;
}

/** Kullanıcının seviyesinden başlayarak ilk bitmemiş durak. */
export function currentNode(s: PathState): PathNode | undefined {
  const start = Math.max(0, PATH.findIndex((u) => u.lvl === (s.level ?? 'A1')));
  for (const u of PATH.slice(start)) for (const n of u.nodes) if (!isNodeDone(n, s)) return n;
  return ALL_NODES.find((n) => !isNodeDone(n, s));
}

export function nodeState(node: PathNode, s: PathState, current: PathNode | undefined): 'done' | 'current' | 'open' | 'locked' {
  if (isNodeDone(node, s)) return 'done';
  if (current && node.id === current.id) return 'current';
  // kullanıcının seviyesinin altındaki bölümler hep açık (sandıklar hariç)
  const unitIdx = PATH.findIndex((u) => u.lvl === node.lvl);
  const userIdx = PATH.findIndex((u) => u.lvl === (s.level ?? 'A1'));
  if (unitIdx < userIdx && node.kind !== 'chest') return 'open';
  const curIdx = current ? ALL_NODES.indexOf(current) : ALL_NODES.length;
  return ALL_NODES.indexOf(node) < curIdx ? 'open' : 'locked';
}

/** Haritadaki bir durağa gidilecek ekran (sandık haritanın kendisinde açılır) */
export function openNode(node: PathNode) {
  if (node.kind === 'lesson' && node.lesson) router.push({ pathname: '/grammar/[id]', params: { id: node.lesson } });
  else if (node.kind === 'video' && node.video) router.push({ pathname: '/video/[id]', params: { id: node.video } });
  else if (node.kind === 'check') router.push({ pathname: '/path/[node]', params: { node: node.id } });
}

export const NODE_ICON: Record<NodeKind, string> = { lesson: '✍️', video: '🎬', chest: '🎁', check: '🏆' };

/** Dersin yıldızları: en iyi sonuca göre 1–3 */
export function lessonStars(p: LessonProgress | undefined): number {
  if (!p?.done) return 0;
  return p.best >= 0.9 ? 3 : p.best >= 0.7 ? 2 : 1;
}

// ---------- yardımcılar ----------

export function shortTr(meaning: string): string {
  let m = meaning.split(';')[0].split(',')[0].trim();
  if (m.length > 26) m = m.replace(/\s*\([^)]*\)/g, '').trim();
  return m;
}

/** Kelime sorusu: yarısı İngilizce → Türkçe, yarısı Türkçe → İngilizce. */
export function wordQuestions(words: Pick<VWord, 'w' | 'tr'>[], others: Pick<VWord, 'w' | 'tr'>[], seed: string): Question[] {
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
