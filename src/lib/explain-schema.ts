import { z } from 'zod';

/**
 * Yapay zekânın bir kelimeyi cümlesi içinde açıklarken döndürdüğü yanıtın şekli.
 * Sunucu bu şemayla Claude'dan yapılandırılmış yanıt ister; uygulama yalnızca türünü kullanır.
 */
export const ExplanationSchema = z.object({
  /** bu cümleye uyan kısa Türkçe anlam */
  meaning: z.string(),
  /** sözlükteki hali (ran → run, looking for → look for) */
  lemma: z.string(),
  /** Türkçe kelime türü: isim, fiil, sıfat… */
  partOfSpeech: z.string(),
  /** neden bu anlama geldiğine dair 1-2 cümlelik Türkçe not */
  note: z.string(),
  /** cümlenin tamamının doğal Türkçe çevirisi */
  sentenceTr: z.string(),
});

export type Explanation = z.infer<typeof ExplanationSchema>;
