import type { Level } from './data';

// Seviye testi: her seviyeden kelimeler. Kullanıcı Türkçe anlamını 4 şıktan seçer.
export const TEST_WORDS: Record<'A1' | 'A2' | 'B1' | 'B2', [string, string][]> = {
  A1: [
    ['apple', 'elma'], ['happy', 'mutlu'], ['sleep', 'uyumak'], ['house', 'ev'],
    ['water', 'su'], ['red', 'kırmızı'], ['friend', 'arkadaş'], ['morning', 'sabah'],
  ],
  A2: [
    ['borrow', 'ödünç almak'], ['journey', 'yolculuk'], ['quiet', 'sessiz'], ['invite', 'davet etmek'],
    ['careful', 'dikkatli'], ['village', 'köy'], ['enough', 'yeterli'], ['decide', 'karar vermek'],
  ],
  B1: [
    ['achieve', 'başarmak'], ['opinion', 'görüş, fikir'], ['improve', 'geliştirmek'], ['suggest', 'önermek'],
    ['environment', 'çevre'], ['rely', 'güvenmek, bel bağlamak'], ['reduce', 'azaltmak'], ['available', 'müsait, mevcut'],
  ],
  B2: [
    ['reluctant', 'isteksiz'], ['obvious', 'apaçık, belli'], ['evidence', 'kanıt'], ['assume', 'varsaymak'],
    ['sustain', 'sürdürmek'], ['consequence', 'sonuç (genelde olumsuz)'], ['thorough', 'titiz, ayrıntılı'], ['ambiguous', 'belirsiz, iki anlamlı'],
  ],
};

export const TEST_LEVELS = ['A1', 'A2', 'B1', 'B2'] as const;
export const QUESTIONS_PER_LEVEL = 4;
export const PASS_SCORE = 3;

export type Question = { level: Level; word: string; answer: string; options: string[] };

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Bir seviye için rastgele sorular üretir. */
export function makeQuestions(level: (typeof TEST_LEVELS)[number]): Question[] {
  const pool = TEST_WORDS[level];
  return shuffle(pool)
    .slice(0, QUESTIONS_PER_LEVEL)
    .map(([word, answer]) => {
      const distractors = shuffle(pool.filter(([w]) => w !== word).map(([, m]) => m)).slice(0, 3);
      return { level, word, answer, options: shuffle([answer, ...distractors]) };
    });
}
