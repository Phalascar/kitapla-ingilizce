// Kayıtlı ses dosyalarını metinle eşleştiren anahtar. Uygulama (speech.ts) ve
// ses üretme betiği (scripts/build-voice.mts) aynı kuralı kullanır.
// Bu dosya hiçbir şey içe aktarmaz.
export function voiceKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}
