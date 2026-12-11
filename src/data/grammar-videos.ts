// Gramer videoları: story tarzında, kendiliğinden akan hareketli anlatımlar.
// Her video bir gramer dersine bağlıdır (lesson) ve Gramer Yolu'nda dersten önce durur.
// Anlatımlar ve örnekler bu uygulama için yazıldı. Kelime listelerinde başında * olan
// kelime renkle vurgulanır.
//
// Seslendirme: her sahnenin `say` listesi sırayla okunur. Düz metin Türkçe, { en }
// İngilizce okunur. `say` yoksa sahne türüne göre varsayılan anlatım kullanılır
// (bkz. narration). Kayıtlar `npm run voice -- --only=videos --go` ile üretilir;
// kaydı olmayan sahneler sessiz oynar.
// Bu dosya scripts/build-voice.mts tarafından da okunur: '@/...' yolundan değer alınmaz.
import type { Level } from '@/lib/data';

export type Say = string | { en: string };

type SceneBase = { say?: Say[] };

export type VScene = SceneBase &
  (
    /** açılış: büyük başlık */
    | { t: 'title'; big: string; sub: string; emoji: string }
    /** madde listesi: maddeler tek tek gelir */
    | { t: 'list'; head: string; items: [string, string][] }
    /** kalıp: parçalar tek tek uçarak gelir */
    | { t: 'rule'; parts: string[]; tr: string }
    /** iki sütunlu tablo: satırlar sırayla kayar */
    | { t: 'table'; head?: [string, string]; rows: [string, string][]; tr: string }
    /** kelime baloncukları (zaman ifadeleri gibi) */
    | { t: 'chips'; head: string; chips: string[]; tr: string }
    /** örnek cümle: kelimeler tek tek düşer */
    | { t: 'example'; words: string[]; tr: string; emoji?: string }
    /** dönüşüm: cümlenin kelimeleri yer değiştirir (olumsuz, soru) */
    | { t: 'morph'; label: string; from: string[]; to: string[]; tr: string }
    /** sık hata: yanlışın üstü çizilir, doğrusu gelir */
    | { t: 'tip'; wrong: string; right: string; tr: string }
    /** hızlı soru: video cevap verilene kadar bekler */
    | { t: 'quiz'; q: string; options: string[]; answer: number }
  );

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

const w = (s: string) => s.split(' ');

