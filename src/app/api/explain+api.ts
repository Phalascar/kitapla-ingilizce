import { ExplainError, explainInContext } from '@/server/explain';

const LEVELS = new Set(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const WORD = /^[A-Za-z][A-Za-z'’-]{0,39}$/;

/**
 * POST /api/explain  { word, sentence, level? }  →  { explanation } | { error }
 * Okurken dokunulan kelimeyi cümlesi içinde Claude'a açıklatır.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const word = typeof body?.word === 'string' ? body.word.trim() : '';
  const sentence = typeof body?.sentence === 'string' ? body.sentence.trim() : '';
  const level = typeof body?.level === 'string' && LEVELS.has(body.level) ? body.level : undefined;

  // yalnızca kitaptaki bir cümle ve içindeki tek bir kelime kabul edilir
  if (!WORD.test(word) || !sentence || sentence.length > 600 || !sentence.includes(word)) {
    return Response.json({ error: 'Geçersiz istek.' }, { status: 400 });
  }

  try {
    const explanation = await explainInContext({ word, sentence, level });
    return Response.json({ explanation });
  } catch (error) {
    if (error instanceof ExplainError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}
