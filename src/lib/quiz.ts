// Gramer, TOEFL ve harita duraklarında ortak kullanılan soru tipleri.

export type Question =
  /** çoktan seçmeli: q içinde boşluk "___" olabilir */
  | { k: 'mc'; q: string; o: string[]; a: number; e?: string }
  /** boşluk doldurma: yazılan cevap a listesindekilerden biri olmalı */
  | { k: 'fill'; q: string; a: string[]; e?: string }
  /** kelimeleri sıraya koyma: a doğru cümle */
  | { k: 'order'; w: string[]; a: string; tr?: string; e?: string };

export const mc = (q: string, o: string[], a: number, e?: string): Question => ({ k: 'mc', q, o, a, ...(e ? { e } : {}) });
export const fill = (q: string, a: string | string[], e?: string): Question => ({
  k: 'fill',
  q,
  a: Array.isArray(a) ? a : [a],
  ...(e ? { e } : {}),
});
/** words: "I / every day / coffee / drink" biçiminde, a: doğru cümle */
export const order = (words: string, a: string, tr?: string, e?: string): Question => ({
  k: 'order',
  w: words.split(' / ').map((x) => x.trim()),
  a,
  ...(tr ? { tr } : {}),
  ...(e ? { e } : {}),
});

/** cevap karşılaştırması: büyük/küçük harf, kesme işareti, fazla boşluk ve sondaki noktalama önemsiz */
export function normalizeAnswer(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.!?,]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isCorrect(q: Question, answer: string | number): boolean {
  if (q.k === 'mc') return answer === q.a;
  if (q.k === 'fill') return q.a.some((x) => normalizeAnswer(x) === normalizeAnswer(String(answer)));
  return normalizeAnswer(q.a) === normalizeAnswer(String(answer));
}

/** Soruyu tek satır metin olarak (doğru cevabı göstermek için). */
export function correctText(q: Question): string {
  if (q.k === 'mc') return q.o[q.a];
  if (q.k === 'fill') return q.a[0];
  return q.a;
}
