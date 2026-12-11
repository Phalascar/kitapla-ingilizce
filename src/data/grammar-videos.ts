// Gramer videoları: seslendirmesiz, kendiliğinden akan kısa hareketli anlatımlar.
// Her video bir gramer dersine bağlıdır (lesson). Anlatımlar ve örnekler bu uygulama
// için yazıldı. Kelime listelerinde başında * olan kelime renkle vurgulanır.
import type { Level } from '@/lib/data';

export type VScene =
  /** açılış: büyük başlık */
  | { t: 'title'; big: string; sub: string; emoji: string }
  /** kalıp: parçalar tek tek uçarak gelir */
  | { t: 'rule'; parts: string[]; tr: string }
  /** iki sütunlu tablo: satırlar sırayla kayar */
  | { t: 'table'; head?: [string, string]; rows: [string, string][]; tr: string }
  /** örnek cümle: kelimeler tek tek düşer */
  | { t: 'example'; words: string[]; tr: string; emoji?: string }
  /** dönüşüm: cümlenin kelimeleri yer değiştirir (olumsuz, soru) */
  | { t: 'morph'; label: string; from: string[]; to: string[]; tr: string }
  /** sık hata: yanlışın üstü çizilir, doğrusu gelir */
  | { t: 'tip'; wrong: string; right: string; tr: string }
  /** hızlı soru: video cevap verilene kadar bekler */
  | { t: 'quiz'; q: string; options: string[]; answer: number };

export type GrammarVideo = {
  id: string;
  /** bağlı gramer dersi */
  lesson: string;
  lvl: Level;
  emoji: string;
  title: string;
  en: string;
  color: string;
  scenes: VScene[];
};