export const VIDEOS: GrammarVideo[] = [
  // ---------------------------------------------------------------- A1
  {
    id: 'to-be',
    lesson: 'to-be',
    lvl: 'A1',
    emoji: '🙋',
    title: 'Olmak fiili',
    en: 'am / is / are',
    color: '#8B5CF6',
    scenes: [
      {
        t: 'title',
        big: 'am / is / are',
        sub: 'İngilizcenin en önemli fiili: to be',
        emoji: '🙋',
        say: ['Merhaba! Bu videoda İngilizcenin en önemli fiilini öğreniyoruz.', { en: 'To be. Am, is, are.' }],
      },
      {
        t: 'list',
        head: 'Ne işe yarar?',
        items: [
          ['🙋', 'Kim olduğumuzu söyleriz'],
          ['😊', 'Nasıl olduğumuzu anlatırız'],
          ['📍', 'Nerede olduğumuzu söyleriz'],
          ['🎂', 'Yaşımızı ve mesleğimizi söyleriz'],
        ],
      },
      {
        t: 'rule',
        parts: ['özne', '+', '*am / is / are', '+', 'devamı'],
        tr: 'Türkçede bu iş eklerle yapılır: öğrenciyim, mutluyum, evdeyim.',
        say: [
          'Türkçede bu iş eklerle yapılır: öğrenciyim, mutluyum, evdeyim. İngilizcede ise özneden sonra şu üç kelimeden biri gelir.',
          { en: 'am, is, are.' },
        ],
      },
      {
        t: 'table',
        rows: [
          ['I', 'am'],
          ['he / she / it', 'is'],
          ['you / we / they', 'are'],
        ],
        tr: 'Hangisinin geleceğini özne belirler.',
        say: ['Hangisinin geleceğini özne belirler.', { en: 'I am. He is, she is, it is. You are, we are, they are.' }],
      },
      { t: 'example', words: w('I *am a student .'), tr: 'Ben öğrenciyim.', emoji: '🎒' },
      { t: 'example', words: w('She *is happy today .'), tr: 'O bugün mutlu.', emoji: '😊' },
      { t: 'example', words: w('My parents *are at work .'), tr: 'Annemle babam işte.', emoji: '🏢' },
      { t: 'example', words: w('It *is cold outside .'), tr: 'Dışarısı soğuk.', emoji: '🥶' },
      { t: 'example', words: w('I *am twelve years old .'), tr: 'On iki yaşındayım.', emoji: '🎂' },
      {
        t: 'table',
        head: ['uzun', 'kısa'],
        rows: [
          ['I am', 'I’m'],
          ['you are', 'you’re'],
          ['he is', 'he’s'],
          ['it is', 'it’s'],
          ['we are', 'we’re'],
        ],
        tr: 'Konuşurken ve mesajlarda çoğunlukla kısa hâli kullanılır.',
        say: ['Konuşurken çoğunlukla kısa hâlini kullanırız.', { en: 'I’m, you’re, he’s, it’s, we’re.' }],
      },
      {
        t: 'rule',
        parts: ['am / is / are', '+', '*not'],
        tr: 'Olumsuz yapmak için fiilden hemen sonra not gelir.',
        say: ['Olumsuz cümlede fiilin hemen arkasına şu kelimeyi ekleriz.', { en: 'not.' }],
      },
      { t: 'morph', label: 'Olumsuz: fiilden sonra not', from: w('She is happy .'), to: w('She is *not happy .'), tr: 'O mutlu değil.' },
      {
        t: 'table',
        head: ['uzun', 'kısa'],
        rows: [
          ['is not', 'isn’t'],
          ['are not', 'aren’t'],
          ['am not', 'I’m not'],
        ],
        tr: '“am not” kısalmaz; “I’m not” deriz.',
        say: ['Bunların da kısa hâlleri var.', { en: 'isn’t, aren’t, I’m not.' }],
      },
      { t: 'rule', parts: ['*Am / Is / Are', '+', 'özne', '+', '…?'], tr: 'Soru sorarken fiil öznenin önüne geçer.' },
      { t: 'morph', label: 'Soru: fiil öne geçer', from: w('You are ready .'), to: w('*Are you ready ?'), tr: 'Hazır mısın?' },
      { t: 'morph', label: 'Soru: fiil öne geçer', from: w('He is your teacher .'), to: w('*Is he your teacher ?'), tr: 'O senin öğretmenin mi?' },
      {
        t: 'table',
        head: ['soru', 'kısa cevap'],
        rows: [
          ['Are you tired?', 'Yes, I am.'],
          ['Is she here?', 'No, she isn’t.'],
          ['Are they friends?', 'Yes, they are.'],
        ],
        tr: 'Kısa cevapta fiili tekrar ederiz. “Yes, I’m.” denmez.',
        say: [{ en: 'Are you tired? Yes, I am. Is she here? No, she isn’t.' }, 'Kısa cevapta fiili tekrar ederiz.'],
      },
      { t: 'tip', wrong: 'I student.', right: 'I am a student.', tr: 'Fiil atlanmaz; meslekten önce de “a” gelir.' },
      { t: 'tip', wrong: 'I have 12 years.', right: 'I am 12 years old.', tr: 'Yaşımızı söylerken de bu fiili kullanırız.' },
      {
        t: 'list',
        head: 'Özetle',
        items: [
          ['1️⃣', 'I → am'],
          ['2️⃣', 'he / she / it → is'],
          ['3️⃣', 'you / we / they → are'],
          ['➖', 'Olumsuz: fiilden sonra not'],
          ['❓', 'Soru: fiil başa geçer'],
        ],
        say: ['Özetle:', { en: 'I am. He, she, it is. You, we, they are.' }, 'Olumsuzda fiilden sonra not gelir, soruda fiil başa geçer.'],
      },
      { t: 'quiz', q: 'My brother ___ tall.', options: ['am', 'is', 'are'], answer: 1 },
      { t: 'quiz', q: 'They ___ at school.', options: ['is', 'am', 'are'], answer: 2 },
      { t: 'quiz', q: '___ you hungry?', options: ['Is', 'Are', 'Am'], answer: 1 },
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
      {
        t: 'title',
        big: 'There is / There are',
        sub: '“Var” ve “yok” demenin yolu',
        emoji: '📍',
        say: ['Bir yerde bir şeyin olduğunu nasıl söyleriz? Bu videoda bunu öğreniyoruz.'],
      },
      {
        t: 'list',
        head: 'Ne zaman kullanılır?',
        items: [
          ['🏠', 'Bir yerde ne olduğunu anlatırken'],
          ['🧺', 'Bir şeyin olup olmadığını sorarken'],
          ['🗺️', 'Bir yeri tarif ederken'],
        ],
      },
      {
        t: 'table',
        rows: [
          ['tek bir şey', 'There is'],
          ['birden çok şey', 'There are'],
        ],
        tr: 'Tekil için is, çoğul için are.',
        say: ['Tek bir şey için', { en: 'there is' }, 'birden çok şey için', { en: 'there are' }, 'deriz.'],
      },
      {
        t: 'rule',
        parts: ['There is', '+', '*a / an', '+', 'tekil isim'],
        tr: 'Tekil isimden önce genellikle a ya da an gelir.',
        say: ['Tekil isimden önce genellikle bir harfi tanımlık gelir.', { en: 'a, or an.' }],
      },
      { t: 'example', words: w('There *is a cat on the sofa .'), tr: 'Kanepede bir kedi var.', emoji: '🐱' },
      { t: 'example', words: w('There *is an apple in my bag .'), tr: 'Çantamda bir elma var.', emoji: '🍎' },
      {
        t: 'rule',
        parts: ['There are', '+', '*çoğul isim'],
        tr: 'Çoğul isimlerle bir sayı ya da some kullanabiliriz.',
        say: ['Çoğul isimlerle bir sayı ya da şu kelimeyi kullanabiliriz.', { en: 'some.' }],
      },
      { t: 'example', words: w('There *are three books on the desk .'), tr: 'Masada üç kitap var.', emoji: '📚' },
      { t: 'example', words: w('There *are some children in the park .'), tr: 'Parkta birkaç çocuk var.', emoji: '🛝' },
      {
        t: 'table',
        head: ['uzun', 'kısa'],
        rows: [['There is a problem.', 'There’s a problem.']],
        tr: 'Konuşurken “there is” çoğunlukla kısalır.',
        say: ['Konuşurken çoğunlukla kısaltırız.', { en: 'There’s a problem.' }],
      },
      {
        t: 'rule',
        parts: ['There is / are', '+', '*not'],
        tr: 'Olumsuzda fiilden sonra not gelir.',
        say: ['Olumsuz cümlede fiilden sonra', { en: 'not' }, 'gelir.'],
      },
      { t: 'morph', label: 'Olumsuz: is not', from: w('There is a park here .'), to: w('There is *not a park here .'), tr: 'Burada park yok.' },
      {
        t: 'morph',
        label: 'Çoğul olumsuz: aren’t any',
        from: w('There are students in the class .'),
        to: w('There *aren’t *any students in the class .'),
        tr: 'Sınıfta hiç öğrenci yok.',
        say: [
          { en: 'There are students in the class.' },
          'Çoğul olumsuzda genellikle şu kelimeyi ekleriz:',
          { en: 'any. There aren’t any students in the class.' },
          'Sınıfta hiç öğrenci yok.',
        ],
      },
      { t: 'rule', parts: ['*Is / Are', '+', 'there', '+', '…?'], tr: 'Soru sorarken fiil başa geçer.' },
      { t: 'morph', label: 'Soru: is başa geçer', from: w('There is a bank near here .'), to: w('*Is there a bank near here ?'), tr: 'Buralarda banka var mı?' },
      {
        t: 'morph',
        label: 'Soru: are başa geçer',
        from: w('There are eggs in the fridge .'),
        to: w('*Are there *any eggs in the fridge ?'),
        tr: 'Buzdolabında yumurta var mı?',
      },
      {
        t: 'table',
        head: ['soru', 'kısa cevap'],
        rows: [
          ['Is there a lift?', 'Yes, there is.'],
          ['Are there any chairs?', 'No, there aren’t.'],
        ],
        tr: 'Kısa cevapta da “there” kullanılır.',
        say: [{ en: 'Is there a lift? Yes, there is. Are there any chairs? No, there aren’t.' }],
      },
      { t: 'tip', wrong: 'In my room has a bed.', right: 'There is a bed in my room.', tr: 'Bir yerde bir şeyin olduğunu söylerken bu kalıbı kullanırız.' },
      { t: 'tip', wrong: 'There is two cats.', right: 'There are two cats.', tr: 'İki ve daha fazlası çoğuldur, fiil de çoğul olur.' },
      {
        t: 'list',
        head: 'Özetle',
        items: [
          ['1️⃣', 'tek şey → There is'],
          ['🔢', 'çok şey → There are'],
          ['➖', 'Olumsuz: isn’t / aren’t any'],
          ['❓', 'Soru: Is there…? / Are there…?'],
        ],
        say: ['Özetle: tek bir şey için', { en: 'there is,' }, 'birden çok şey için', { en: 'there are.' }, 'Soruda fiil başa geçer.'],
      },
      { t: 'quiz', q: 'There ___ three books on the desk.', options: ['is', 'are'], answer: 1 },
      { t: 'quiz', q: 'There ___ a bird in the tree.', options: ['is', 'are'], answer: 0 },
      { t: 'quiz', q: '___ there a cinema in your town?', options: ['Is', 'Are'], answer: 0 },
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
      {
        t: 'title',
        big: 'Present Simple',
        sub: 'Geniş zaman: alışkanlıklar ve gerçekler',
        emoji: '⏰',
        say: ['Bu videoda geniş zamanı öğreniyoruz.', { en: 'The present simple.' }],
      },
      {
        t: 'list',
        head: 'Ne zaman kullanılır?',
        items: [
          ['🔁', 'Her gün ya da sık yaptıklarımız'],
          ['🌍', 'Her zaman doğru olan gerçekler'],
          ['❤️', 'Sevdiklerimiz, istediklerimiz'],
          ['🗓️', 'Tarifeler ve programlar'],
        ],
      },
      {
        t: 'rule',
        parts: ['I / you / we / they', '+', '*fiil'],
        tr: 'Çoğu özneyle fiil olduğu gibi kalır.',
        say: ['Çoğu özneyle fiil hiç değişmez.', { en: 'I work. You work. They work.' }],
      },
      {
        t: 'rule',
        parts: ['he / she / it', '+', '*fiil + s'],
        tr: 'Üçüncü tekil kişide fiilin sonuna -s gelir!',
        say: ['Ama üçüncü tekil kişide fiilin sonuna bir harf eklenir.', { en: 'He works. She works. It works.' }],
      },
      { t: 'example', words: w('I *drink tea every morning .'), tr: 'Her sabah çay içerim.', emoji: '🍵' },
      { t: 'example', words: w('She *plays the piano .'), tr: 'O piyano çalar.', emoji: '🎹' },
      { t: 'example', words: w('Water *boils at 100 degrees .'), tr: 'Su 100 derecede kaynar.', emoji: '🌡️' },
      {
        t: 'table',
        head: ['I', 'he / she / it'],
        rows: [
          ['go', 'goes'],
          ['watch', 'watches'],
          ['study', 'studies'],
          ['play', 'plays'],
          ['have', 'has'],
        ],
        tr: '-o, -ch, -sh, -s, -x ile bitenlere -es; sessiz harf + y → -ies; have → has.',
        say: ['Yazımda birkaç kural var. Ekrandaki örneklere bak.', { en: 'go, goes. watch, watches. study, studies. play, plays. have, has.' }],
      },
      {
        t: 'chips',
        head: 'Sıklık zarfları',
        chips: ['always', 'usually', 'often', 'sometimes', 'never', 'every day', 'on Mondays'],
        tr: 'Sıklık zarfları genellikle fiilden önce gelir.',
      },
      { t: 'example', words: w('I *usually walk to school .'), tr: 'Genellikle okula yürürüm.', emoji: '🚶' },
      { t: 'example', words: w('He *never eats meat .'), tr: 'O hiç et yemez.', emoji: '🥗' },
      {
        t: 'rule',
        parts: ['I / you / we / they', '+', '*don’t', '+', 'fiil'],
        tr: 'Olumsuzda yardımcı fiil kullanılır.',
        say: ['Olumsuz cümlede yardımcı fiil kullanırız.', { en: 'don’t.' }],
      },
      {
        t: 'rule',
        parts: ['he / she / it', '+', '*doesn’t', '+', 'yalın fiil'],
        tr: 'Üçüncü tekil kişide doesn’t gelir ve fiil yalın kalır.',
        say: ['Üçüncü tekil kişide ise', { en: 'doesn’t' }, 'gelir. Dikkat: bu durumda fiil ek almaz.'],
      },
      { t: 'morph', label: 'Olumsuz: don’t', from: w('We like fish .'), to: w('We *don’t like fish .'), tr: 'Balık sevmeyiz.' },
      {
        t: 'morph',
        label: 'Olumsuz: doesn’t + yalın fiil',
        from: w('He likes fish .'),
        to: w('He *doesn’t like fish .'),
        tr: 'O balık sevmez.',
        say: [{ en: 'He likes fish.' }, 'Fiildeki ek yardımcı fiile geçer.', { en: 'He doesn’t like fish.' }, 'O balık sevmez.'],
      },
      { t: 'rule', parts: ['*Do / Does', '+', 'özne', '+', 'yalın fiil', '…?'], tr: 'Soru sorarken yardımcı fiil başa gelir.' },
      { t: 'morph', label: 'Soru: Do başa gelir', from: w('You live here .'), to: w('*Do you live here ?'), tr: 'Burada mı yaşıyorsun?' },
      { t: 'morph', label: 'Soru: Does başa gelir', from: w('She speaks English .'), to: w('*Does she speak English ?'), tr: 'O İngilizce konuşur mu?' },
      {
        t: 'table',
        head: ['soru', 'kısa cevap'],
        rows: [
          ['Do you like pizza?', 'Yes, I do.'],
          ['Does he work here?', 'No, he doesn’t.'],
        ],
        tr: 'Kısa cevapta yardımcı fiil tekrarlanır.',
        say: [{ en: 'Do you like pizza? Yes, I do. Does he work here? No, he doesn’t.' }, 'Kısa cevapta yardımcı fiili tekrar ederiz.'],
      },
      { t: 'tip', wrong: 'She go to school.', right: 'She goes to school.', tr: 'Üçüncü tekil kişide fiilin eki unutulmaz.' },
      { t: 'tip', wrong: 'He doesn’t works.', right: 'He doesn’t work.', tr: 'Yardımcı fiil varsa ana fiil yalın kalır.' },
      {
        t: 'list',
        head: 'Özetle',
        items: [
          ['🔁', 'Alışkanlıklar ve gerçekler'],
          ['➕', 'he / she / it → fiil + s'],
          ['➖', 'don’t / doesn’t + yalın fiil'],
          ['❓', 'Do / Does + özne + yalın fiil?'],
        ],
        say: ['Özetle: geniş zaman alışkanlıkları ve gerçekleri anlatır. Üçüncü tekil kişide fiil ek alır. Olumsuz ve soruda yardımcı fiil kullanılır, ana fiil yalın kalır.'],
      },
      { t: 'quiz', q: 'My dad ___ coffee every day.', options: ['drink', 'drinks', 'drinking'], answer: 1 },
      { t: 'quiz', q: '___ she speak English?', options: ['Do', 'Does', 'Is'], answer: 1 },
      { t: 'quiz', q: 'They ___ like cold weather.', options: ['doesn’t', 'don’t', 'isn’t'], answer: 1 },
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
      {
        t: 'title',
        big: 'Present Continuous',
        sub: 'Şimdiki zaman: tam şu anda olanlar',
        emoji: '🏃',
        say: ['Bu videoda şimdiki zamanı öğreniyoruz.', { en: 'The present continuous.' }],
      },
      {
        t: 'list',
        head: 'Ne zaman kullanılır?',
        items: [
          ['👀', 'Tam şu anda olanlar'],
          ['📆', 'Bu aralar süren geçici durumlar'],
          ['🗓️', 'Yakın gelecekteki kesin planlar'],
        ],
      },
      {
        t: 'rule',
        parts: ['am / is / are', '+', '*fiil + ing'],
        tr: 'Türkçedeki “-yor” eki gibidir.',
        say: ['Yapısı şöyle: önce olmak fiili, sonra sonuna ek almış fiil gelir. Türkçedeki yor eki gibi.'],
      },
      {
        t: 'table',
        rows: [
          ['I', 'am reading'],
          ['he / she / it', 'is reading'],
          ['you / we / they', 'are reading'],
        ],
        tr: 'Olmak fiili özneye göre değişir.',
        say: [{ en: 'I am reading. She is reading. They are reading.' }],
      },
      { t: 'example', words: w('I *am *reading a book .'), tr: 'Bir kitap okuyorum.', emoji: '📖' },
      { t: 'example', words: w('They *are *playing football now .'), tr: 'Şimdi futbol oynuyorlar.', emoji: '⚽' },
      { t: 'example', words: w('Look ! It *is *snowing .'), tr: 'Bak! Kar yağıyor.', emoji: '❄️' },
      {
        t: 'table',
        head: ['fiil', '-ing'],
        rows: [
          ['read', 'reading'],
          ['make', 'making'],
          ['run', 'running'],
          ['swim', 'swimming'],
          ['lie', 'lying'],
        ],
        tr: 'Sondaki -e düşer; kısa fiillerde son harf ikilenir; -ie → -y olur.',
        say: ['Yazımda bazı kurallar var. Sondaki e harfi düşer, kısa fiillerde son harf ikilenir.', { en: 'make, making. run, running. swim, swimming.' }],
      },
      {
        t: 'chips',
        head: 'Şimdiki zamanın ipuçları',
        chips: ['now', 'right now', 'at the moment', 'today', 'this week', 'Look!', 'Listen!'],
        tr: 'Bu kelimeleri görünce şimdiki zamanı düşün.',
      },
      { t: 'example', words: w('She *is *studying for an exam this week .'), tr: 'O bu hafta bir sınava çalışıyor.', emoji: '📚' },
      {
        t: 'rule',
        parts: ['am / is / are', '+', '*not', '+', 'fiil + ing'],
        tr: 'Olumsuzda olmak fiilinden sonra not gelir.',
        say: ['Olumsuz cümlede fiilden sonra', { en: 'not' }, 'gelir.'],
      },
      { t: 'morph', label: 'Olumsuz: not', from: w('She is sleeping .'), to: w('She is *not sleeping .'), tr: 'O uyumuyor.' },
      { t: 'morph', label: 'Olumsuz: aren’t', from: w('We are watching TV .'), to: w('We *aren’t watching TV .'), tr: 'Televizyon izlemiyoruz.' },
      { t: 'rule', parts: ['*Am / Is / Are', '+', 'özne', '+', 'fiil + ing', '…?'], tr: 'Soru sorarken fiil başa geçer.' },
      { t: 'morph', label: 'Soru: is öne geçer', from: w('It is raining .'), to: w('*Is it raining ?'), tr: 'Yağmur yağıyor mu?' },
      { t: 'morph', label: 'Soru: are öne geçer', from: w('You are listening .'), to: w('*Are you listening ?'), tr: 'Dinliyor musun?' },
      {
        t: 'table',
        head: ['her zaman', 'şu anda'],
        rows: [
          ['I work in a bank.', 'I’m working at home today.'],
          ['He plays tennis.', 'He’s playing tennis now.'],
        ],
        tr: 'Geniş zaman alışkanlığı, şimdiki zaman şu anı anlatır.',
        say: [
          'Geniş zamanla karıştırma. Geniş zaman alışkanlıkları, şimdiki zaman şu anı anlatır.',
          { en: 'I work in a bank. But today, I’m working at home.' },
        ],
      },
      {
        t: 'list',
        head: 'Bu fiiller genellikle -ing almaz',
        items: [
          ['❤️', 'like, love, hate'],
          ['🧠', 'know, understand'],
          ['🙏', 'want, need'],
          ['📦', 'have (sahip olmak)'],
        ],
        say: ['Bazı fiiller bir durumu anlatır ve genellikle bu zamanda kullanılmaz.', { en: 'like, love, know, understand, want, need.' }],
      },
      { t: 'tip', wrong: 'I reading now.', right: 'I am reading now.', tr: 'Olmak fiili atlanmaz.' },
      { t: 'tip', wrong: 'I am knowing the answer.', right: 'I know the answer.', tr: 'Bilmek gibi durum fiilleri bu zamanda kullanılmaz.' },
      {
        t: 'list',
        head: 'Özetle',
        items: [
          ['👀', 'Şu an ve bu aralar'],
          ['➕', 'am / is / are + fiil-ing'],
          ['➖', 'am / is / are + not + fiil-ing'],
          ['❓', 'Am / Is / Are + özne + fiil-ing?'],
        ],
        say: ['Özetle: şimdiki zaman şu anı ve bu aralar olanları anlatır. Olmak fiili ve ek almış fiil kullanılır. Soruda olmak fiili başa geçer.'],
      },
      { t: 'quiz', q: 'Look! The baby ___ .', options: ['sleeps', 'is sleeping', 'sleep'], answer: 1 },
      { t: 'quiz', q: 'We ___ dinner now.', options: ['are having', 'have', 'has'], answer: 0 },
      { t: 'quiz', q: 'I ___ the answer.', options: ['know', 'am knowing', 'knowing'], answer: 0 },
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
      {
        t: 'title',
        big: 'can / can’t',
        sub: 'Yetenek, izin ve rica',
        emoji: '💪',
        say: ['Bu videoda yapabilmek anlamına gelen kelimeyi öğreniyoruz.', { en: 'Can, and can’t.' }],
      },
      {
        t: 'list',
        head: 'Ne zaman kullanılır?',
        items: [
          ['💪', 'Yapabildiklerimizi söylerken'],
          ['🙋', 'İzin isterken'],
          ['🤝', 'Rica ederken'],
          ['🚫', 'Yasak ya da imkânsız olanı söylerken'],
        ],
      },
      {
        t: 'rule',
        parts: ['özne', '+', '*can', '+', 'yalın fiil'],
        tr: 'Bütün öznelerle aynıdır: -s almaz, “to” almaz.',
        say: ['Bütün öznelerle aynı kalır. Arkasından gelen fiil yalın olur.'],
      },
      {
        t: 'table',
        rows: [
          ['I', 'can swim'],
          ['he / she / it', 'can swim'],
          ['you / we / they', 'can swim'],
        ],
        tr: 'Özne değişse de hiçbir şey değişmez.',
        say: [{ en: 'I can swim. She can swim. They can swim.' }, 'Özne değişse de hiçbir şey değişmez.'],
      },
      { t: 'example', words: w('I *can swim .'), tr: 'Yüzebilirim.', emoji: '🏊' },
      { t: 'example', words: w('She *can speak three languages .'), tr: 'O üç dil konuşabilir.', emoji: '🗣️' },
      { t: 'example', words: w('My cat *can open the door !'), tr: 'Kedim kapıyı açabiliyor!', emoji: '🐈' },
      {
        t: 'chips',
        head: 'Yeteneklerini anlat',
        chips: ['swim', 'ride a bike', 'play the guitar', 'speak English', 'cook', 'drive'],
        tr: 'Bunların önüne “I can” ya da “I can’t” koyabilirsin.',
        say: ['Yeteneklerini anlatırken bunları kullanabilirsin.', { en: 'swim, ride a bike, play the guitar, speak English, cook, drive.' }],
      },
      {
        t: 'rule',
        parts: ['özne', '+', '*can’t / cannot', '+', 'yalın fiil'],
        tr: 'Olumsuzda can’t ya da cannot kullanılır.',
        say: ['Olumsuz hâli şöyle:', { en: 'can’t, or cannot.' }],
      },
      { t: 'morph', label: 'Olumsuz: can’t', from: w('Penguins can fly .'), to: w('Penguins *can’t fly .'), tr: 'Penguenler uçamaz.' },
      { t: 'morph', label: 'Olumsuz: can’t', from: w('I can come today .'), to: w('I *can’t come today .'), tr: 'Bugün gelemem.' },
      { t: 'example', words: w('You *can’t park here .'), tr: 'Buraya park edemezsin.', emoji: '🚫' },
      { t: 'rule', parts: ['*Can', '+', 'özne', '+', 'yalın fiil', '…?'], tr: 'Soru sorarken can başa gelir.', say: ['Soru sorarken bu kelime başa gelir.'] },
      { t: 'morph', label: 'Rica: Can you…?', from: w('You can help me .'), to: w('*Can you help me ?'), tr: 'Bana yardım edebilir misin?' },
      { t: 'morph', label: 'İzin: Can I…?', from: w('I can open the window .'), to: w('*Can I open the window ?'), tr: 'Pencereyi açabilir miyim?' },
      {
        t: 'table',
        head: ['soru', 'kısa cevap'],
        rows: [
          ['Can you cook?', 'Yes, I can.'],
          ['Can he drive?', 'No, he can’t.'],
        ],
        tr: 'Kısa cevapta can tekrarlanır.',
        say: [{ en: 'Can you cook? Yes, I can. Can he drive? No, he can’t.' }],
      },
      { t: 'tip', wrong: 'He cans play chess.', right: 'He can play chess.', tr: 'Bu kelime hiçbir zaman ek almaz.' },
      { t: 'tip', wrong: 'She can sings.', right: 'She can sing.', tr: 'Arkasından gelen fiil de ek almaz, yalın kalır.' },
      { t: 'tip', wrong: 'I can to drive.', right: 'I can drive.', tr: 'Fiilden önce araya başka bir kelime girmez.' },
      {
        t: 'list',
        head: 'Özetle',
        items: [
          ['💪', 'Yetenek, izin, rica'],
          ['➕', 'can + yalın fiil'],
          ['➖', 'can’t / cannot + yalın fiil'],
          ['❓', 'Can + özne + yalın fiil?'],
        ],
        say: ['Özetle: bu kelime yetenek, izin ve rica için kullanılır. Hiç ek almaz, arkasından fiil yalın gelir. Soruda başa geçer.'],
      },
      { t: 'quiz', q: 'She ___ play the guitar.', options: ['can', 'cans', 'can to'], answer: 0 },
      { t: 'quiz', q: '___ you ride a bike?', options: ['Do', 'Can', 'Are'], answer: 1 },
      { t: 'quiz', q: 'Fish ___ walk.', options: ['can', 'can’t', 'cans'], answer: 1 },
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
      {
        t: 'title',
        big: 'Past Simple',
        sub: 'Geçmiş zaman: olup bitmiş işler',
        emoji: '📅',
        say: ['Bu videoda geçmiş zamanı öğreniyoruz.', { en: 'The past simple.' }],
      },
      {
        t: 'list',
        head: 'Ne zaman kullanılır?',
        items: [
          ['✅', 'Geçmişte olup bitmiş işler'],
          ['🕰️', 'Dün, geçen hafta, iki yıl önce…'],
          ['📖', 'Hikâye anlatırken'],
        ],
      },
      {
        t: 'rule',
        parts: ['fiil', '+', '*-ed'],
        tr: 'Düzenli fiillere -ed eklenir. Bütün öznelerle aynıdır.',
        say: ['Düzenli fiillerin sonuna bir ek gelir ve bütün öznelerle aynı kalır.', { en: 'I worked. She worked. They worked.' }],
      },
      { t: 'example', words: w('I *watched a film yesterday .'), tr: 'Dün bir film izledim.', emoji: '🎬' },
      { t: 'example', words: w('She *visited her grandma last week .'), tr: 'Geçen hafta büyükannesini ziyaret etti.', emoji: '👵' },
      {
        t: 'table',
        head: ['fiil', 'geçmiş'],
        rows: [
          ['play', 'played'],
          ['live', 'lived'],
          ['study', 'studied'],
          ['stop', 'stopped'],
        ],
        tr: '-e ile bitene -d; sessiz harf + y → -ied; kısa fiillerde son harf ikilenir.',
        say: ['Yazımda da birkaç kural var.', { en: 'play, played. live, lived. study, studied. stop, stopped.' }],
      },
      {
        t: 'table',
        head: ['şimdi', 'geçmiş'],
        rows: [
          ['go', 'went'],
          ['see', 'saw'],
          ['eat', 'ate'],
          ['have', 'had'],
          ['buy', 'bought'],
          ['come', 'came'],
        ],
        tr: 'Düzensiz fiillerin geçmiş hâli ezberlenir.',
        say: ['Düzensiz fiillerin geçmiş hâlini ezberlememiz gerekir.', { en: 'go, went. see, saw. eat, ate. have, had. buy, bought. come, came.' }],
      },
      { t: 'example', words: w('We *went to the sea last summer .'), tr: 'Geçen yaz denize gittik.', emoji: '🏖️' },
      { t: 'example', words: w('He *bought a new phone .'), tr: 'O yeni bir telefon aldı.', emoji: '📱' },
      {
        t: 'chips',
        head: 'Geçmiş zaman ifadeleri',
        chips: ['yesterday', 'last night', 'last week', 'two days ago', 'in 2020', 'when I was a child'],
        tr: 'Bu ifadeler cümlenin başında ya da sonunda olabilir.',
      },
      {
        t: 'rule',
        parts: ['özne', '+', '*didn’t', '+', 'yalın fiil'],
        tr: 'Olumsuzda didn’t gelir ve fiil yalın olur.',
        say: ['Olumsuz cümlede bütün öznelerle', { en: 'didn’t' }, 'kullanırız. Fiil yalın olur.'],
      },
      {
        t: 'morph',
        label: 'Olumsuz: didn’t + yalın fiil',
        from: w('She called me .'),
        to: w('She *didn’t call me .'),
        tr: 'O beni aramadı.',
        say: [{ en: 'She called me.' }, 'Geçmiş eki yardımcı fiile geçer, fiil yalın kalır.', { en: 'She didn’t call me.' }, 'O beni aramadı.'],
      },
      { t: 'morph', label: 'Olumsuz: didn’t go', from: w('We went out .'), to: w('We *didn’t go out .'), tr: 'Dışarı çıkmadık.' },
      {
        t: 'rule',
        parts: ['*Did', '+', 'özne', '+', 'yalın fiil', '…?'],
        tr: 'Soruda Did başa gelir, fiil yalın olur.',
        say: ['Soru sorarken yardımcı fiil başa gelir, ana fiil yine yalın olur.'],
      },
      { t: 'morph', label: 'Soru: Did başa gelir', from: w('You saw the cat .'), to: w('*Did you see the cat ?'), tr: 'Kediyi gördün mü?' },
      { t: 'morph', label: 'Soru: Did başa gelir', from: w('They won the game .'), to: w('*Did they win the game ?'), tr: 'Maçı kazandılar mı?' },
      {
        t: 'table',
        head: ['soru', 'kısa cevap'],
        rows: [
          ['Did you sleep well?', 'Yes, I did.'],
          ['Did she come?', 'No, she didn’t.'],
        ],
        tr: 'Kısa cevapta did tekrarlanır.',
        say: [{ en: 'Did you sleep well? Yes, I did. Did she come? No, she didn’t.' }],
      },
      {
        t: 'table',
        head: ['şimdi', 'geçmiş'],
        rows: [
          ['I am', 'I was'],
          ['he is', 'he was'],
          ['we are', 'we were'],
        ],
        tr: 'Olmak fiilinin geçmişi: was ve were.',
        say: ['Olmak fiilinin geçmişi ise şöyle:', { en: 'I was. He was. We were. They were.' }],
      },
      { t: 'tip', wrong: 'I didn’t went.', right: 'I didn’t go.', tr: 'Yardımcı fiil varsa ana fiil yalın kalır.' },
      { t: 'tip', wrong: 'I goed home.', right: 'I went home.', tr: 'Düzensiz fiillerin kendine özgü bir geçmiş biçimi vardır.' },
      {
        t: 'list',
        head: 'Özetle',
        items: [
          ['✅', 'Olup bitmiş işler'],
          ['➕', 'fiil + ed ya da düzensiz biçim'],
          ['➖', 'didn’t + yalın fiil'],
          ['❓', 'Did + özne + yalın fiil?'],
        ],
        say: ['Özetle: geçmiş zaman olup bitmiş işleri anlatır. Düzenli fiiller ek alır, düzensizler ezberlenir. Olumsuz ve soruda yardımcı fiil kullanılır, ana fiil yalın kalır.'],
      },
      { t: 'quiz', q: 'Yesterday I ___ pizza.', options: ['eat', 'ate', 'eated'], answer: 1 },
      { t: 'quiz', q: 'Did you ___ the news?', options: ['hear', 'heard', 'hears'], answer: 0 },
      { t: 'quiz', q: 'We ___ at home last night.', options: ['was', 'were', 'are'], answer: 1 },
    ],
  },
  // ---------------------------------------------------------------- A2
  {
    id: 'going-to',
    lesson: 'going-to',
    lvl: 'A2',
    emoji: '🗺️',
    title: 'Planlar',
    en: 'be going to',
    color: '#14B8A6',
    scenes: [
      {
        t: 'title',
        big: 'be going to',
        sub: 'Planlar, niyetler ve tahminler',
        emoji: '🗺️',
        say: ['Bu videoda gelecekteki planlarımızı anlatmayı öğreniyoruz.', { en: 'Be going to.' }],
      },
      {
        t: 'list',
        head: 'Ne zaman kullanılır?',
        items: [
          ['🗓️', 'Önceden karar verdiğimiz planlar'],
          ['🎯', 'Niyetlerimiz, hedeflerimiz'],
          ['🌧️', 'Şu an gördüğümüze dayanan tahminler'],
        ],
      },
      {
        t: 'rule',
        parts: ['am / is / are', '+', '*going to', '+', 'yalın fiil'],
        tr: 'Olmak fiili özneye göre değişir, gerisi aynı kalır.',
      },
      {
        t: 'table',
        rows: [
          ['I', 'am going to'],
          ['he / she / it', 'is going to'],
          ['you / we / they', 'are going to'],
        ],
        tr: 'Konuşurken çoğunlukla kısaltılır: I’m, she’s, we’re.',
        say: [{ en: 'I’m going to travel. She’s going to travel. We’re going to travel.' }],
      },
      { t: 'example', words: w('I’m *going *to visit my grandma .'), tr: 'Büyükannemi ziyaret edeceğim.', emoji: '👵' },
      { t: 'example', words: w('They *are *going *to buy a car .'), tr: 'Bir araba alacaklar.', emoji: '🚗' },
      { t: 'example', words: w('She *is *going *to learn Spanish next year .'), tr: 'Seneye İspanyolca öğrenecek.', emoji: '🇪🇸' },
      { t: 'example', words: w('Look at the clouds ! It *is *going *to rain .'), tr: 'Bulutlara bak! Yağmur yağacak.', emoji: '🌧️' },
      {
        t: 'chips',
        head: 'Gelecek zaman ifadeleri',
        chips: ['tomorrow', 'tonight', 'next week', 'next year', 'this weekend', 'soon'],
        tr: 'Planlardan bahsederken bu ifadeler sık kullanılır.',
      },
      {
        t: 'rule',
        parts: ['am / is / are', '+', '*not', '+', 'going to'],
        tr: 'Olumsuzda not, olmak fiilinden sonra gelir.',
        say: ['Olumsuz cümlede', { en: 'not' }, 'olmak fiilinden sonra gelir.'],
      },
      { t: 'morph', label: 'Olumsuz: not', from: w('I am going to wait .'), to: w('I am *not going to wait .'), tr: 'Beklemeyeceğim.' },
      { t: 'morph', label: 'Olumsuz: isn’t', from: w('He is going to come .'), to: w('He *isn’t going to come .'), tr: 'O gelmeyecek.' },
      { t: 'rule', parts: ['*Am / Is / Are', '+', 'özne', '+', 'going to', '…?'], tr: 'Soru sorarken olmak fiili başa geçer.' },
      { t: 'morph', label: 'Soru: is öne geçer', from: w('He is going to study .'), to: w('*Is he going to study ?'), tr: 'Ders çalışacak mı?' },
      { t: 'morph', label: 'Soru: are öne geçer', from: w('You are going to stay .'), to: w('*Are you going to stay ?'), tr: 'Kalacak mısın?' },
      {
        t: 'table',
        head: ['soru', 'kısa cevap'],
        rows: [
          ['Are you going to come?', 'Yes, I am.'],
          ['Is it going to rain?', 'No, it isn’t.'],
        ],
        tr: 'Kısa cevapta olmak fiili tekrarlanır.',
        say: [{ en: 'Are you going to come? Yes, I am. Is it going to rain? No, it isn’t.' }],
      },
      {
        t: 'table',
        head: ['önceden karar', 'o anda karar'],
        rows: [['I’m going to call Ali tonight.', 'The phone is ringing. I’ll get it!']],
        tr: 'Önceden karar verdiysen going to, o anda karar verdiysen will.',
        say: ['Önceden verilmiş kararlar için bu kalıbı, o an verilen kararlar için ise', { en: 'will' }, 'kullanırız.'],
      },
      { t: 'tip', wrong: 'I going to sleep.', right: 'I’m going to sleep.', tr: 'Olmak fiili atlanmaz.' },
      { t: 'tip', wrong: 'She is going to plays.', right: 'She is going to play.', tr: 'Sondaki fiil hep yalın olur.' },
      {
        t: 'list',
        head: 'Özetle',
        items: [
          ['🗓️', 'Planlar ve tahminler'],
          ['➕', 'am / is / are + going to + fiil'],
          ['➖', 'am / is / are + not + going to'],
          ['❓', 'Am / Is / Are + özne + going to…?'],
        ],
        say: ['Özetle: bu kalıp planları, niyetleri ve gördüğümüze dayanan tahminleri anlatır. Olmak fiili özneye göre değişir, sondaki fiil yalın kalır.'],
      },
      { t: 'quiz', q: 'We ___ going to travel.', options: ['is', 'are', 'am'], answer: 1 },
      { t: 'quiz', q: 'She is going ___ a cake.', options: ['make', 'to make', 'making'], answer: 1 },
      { t: 'quiz', q: 'Look! That glass ___ fall!', options: ['is going to', 'going to', 'goes to'], answer: 0 },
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
      {
        t: 'title',
        big: 'Comparatives',
        sub: 'Karşılaştırma: daha büyük, daha güzel',
        emoji: '⚖️',
        say: ['Bu videoda iki şeyi karşılaştırmayı öğreniyoruz.'],
      },
      {
        t: 'list',
        head: 'Nasıl karşılaştırırız?',
        items: [
          ['📏', 'Kısa sıfatlara ek getiririz'],
          ['📐', 'Uzun sıfatların önüne bir kelime koyarız'],
          ['🔀', 'Bazı sıfatlar düzensizdir'],
          ['↔️', 'İki şeyi bir bağlaçla bağlarız'],
        ],
      },
      {
        t: 'rule',
        parts: ['kısa sıfat', '+', '*-er', '+', 'than'],
        tr: 'Tek heceli sıfatlara -er eklenir; “-den” için than gelir.',
        say: ['Tek heceli sıfatların sonuna bir ek getiririz.', { en: 'tall, taller. old, older. fast, faster.' }],
      },
      { t: 'example', words: w('Ali is *taller *than his brother .'), tr: 'Ali kardeşinden daha uzun.', emoji: '🧍' },
      {
        t: 'table',
        head: ['sıfat', 'daha …'],
        rows: [
          ['big', 'bigger'],
          ['hot', 'hotter'],
          ['nice', 'nicer'],
          ['happy', 'happier'],
          ['easy', 'easier'],
        ],
        tr: 'Sessiz-ünlü-sessiz ile bitenlerde son harf ikilenir; -y → -ier.',
        say: ['Yazımda birkaç kural var.', { en: 'big, bigger. hot, hotter. nice, nicer. happy, happier. easy, easier.' }],
      },
      { t: 'example', words: w('An elephant is *bigger *than a dog .'), tr: 'Fil köpekten daha büyüktür.', emoji: '🐘' },
      {
        t: 'rule',
        parts: ['*more', '+', 'uzun sıfat', '+', 'than'],
        tr: 'İki ve daha fazla heceli çoğu sıfatın önüne more gelir.',
        say: ['Uzun sıfatlarda ek yerine sıfatın önüne', { en: 'more' }, 'koyarız.'],
      },
      {
        t: 'table',
        head: ['sıfat', 'daha …'],
        rows: [
          ['beautiful', 'more beautiful'],
          ['expensive', 'more expensive'],
          ['interesting', 'more interesting'],
          ['difficult', 'more difficult'],
        ],
        tr: 'Uzun sıfatın kendisi değişmez.',
        say: [{ en: 'beautiful, more beautiful. expensive, more expensive. difficult, more difficult.' }],
      },
      { t: 'example', words: w('This book is *more *interesting *than that one .'), tr: 'Bu kitap ötekinden daha ilginç.', emoji: '📚' },
      { t: 'example', words: w('A car is *more *expensive *than a bike .'), tr: 'Araba bisikletten daha pahalıdır.', emoji: '🚗' },
      {
        t: 'table',
        head: ['sıfat', 'daha …'],
        rows: [
          ['good', 'better'],
          ['bad', 'worse'],
          ['far', 'farther'],
        ],
        tr: 'Bunlar düzensizdir, ezberlenir.',
        say: ['Bunlar düzensizdir, ezberlememiz gerekir.', { en: 'good, better. bad, worse. far, farther.' }],
      },
      { t: 'example', words: w('Your idea is *better *than mine .'), tr: 'Senin fikrin benimkinden daha iyi.', emoji: '💡' },
      { t: 'example', words: w('Today the weather is *worse *than yesterday .'), tr: 'Bugün hava dünden daha kötü.', emoji: '⛈️' },
      {
        t: 'morph',
        label: 'Karşılaştırma: -er + than',
        from: w('Tom is tall .'),
        to: w('Tom is *taller *than Sam .'),
        tr: 'Tom, Sam’den daha uzun.',
      },
      {
        t: 'rule',
        parts: ['not as', '+', '*sıfat', '+', 'as'],
        tr: '“… kadar … değil” demenin yolu.',
        say: ['Bir şeyin başka bir şey kadar olmadığını da söyleyebiliriz.'],
      },
      { t: 'example', words: w('My bike is *not *as fast *as your car .'), tr: 'Bisikletim senin araban kadar hızlı değil.', emoji: '🚲' },
      { t: 'tip', wrong: 'She is more tall than me.', right: 'She is taller than me.', tr: 'Kısa sıfatlarda ek yeterlidir; önüne ayrıca kelime gelmez.' },
      {
        t: 'tip',
        wrong: 'My car is faster from yours.',
        right: 'My car is faster than yours.',
        tr: 'Türkçedeki “-den” ekinin karşılığı than’dir.',
        say: ['Sık yapılan bir hata. Doğrusu şöyle:', { en: 'My car is faster than yours.' }, 'Türkçedeki den ekinin karşılığı bu kelimedir:', { en: 'than.' }],
      },
      { t: 'tip', wrong: 'This is more better.', right: 'This is better.', tr: 'Düzensiz sıfatların önüne ayrıca kelime gelmez.' },
      {
        t: 'list',
        head: 'Özetle',
        items: [
          ['📏', 'kısa sıfat + er + than'],
          ['📐', 'more + uzun sıfat + than'],
          ['🔀', 'good → better, bad → worse'],
          ['🟰', 'not as … as: kadar değil'],
        ],
        say: ['Özetle: kısa sıfatlar ek alır, uzun sıfatların önüne bir kelime gelir. Bazı sıfatlar düzensizdir. İki şeyi bir bağlaçla karşılaştırırız.'],
      },
      { t: 'quiz', q: 'A plane is ___ than a car.', options: ['fast', 'faster', 'more fast'], answer: 1 },
      { t: 'quiz', q: 'This test is ___ than the last one.', options: ['difficulter', 'more difficult', 'most difficult'], answer: 1 },
      { t: 'quiz', q: 'My English is ___ than last year.', options: ['gooder', 'better', 'more good'], answer: 1 },
    ],
  },
];

