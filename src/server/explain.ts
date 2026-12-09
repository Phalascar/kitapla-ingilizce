// Yalnızca sunucuda çalışır (src/app/api/explain+api.ts içinden). Uygulama kodundan import etmeyin:
// Claude kimlik bilgileri bu dosyanın çalıştığı ortamdan okunur ve telefona gitmemelidir.
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';

import { ExplanationSchema, type Explanation } from '@/lib/explain-schema';

/** Tüm yapay zekâ çağrılarının modeli. Maliyet/hız için değiştirilecek tek yer burası. */
export const MODEL = 'claude-opus-5-5';

const SYSTEM = `You help Turkish speakers learn English while they read graded stories.
The learner tapped one word in a sentence. Explain that word as it is used in this sentence, in simple Turkish that a learner at the given CEFR level understands.

Fill the fields like this:
- meaning: the Turkish meaning that fits this sentence, short like a dictionary entry (1-4 words). Give two options separated by a comma only if both fit here.
- lemma: the English dictionary form. If the word is part of a phrasal verb or set phrase in this sentence (e.g. "look for", "give up", "once upon a time"), give the whole phrase.
- partOfSpeech: in Turkish (isim, fiil, sıfat, zarf, edat, bağlaç, zamir, özel isim, deyim, ...).
- note: one or two short Turkish sentences that help the learner remember: why it means this here, the phrase it belongs to, or a common confusion. Avoid grammar jargon.
- sentenceTr: a natural Turkish translation of the whole sentence.

If the word is the name of a person, animal character or place, set partOfSpeech to "özel isim", keep meaning as the name itself and say in note who or what it is if the sentence makes that clear.`;

/** Uç noktanın kullanıcıya gösterilecek Türkçe mesajla döndürdüğü hata. */
export class ExplainError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

let client: Anthropic | null = null;

export async function explainInContext(input: {
  word: string;
  sentence: string;
  level?: string;
}): Promise<Explanation> {
  const userText = [
    `Learner level: ${input.level ?? 'A1'}`,
    `Sentence: ${input.sentence}`,
    `Tapped word: ${input.word}`,
  ].join('\n');

  let response;
  try {
    // Kimlik bilgisi ortamdan okunur: ANTHROPIC_API_KEY ya da `ant auth login` oturumu.
    client ??= new Anthropic();
    response = await client.messages.parse({
      model: MODEL,
      max_tokens: 4000,
      system: SYSTEM,
      // sözlük araması gibi kısa bir iş: az düşünüp hızlı cevap versin
      output_config: { effort: 'low', format: zodOutputFormat(ExplanationSchema) },
      messages: [{ role: 'user', content: userText }],
    });
  } catch (error) {
    throw toExplainError(error);
  }

  if (response.stop_reason === 'refusal') {
    throw new ExplainError(422, 'Bu kelimeyi açıklayamadık. Başka bir kelime dene.');
  }
  if (!response.parsed_output) {
    console.error('[explain] yanıt ayrıştırılamadı, stop_reason:', response.stop_reason);
    throw new ExplainError(502, 'Yapay zekâ şu an cevap veremedi. Biraz sonra tekrar dene.');
  }
  return response.parsed_output;
}

function toExplainError(error: unknown): ExplainError {
  const notReady = 'Yapay zekâ henüz ayarlanmadı: sunucuda Claude anahtarı yok ya da geçersiz.';
  if (error instanceof Anthropic.CredentialsError) return new ExplainError(503, notReady);
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return new ExplainError(503, notReady);
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new ExplainError(429, 'Çok fazla istek geldi. Birkaç saniye sonra tekrar dene.');
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new ExplainError(502, 'Sunucu yapay zekâya bağlanamadı. Biraz sonra tekrar dene.');
  }
  if (error instanceof Anthropic.APIError) {
    console.error(`[explain] API hatası ${error.status}:`, error.message);
    return new ExplainError(502, 'Yapay zekâ şu an cevap veremedi. Biraz sonra tekrar dene.');
  }
  console.error('[explain] beklenmeyen hata:', error);
  return new ExplainError(500, 'Bir şeyler ters gitti. Biraz sonra tekrar dene.');
}