export const VIDEOS: GrammarVideo[] = [
  {
    id: 'to-be',
    lesson: 'to-be',
    lvl: 'A1',
    emoji: '🙋',
    title: 'Olmak fiili',
    en: 'am / is / are',
    color: '#8B5CF6',
    scenes: [
      { t: 'title', big: 'am / is / are', sub: 'Türkçedeki "-im, -sin, -dir" ekleri', emoji: '🙋' },
      {
        t: 'table',
        rows: [
          ['I', 'am'],
          ['he / she / it', 'is'],
          ['you / we / they', 'are'],
        ],
        tr: 'Özneye göre üç biçim var. Hangisinin geleceğini özne belirler.',
      },
      { t: 'example', words: ['I', '*am', 'a', 'student', '.'], tr: 'Ben öğrenciyim.', emoji: '🎒' },
      { t: 'example', words: ['She', '*is', 'my', 'sister', '.'], tr: 'O benim kız kardeşim.', emoji: '👧' },
      { t: 'example', words: ['We', '*are', 'at', 'home', '.'], tr: 'Evdeyiz.', emoji: '🏠' },
      {
        t: 'table',
        head: ['uzun', 'kısa'],
        rows: [
          ['I am', "I'm"],
          ['she is', "she's"],
          ['they are', "they're"],
        ],
        tr: 'Konuşurken çoğunlukla kısa hâlini kullanırız.',
      },
      { t: 'morph', label: 'Olumsuz: fiilden sonra not', from: ['She', 'is', 'happy', '.'], to: ['She', 'is', '*not', 'happy', '.'], tr: 'O mutlu değil.' },
      { t: 'morph', label: 'Soru: fiil öne geçer', from: ['You', 'are', 'ready', '.'], to: ['*Are', 'you', 'ready', '?'], tr: 'Hazır mısın?' },
      { t: 'tip', wrong: 'I student.', right: 'I am a student.', tr: '"am" atlanmaz; meslekten önce "a" gelir.' },
      { t: 'quiz', q: 'My brother ___ tall.', options: ['am', 'is', 'are'], answer: 1 },
      { t: 'quiz', q: 'They ___ at school.', options: ['is', 'am', 'are'], answer: 2 },
    ],
  },
  {
    id: 'there-is',
    lesson: 'there-is',
    lvl: 'A1',
    emoji: '📍',
    title: 'Var / yok',
    en: 'There is / There are',
    color: '#0EA5E9',
    scenes: [
      { t: 'title', big: 'There is / There are', sub: '"Var" demenin yolu', emoji: '📍' },
      {
        t: 'table',
        rows: [
          ['bir şey', 'There is'],
          ['birden çok şey', 'There are'],
        ],
        tr: 'Tek bir şey için "is", çoğul için "are".',
      },
      { t: 'example', words: ['There', '*is', 'a', 'cat', 'on', 'the', 'sofa', '.'], tr: 'Kanepede bir kedi var.', emoji: '🐱' },
      { t: 'example', words: ['There', '*are', 'two', 'apples', 'in', 'the', 'bag', '.'], tr: 'Çantada iki elma var.', emoji: '🍎' },
      { t: 'morph', label: 'Olumsuz: is not / are not', from: ['There', 'is', 'a', 'park', 'here', '.'], to: ['There', 'is', '*not', 'a', 'park', 'here', '.'], tr: 'Burada park yok.' },
      {
        t: 'morph',
        label: 'Soru: is / are öne geçer',
        from: ['There', 'are', 'eggs', 'in', 'the', 'fridge', '.'],
        to: ['*Are', 'there', 'eggs', 'in', 'the', 'fridge', '?'],
        tr: 'Buzdolabında yumurta var mı?',
      },
      { t: 'tip', wrong: 'In my room has a bed.', right: 'There is a bed in my room.', tr: '"Var" demek için "has" değil, "there is" kullanılır.' },
      { t: 'quiz', q: 'There ___ three books on the desk.', options: ['is', 'are'], answer: 1 },
      { t: 'quiz', q: 'There ___ a bird in the tree.', options: ['is', 'are'], answer: 0 },
    ],
  },
  {
    id: 'present-simple',
    lesson: 'present-simple',
    lvl: 'A1',
    emoji: '⏰',
    title: 'Geniş zaman',
    en: 'Present Simple',
    color: '#10B981',
    scenes: [
      { t: 'title', big: 'Present Simple', sub: 'Her gün, hep, genellikle yaptıklarımız', emoji: '⏰' },
      { t: 'rule', parts: ['I / you / we / they', '+', '*work'], tr: 'Çoğu özneyle fiil olduğu gibi kalır.' },
      { t: 'rule', parts: ['he / she / it', '+', '*works'], tr: 'he, she, it ile fiilin sonuna -s gelir!' },
      { t: 'example', words: ['I', '*drink', 'tea', 'every', 'morning', '.'], tr: 'Her sabah çay içerim.', emoji: '🍵' },
      { t: 'example', words: ['She', '*plays', 'the', 'piano', '.'], tr: 'O piyano çalar.', emoji: '🎹' },
      {
        t: 'table',
        head: ['I', 'he / she / it'],
        rows: [
          ['go', 'goes'],
          ['watch', 'watches'],
          ['study', 'studies'],
          ['have', 'has'],
        ],
        tr: '-o, -ch, -sh ile bitenlere -es; sessiz harf + y → -ies; have → has.',
      },
      { t: 'morph', label: "Olumsuz: doesn't + yalın fiil", from: ['He', 'likes', 'fish', '.'], to: ['He', '*doesn’t', 'like', 'fish', '.'], tr: 'O balık sevmez.' },
      { t: 'morph', label: 'Soru: Do / Does başa gelir', from: ['You', 'live', 'here', '.'], to: ['*Do', 'you', 'live', 'here', '?'], tr: 'Burada mı yaşıyorsun?' },
      { t: 'tip', wrong: 'She go to school.', right: 'She goes to school.', tr: 'he / she / it ile -s unutulmaz.' },
      { t: 'quiz', q: 'My dad ___ coffee every day.', options: ['drink', 'drinks', 'drinking'], answer: 1 },
      { t: 'quiz', q: '___ she speak English?', options: ['Do', 'Does', 'Is'], answer: 1 },
    ],
  },
  {
    id: 'present-continuous',
    lesson: 'present-continuous',
    lvl: 'A1',
    emoji: '🏃',
    title: 'Şimdiki zaman',
    en: 'Present Continuous',
    color: '#F97316',
    scenes: [
      { t: 'title', big: 'Present Continuous', sub: 'Tam şu anda olanlar', emoji: '🏃' },
      { t: 'rule', parts: ['am / is / are', '+', '*verb + ing'], tr: 'Şu an yapılan işi anlatır: "-yor".' },
      { t: 'example', words: ['I', '*am', '*reading', 'a', 'book', '.'], tr: 'Bir kitap okuyorum.', emoji: '📖' },
      { t: 'example', words: ['They', '*are', '*playing', 'football', 'now', '.'], tr: 'Şimdi futbol oynuyorlar.', emoji: '⚽' },
      {
        t: 'table',
        rows: [
          ['read', 'reading'],
          ['make', 'making'],
          ['run', 'running'],
          ['swim', 'swimming'],
        ],
        tr: 'Sondaki -e düşer; kısa fiillerde son harf ikilenir.',
      },
      { t: 'morph', label: 'Olumsuz: not', from: ['She', 'is', 'sleeping', '.'], to: ['She', 'is', '*not', 'sleeping', '.'], tr: 'O uyumuyor.' },
      { t: 'morph', label: 'Soru: am / is / are öne geçer', from: ['It', 'is', 'raining', '.'], to: ['*Is', 'it', 'raining', '?'], tr: 'Yağmur yağıyor mu?' },
      { t: 'tip', wrong: 'I reading now.', right: 'I am reading now.', tr: 'am / is / are atlanmaz.' },
      { t: 'quiz', q: 'Look! The baby ___ .', options: ['sleeps', 'is sleeping', 'sleep'], answer: 1 },
      { t: 'quiz', q: 'We ___ dinner now.', options: ['are having', 'have', 'has'], answer: 0 },
    ],
  },
  {
    id: 'can',
    lesson: 'can',
    lvl: 'A1',
    emoji: '💪',
    title: 'Yapabilmek',
    en: 'can / can’t',
    color: '#EC4899',
    scenes: [
      { t: 'title', big: 'can / can’t', sub: 'Yapabilmek ve yapamamak', emoji: '💪' },
      { t: 'rule', parts: ['özne', '+', '*can', '+', 'yalın fiil'], tr: 'Bütün öznelerle aynıdır: -s almaz, "to" almaz.' },
      { t: 'example', words: ['I', '*can', 'swim', '.'], tr: 'Yüzebilirim.', emoji: '🏊' },
      { t: 'example', words: ['She', '*can', 'speak', 'three', 'languages', '.'], tr: 'O üç dil konuşabilir.', emoji: '🗣️' },
      { t: 'morph', label: "Olumsuz: can't", from: ['Penguins', 'can', 'fly', '.'], to: ['Penguins', '*can’t', 'fly', '.'], tr: 'Penguenler uçamaz.' },
      { t: 'morph', label: 'Soru: can öne geçer', from: ['You', 'can', 'help', 'me', '.'], to: ['*Can', 'you', 'help', 'me', '?'], tr: 'Bana yardım edebilir misin?' },
      { t: 'tip', wrong: 'He cans play chess.', right: 'He can play chess.', tr: '"can" hiçbir zaman -s almaz.' },
      { t: 'tip', wrong: 'I can to drive.', right: 'I can drive.', tr: '"can"den sonra "to" gelmez.' },
      { t: 'quiz', q: 'She ___ play the guitar.', options: ['can', 'cans', 'can to'], answer: 0 },
      { t: 'quiz', q: '___ you ride a bike?', options: ['Do', 'Can', 'Are'], answer: 1 },
    ],
  },
  {
    id: 'past-simple',
    lesson: 'past-simple',
    lvl: 'A1',
    emoji: '📅',
    title: 'Geçmiş zaman',
    en: 'Past Simple',
    color: '#6366F1',
    scenes: [
      { t: 'title', big: 'Past Simple', sub: 'Geçmişte olup biten işler', emoji: '📅' },
      { t: 'rule', parts: ['fiil', '+', '*-ed'], tr: 'Düzenli fiillere -ed eklenir. Bütün öznelerle aynıdır.' },
      { t: 'example', words: ['I', '*watched', 'a', 'film', 'yesterday', '.'], tr: 'Dün bir film izledim.', emoji: '🎬' },
      {
        t: 'table',
        head: ['şimdi', 'geçmiş'],
        rows: [
          ['go', 'went'],
          ['see', 'saw'],
          ['eat', 'ate'],
          ['have', 'had'],
        ],
        tr: 'Düzensiz fiillerin geçmiş hâli ezberlenir.',
      },
      { t: 'example', words: ['We', '*went', 'to', 'the', 'sea', 'last', 'summer', '.'], tr: 'Geçen yaz denize gittik.', emoji: '🏖️' },
      { t: 'morph', label: "Olumsuz: didn't + yalın fiil", from: ['She', 'called', 'me', '.'], to: ['She', '*didn’t', 'call', 'me', '.'], tr: 'O beni aramadı.' },
      { t: 'morph', label: 'Soru: Did başa gelir, fiil yalın olur', from: ['You', 'saw', 'the', 'cat', '.'], to: ['*Did', 'you', 'see', 'the', 'cat', '?'], tr: 'Kediyi gördün mü?' },
      { t: 'tip', wrong: 'I didn’t went.', right: 'I didn’t go.', tr: '"did" varsa fiil yalın kalır.' },
      { t: 'quiz', q: 'Yesterday I ___ pizza.', options: ['eat', 'ate', 'eated'], answer: 1 },
      { t: 'quiz', q: 'Did you ___ the news?', options: ['hear', 'heard', 'hears'], answer: 0 },
    ],
  },
  {
    id: 'going-to',
    lesson: 'going-to',
    lvl: 'A2',
    emoji: '🗺️',
    title: 'Planlar',
    en: 'be going to',
    color: '#14B8A6',
    scenes: [
      { t: 'title', big: 'be going to', sub: 'Planlar ve gördüğümüze dayanan tahminler', emoji: '🗺️' },
      { t: 'rule', parts: ['am / is / are', '+', '*going to', '+', 'yalın fiil'], tr: 'Önceden karar verdiğimiz planları anlatır.' },
      { t: 'example', words: ['I’m', '*going', '*to', 'visit', 'my', 'grandma', '.'], tr: 'Büyükannemi ziyaret edeceğim.', emoji: '👵' },
      { t: 'example', words: ['They', '*are', '*going', '*to', 'buy', 'a', 'car', '.'], tr: 'Bir araba alacaklar.', emoji: '🚗' },
      { t: 'example', words: ['Look!', 'It', '*is', '*going', '*to', 'rain', '.'], tr: 'Bak! Yağmur yağacak.', emoji: '🌧️' },
      {
        t: 'morph',
        label: 'Soru: is / are öne geçer',
        from: ['He', 'is', 'going', 'to', 'study', '.'],
        to: ['*Is', 'he', 'going', 'to', 'study', '?'],
        tr: 'Ders çalışacak mı?',
      },
      { t: 'tip', wrong: 'I going to sleep.', right: 'I’m going to sleep.', tr: 'am / is / are unutulmaz.' },
      { t: 'quiz', q: 'We ___ going to travel.', options: ['is', 'are', 'am'], answer: 1 },
      { t: 'quiz', q: 'She is going ___ a cake.', options: ['make', 'to make', 'making'], answer: 1 },
    ],
  },
  {
    id: 'comparatives',
    lesson: 'comparatives',
    lvl: 'A2',
    emoji: '⚖️',
    title: 'Karşılaştırma',
    en: 'Comparatives',
    color: '#EF4444',
    scenes: [
      { t: 'title', big: 'Comparatives', sub: 'Daha büyük, daha güzel', emoji: '⚖️' },
      {
        t: 'table',
        head: ['sıfat', 'daha …'],
        rows: [
          ['tall', 'taller'],
          ['big', 'bigger'],
          ['happy', 'happier'],
          ['beautiful', 'more beautiful'],
        ],
        tr: 'Kısa sıfatlara -er, uzun sıfatların önüne "more".',
      },
      { t: 'example', words: ['An', 'elephant', 'is', '*bigger', '*than', 'a', 'dog', '.'], tr: 'Fil köpekten daha büyüktür.', emoji: '🐘' },
      { t: 'example', words: ['This', 'book', 'is', '*more', '*interesting', '*than', 'that', 'one', '.'], tr: 'Bu kitap ötekinden daha ilginç.', emoji: '📚' },
      {
        t: 'table',
        head: ['sıfat', 'daha …'],
        rows: [
          ['good', 'better'],
          ['bad', 'worse'],
          ['far', 'farther'],
        ],
        tr: 'Bunlar düzensizdir, ezberlenir.',
      },
      { t: 'tip', wrong: 'She is more tall than me.', right: 'She is taller than me.', tr: 'Kısa sıfatlarda "more" kullanılmaz.' },
      { t: 'tip', wrong: 'My car is faster from yours.', right: 'My car is faster than yours.', tr: 'Karşılaştırmadaki "-den" için "than" kullanılır.' },
      { t: 'quiz', q: 'A plane is ___ than a car.', options: ['fast', 'faster', 'more fast'], answer: 1 },
      { t: 'quiz', q: 'This test is ___ than the last one.', options: ['difficulter', 'more difficult', 'most difficult'], answer: 1 },
    ],
  },
];

