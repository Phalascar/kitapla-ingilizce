// Konuşma alıştırmaları: telefonun konuşma tanıma servisiyle söyleneni yazıya çevirir
// (expo-speech-recognition) ve hedef cümleyle karşılaştırır.
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';

/** Cihazda konuşma tanıma var mı (yoksa "dinle ve tekrar et" moduna geçilir). */
export function recognitionAvailable(): boolean {
  try {
    return ExpoSpeechRecognitionModule.isRecognitionAvailable();
  } catch {
    return false;
  }
}

export async function askMicPermission(): Promise<boolean> {
  try {
    const r = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    return r.granted;
  } catch {
    return false;
  }
}

export function startListening() {
  ExpoSpeechRecognitionModule.start({
    lang: 'en-US',
    interimResults: true,
    continuous: false,
    maxAlternatives: 3,
  });
}

export function stopListening() {
  try {
    ExpoSpeechRecognitionModule.stop();
  } catch {
    // zaten durmuş
  }
}

export function abortListening() {
  try {
    ExpoSpeechRecognitionModule.abort();
  } catch {
    // zaten durmuş
  }
}

const NUMBERS: Record<string, string> = {
  '0': 'zero',
  '1': 'one',
  '2': 'two',
  '3': 'three',
  '4': 'four',
  '5': 'five',
  '6': 'six',
  '7': 'seven',
  '8': 'eight',
  '9': 'nine',
  '10': 'ten',
};

/** küçük harf, noktalama yok; "I'm" → "i am" gibi kısaltmalar açılır */
export function speechTokens(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/n't\b/g, ' not')
    .replace(/'m\b/g, ' am')
    .replace(/'re\b/g, ' are')
    .replace(/'ll\b/g, ' will')
    .replace(/'ve\b/g, ' have')
    .replace(/'d\b/g, ' would')
    .replace(/'s\b/g, '')
    .replace(/[^a-z0-9' ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => NUMBERS[w] ?? w);
}

export type SpeechCheck = { score: number; words: { w: string; ok: boolean }[] };

/** Hedef cümlenin kelimelerinden kaçı söylendi? (sıra önemsiz, her kelime bir kez sayılır) */
export function checkSpeech(target: string, heard: string[]): SpeechCheck {
  const shown = target.replace(/[.!?]+$/, '').split(/\s+/);
  let best: SpeechCheck = { score: 0, words: shown.map((w) => ({ w, ok: false })) };
  for (const h of heard) {
    const bag = speechTokens(h);
    const words = shown.map((w) => {
      const toks = speechTokens(w);
      const ok = toks.length > 0 && toks.every((t) => {
        const i = bag.indexOf(t);
        if (i < 0) return false;
        bag.splice(i, 1);
        return true;
      });
      return { w, ok };
    });
    const score = words.filter((x) => x.ok).length / Math.max(1, words.length);
    if (score > best.score) best = { score, words };
  }
  return best;
}

export const SPEECH_PASS = 0.7;
