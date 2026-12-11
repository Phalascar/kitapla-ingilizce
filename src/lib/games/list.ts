export type GameId =
  | 'where'
  | 'detective'
  | 'crossword'
  | 'wordsearch'
  | 'guess'
  | 'memory'
  | 'anagram'
  | 'speed'
  | 'synant'
  | 'hangman'
  | 'scramble'
  | 'dictation';

/** Günde bir kez oynanan, herkes için aynı bulmacalar */
export type DailyId = 'daily-guess' | 'daily-scramble' | 'daily-synant';

export type GameInfo = { id: GameId; emoji: string; name: string; desc: string; color: string };
export type DailyInfo = { id: DailyId; emoji: string; name: string; desc: string; color: string };

export const GAMES: GameInfo[] = [
  { id: 'where', emoji: '🔑', name: 'Anahtar Nerede?', desc: 'İpucunu dinle, saklanan eşyayı odada bul: in, on, under, next to.', color: '#E8459B' },
  { id: 'detective', emoji: '🕵️', name: 'Dedektif Kıpır', desc: 'Kısa İngilizce gizemleri oku, ipuçlarını topla, suçluyu bul.', color: '#334155' },
  { id: 'crossword', emoji: '🧩', name: 'Çapraz Bulmaca', desc: 'Türkçe ipuçlarından İngilizce kelimeleri bul, kareleri doldur.', color: '#2E6BE6' },
  { id: 'wordsearch', emoji: '🔎', name: 'Kelime Avı', desc: 'Harf tablosuna gizlenmiş kelimeleri yakala.', color: '#0E9AA7' },
  { id: 'guess', emoji: '🟩', name: 'Beş Harf', desc: 'Gizli 5 harfli kelimeyi 6 denemede bul.', color: '#1E9E5A' },
  { id: 'memory', emoji: '🃏', name: 'Hafıza Kartları', desc: 'Kartları çevir, İngilizceyi Türkçesiyle eşleştir.', color: '#7B4DE0' },
  { id: 'anagram', emoji: '🔤', name: 'Harf Karıştır', desc: 'Karışık harflerden doğru kelimeyi kur.', color: '#D97F00' },
  { id: 'speed', emoji: '⚡', name: 'Zamana Karşı', desc: '60 saniyede kaç kelime bilebilirsin? Seri yap, puanı katla.', color: '#D64545' },
  { id: 'synant', emoji: '⚖️', name: 'Eş mi, Zıt mı?', desc: 'İki kelime eş anlamlı mı, zıt anlamlı mı? Hızlı karar ver.', color: '#C2410C' },
  { id: 'hangman', emoji: '🪢', name: 'Adam Asmaca', desc: 'Türkçe ipucundan İngilizce kelimeyi harf harf bul.', color: '#4F46E5' },
  { id: 'scramble', emoji: '🧱', name: 'Cümle Kur', desc: 'Kitaplardan alınmış cümlelerin kelimelerini sıraya koy.', color: '#0F766E' },
  { id: 'dictation', emoji: '🎧', name: 'Dinle Yaz', desc: 'Kelimeyi dinle, doğru yaz. Yazım ve telaffuz bir arada.', color: '#9333EA' },
];

export const DAILY_GAMES: DailyInfo[] = [
  { id: 'daily-guess', emoji: '🟩', name: 'Günün Beş Harfi', desc: 'Herkes için aynı gizli kelime. Günde bir kez!', color: '#1E9E5A' },
  { id: 'daily-scramble', emoji: '🧱', name: 'Günün Cümleleri', desc: 'Kitaplardan bugünün 5 cümlesini kur.', color: '#0F766E' },
  { id: 'daily-synant', emoji: '⚖️', name: 'Günün Eş-Zıt Turu', desc: '10 çift kelime: eş mi, zıt mı?', color: '#C2410C' },
];

export const getGame = (id: string) => GAMES.find((g) => g.id === id);
export const getDaily = (id: string) => DAILY_GAMES.find((g) => g.id === id);