export const getVideo = (id: string) => VIDEOS.find((v) => v.id === id);
export const videoForLesson = (lessonId: string) => VIDEOS.find((v) => v.lesson === lessonId);
export const videoKey = (id: string) => `video-${id}`;

// ---------- seslendirme ----------

/** okunacak bir klip: Türkçe anlatım ya da İngilizce örnek */
export type Clip = { text: string; lang: 'tr' | 'en' };

/** kelime listesinden okunacak cümle: "She is *not happy ." → "She is not happy." */
export const sentence = (words: string[]) =>
  words
    .map((x) => x.replace(/^\*/, ''))
    .join(' ')
    .replace(/ ([.?!,])/g, '$1');

const QUIZ_SAY = 'Sıra sende!';
const TIP_SAY = 'Sık yapılan bir hata. Doğrusu şöyle:';

/** Sahnenin okunacak klipleri: yazılmış `say` ya da sahne türüne göre varsayılan */
export function narration(s: VScene): Clip[] {
  let say: Say[];
  if (s.say) say = s.say;
  else
    switch (s.t) {
      case 'title':
        say = [s.sub];
        break;
      case 'list':
        say = [s.head, ...s.items.map(([, text]) => text)];
        break;
      case 'rule':
      case 'table':
        say = [s.tr];
        break;
      case 'chips':
        say = [s.head, { en: `${s.chips.join(', ')}.` }, s.tr];
        break;
      case 'example':
        say = [{ en: sentence(s.words) }, s.tr];
        break;
      case 'morph':
        say = [{ en: sentence(s.from) }, { en: sentence(s.to) }, s.tr];
        break;
      case 'tip':
        say = [TIP_SAY, { en: s.right }, s.tr];
        break;
      case 'quiz':
        say = [QUIZ_SAY];
        break;
    }
  return say.map((x) => (typeof x === 'string' ? { text: x, lang: 'tr' } : { text: x.en, lang: 'en' }));
}

/** Sessiz oynarken bir sahnenin ekranda kalma süresi (ms): okuması uzun olan daha uzun kalır */
export function sceneMs(s: VScene): number {
  const read = (text: string) => text.length * 55;
  let ms: number;
  switch (s.t) {
    case 'title':
      ms = 3200;
      break;
    case 'list':
      ms = 1400 + s.items.length * 1100 + read(s.items.map((i) => i[1]).join(''));
      break;
    case 'rule':
      ms = 1400 + s.parts.length * 450 + read(s.tr);
      break;
    case 'table':
      ms = 1200 + s.rows.length * 900 + read(s.tr);
      break;
    case 'chips':
      ms = 1400 + s.chips.length * 350 + read(s.tr);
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
  return Math.min(11000, Math.max(3000, ms));
}
