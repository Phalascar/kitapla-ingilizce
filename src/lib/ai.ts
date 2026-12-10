import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

import type { Level } from '@/lib/data';
import type { Explanation } from '@/lib/explain-schema';

export type { Explanation };

/**
 * Yapay zekâ açıklaması sunucu ister (src/app/api/explain+api.ts). Web'de ve geliştirme
 * sırasında sunucu var; telefona kurulan APK'da sunucu yayında olmadığı için düğme gizlenir.
 */
export const AI_AVAILABLE = Platform.OS === 'web' || __DEV__;

/** Kullanıcıya gösterilebilecek Türkçe mesajlı hata. */
export class AiError extends Error {}

const PREFIX = 'kitapla-ingilizce:ai:v1:';
const memory = new Map<string, Explanation>();

/** kısa, sabit bir önbellek anahtarı (djb2) */
function hash(text: string) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/**
 * Kelimeyi bulunduğu cümle içinde yapay zekâya açıklatır.
 * Aynı kelime + cümle için cevap cihazda saklanır, ikinci kez sorulunca ücret ödenmez.
 */
export async function explainWord(req: { word: string; sentence: string; level?: Level }): Promise<Explanation> {
  const key = PREFIX + hash(`${req.word.toLowerCase()}|${req.sentence}`);

  const cached = memory.get(key) ?? (await readCache(key));
  if (cached) return cached;

  let res: Response;
  try {
    // geliştirme sırasında göreli adres telefonda da Expo sunucusuna gider
    res = await fetch('/api/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
  } catch {
    throw new AiError('Sunucuya bağlanamadık. İnternet bağlantını kontrol edip tekrar dene.');
  }

  const body = (await res.json().catch(() => null)) as { explanation?: Explanation; error?: string } | null;
  if (!res.ok || !body?.explanation) {
    throw new AiError(body?.error ?? 'Yapay zekâ şu an cevap veremedi. Biraz sonra tekrar dene.');
  }

  memory.set(key, body.explanation);
  AsyncStorage.setItem(key, JSON.stringify(body.explanation)).catch(() => {});
  return body.explanation;
}

async function readCache(key: string): Promise<Explanation | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    const value = JSON.parse(raw) as Explanation;
    memory.set(key, value);
    return value;
  } catch {
    return null;
  }
}