export const getVideo = (id: string) => VIDEOS.find((v) => v.id === id);
export const videoForLesson = (lessonId: string) => VIDEOS.find((v) => v.lesson === lessonId);
export const videoKey = (id: string) => `video-${id}`;

/** Bir sahnenin ekranda kalma süresi (ms): okuması uzun olan daha uzun kalır */
export function sceneMs(s: VScene): number {
  const read = (text: string) => text.length * 55;
  let ms: number;
  switch (s.t) {
    case 'title':
      ms = 3000;
      break;
    case 'rule':
      ms = 1400 + s.parts.length * 450 + read(s.tr);
      break;
    case 'table':
      ms = 1200 + s.rows.length * 900 + read(s.tr);
      break;
    case 'example':
      ms = 1600 + s.words.length * 250 + read(s.tr);
      break;
    case 'morph':
      ms = 2000 + 2600 + read(s.tr);
      break;
    case 'tip':
      ms = 2600 + read(s.tr);
      break;
    case 'quiz':
      // cevap verilene kadar bekler; özet süresi için tahmini
      return 5000;
  }
  return Math.min(9000, Math.max(3000, ms));
}

/** Videonun yaklaşık süresi, ör. "1:05" */
export function videoLength(v: GrammarVideo): string {
  const s = Math.round(v.scenes.reduce((n, sc) => n + sceneMs(sc), 0) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
