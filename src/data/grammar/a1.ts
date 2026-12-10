import type { GrammarLesson } from '@/lib/grammar';
import { fill, mc, order } from '@/lib/quiz';

export const A1: GrammarLesson[] = [
  {
    id: 'to-be',
    lvl: 'A1',
    title: 'Olmak fiili',
    en: 'am / is / are',
    sum: 'Kim olduğumuzu, nasıl olduğumuzu ve nerede olduğumuzu anlatmanın temeli.',
    notes: [
      {
        h: 'Hangi özneyle hangisi?',
        b: 'Türkçede "-im, -sin, -dir" ekleriyle söylediklerimizi İngilizcede ayrı bir kelimeyle söyleriz:\nI → am\nhe / she / it → is\nyou / we / they → are\nKonuşurken çoğunlukla kısaltırız: I\'m, you\'re, he\'s, it\'s, we\'re, they\'re.',
        ex: [
          ['I am a student.', 'Ben öğrenciyim.'],
          ['She\'s tired today.', 'O bugün yorgun.'],
          ['We are at home.', 'Evdeyiz.'],
        ],
      },
      {
        h: 'Olumsuz ve soru',
        b: 'Olumsuz için fiilden sonra "not" gelir: is not (isn\'t), are not (aren\'t). "am not" kısaltılmaz: I\'m not.\nSoru için fiil öne geçer: Are you ready? Is he your brother?',
        ex: [
          ['It isn\'t cold.', 'Hava soğuk değil.'],
          ['Are they your friends?', 'Onlar senin arkadaşların mı?'],
          ['Yes, they are. / No, they aren\'t.', 'Evet. / Hayır.'],
        ],
      },
    ],
    tips: [
      'Türkçede "Ben öğrenciyim" tek kelimeyle olur, İngilizcede "am" atlanamaz: I student değil, I am a student.',
      'Meslek söylerken "a/an" unutulmaz: She is a doctor.',
    ],
    qs: [
      mc('My sister ___ a teacher.', ['am', 'is', 'are'], 1, 'she (my sister) → is'),
      mc('You ___ late again!', ['am', 'is', 'are'], 2),
      mc('I ___ hungry.', ['am', 'is', 'are'], 0),
      fill('They ___ in the garden. (olumlu)', ['are', "'re"]),
      fill('He ___ at school today. (olumsuz, kısa hali)', ["isn't", 'is not']),
      mc('Doğru soru hangisi?', ['You are happy?', 'Are you happy?', 'Is you happy?'], 1, 'Soruda fiil özneden önce gelir.'),
      order('is / my / this / book', 'This is my book', 'Bu benim kitabım.'),
      mc('"Biz kardeşiz." cümlesinin İngilizcesi:', ['We brothers.', 'We is brothers.', 'We are brothers.'], 2),
    ],
  },
  {
    id: 'there-is',
    lvl: 'A1',
    title: 'Var / yok',
    en: 'There is / There are',
    sum: 'Bir yerde bir şeyin var olup olmadığını söylemek.',
    notes: [
      {
        h: 'Tekil mi çoğul mu?',
        b: 'Tekil ya da sayılamayan şeyler için "there is" (there\'s), çoğul için "there are" kullanılır. Türkçedeki "var" kelimesinin karşılığıdır.',
        ex: [
          ['There is a cat on the sofa.', 'Kanepede bir kedi var.'],
          ['There are two banks in our street.', 'Sokağımızda iki banka var.'],
          ['There is some milk in the fridge.', 'Buzdolabında biraz süt var.'],
        ],
      },
      {
        h: 'Yok ve var mı?',
        b: '"Yok" için: there isn\'t / there aren\'t. Çoğul ve sayılamayanlarda genelde "any" eklenir.\n"Var mı?" için: Is there…? / Are there…?',
        ex: [
          ['There aren\'t any chairs here.', 'Burada hiç sandalye yok.'],
          ['Is there a pharmacy near here?', 'Yakınlarda eczane var mı?'],
        ],
      },
    ],
    tips: ['"Have" ile karıştırma: Masada bir kalem var → There is a pen on the table (The table has a pen değil).'],
    qs: [
      mc('___ a big park in my town.', ['There is', 'There are', 'It is'], 0),
      mc('___ many people at the concert.', ['There is', 'There are', 'They are'], 1),
      fill('___ there a bus stop near here? (soru)', 'Is'),
      fill('There ___ any eggs in the box. (olumsuz)', ["aren't", 'are not']),
      mc('Doğru cümle hangisi?', ['There is three apples.', 'There are three apples.', 'There have three apples.'], 1),
      order('there / a / is / problem', 'There is a problem', 'Bir sorun var.'),
      mc('"Odamda hiç pencere yok." →', ["There isn't any windows in my room.", "There aren't any windows in my room.", "My room isn't windows."], 1),
      fill('There ___ some water in the glass.', ['is', "'s"], 'water sayılamaz → is'),
    ],
  },
  {
    id: 'present-simple',
    lvl: 'A1',
    title: 'Geniş zaman',
    en: 'Present Simple (I work / she works)',
    sum: 'Alışkanlıklar, düzenli tekrarlanan işler ve genel doğrular.',
    notes: [
      {
        h: 'Ne zaman kullanılır?',
        b: 'Her zaman, genellikle ya da hiç yaptığımız şeyleri ve her zaman doğru olan bilgileri anlatır. Türkçedeki geniş zamana (-r, -ir) benzer.',
        ex: [
          ['I drink tea every morning.', 'Her sabah çay içerim.'],
          ['The sun rises in the east.', 'Güneş doğudan doğar.'],
          ['My parents live in Izmir.', 'Annemle babam İzmir\'de yaşıyor.'],
        ],
      },
      {
        h: 'he / she / it ile -s',
        b: 'Üçüncü tekil şahısta fiile -s eklenir: work → works, play → plays.\n-o, -sh, -ch, -ss, -x ile bitenlere -es: go → goes, watch → watches.\nSessiz harf + y → -ies: study → studies.\nhave → has (düzensiz).',
        ex: [
          ['She works in a hospital.', 'O bir hastanede çalışır.'],
          ['He watches TV after dinner.', 'Akşam yemeğinden sonra televizyon izler.'],
        ],
      },
      {
        h: 'Sıklık zarfları',
        b: 'always (her zaman), usually (genellikle), often (sık sık), sometimes (bazen), rarely (nadiren), never (asla). Fiilin önüne gelirler ama "be" fiilinin arkasına: I often walk to work. / She is always on time.',
      },
    ],
    tips: ['En sık hata -s\'yi unutmak: She like coffee değil, She likes coffee.', 'Şu an olan şeyler için geniş zaman değil, şimdiki zaman kullanılır.'],
    qs: [
      mc('My brother ___ football on Sundays.', ['play', 'plays', 'playing'], 1),
      fill('She ___ (study) English every day.', 'studies'),
      fill('He ___ (go) to bed at eleven.', 'goes'),
      mc('Water ___ at 100 degrees.', ['boil', 'boils', 'is boil'], 1),
      mc('Doğru cümle hangisi?', ['I usually am late.', 'I am usually late.', 'Usually I am late always.'], 1, '"be" ile sıklık zarfı arkadan gelir.'),
      order('always / breakfast / she / has', 'She always has breakfast', 'O her zaman kahvaltı yapar.'),
      fill('My cat ___ (have) green eyes.', 'has'),
      mc('"Biz hiç et yemeyiz." →', ['We never eat meat.', 'We eat never meat.', 'We don\'t never eat meat.'], 0),
    ],
  },
  {
    id: 'present-simple-questions',
    lvl: 'A1',
    title: 'Geniş zaman: olumsuz ve soru',
    en: "don't / doesn't · Do you…? / Does she…?",
    sum: 'Yardımcı fiil "do / does" ile olumsuz cümle ve soru kurmak.',
    notes: [
      {
        h: 'Olumsuz',
        b: 'I / you / we / they → don\'t + fiil\nhe / she / it → doesn\'t + fiil\nDikkat: "doesn\'t" kullanınca fiile -s eklenmez, çünkü -s zaten does\'ta.',
        ex: [
          ['I don\'t like horror films.', 'Korku filmlerini sevmem.'],
          ['She doesn\'t eat fish.', 'O balık yemez.'],
        ],
      },
      {
        h: 'Soru',
        b: 'Do / Does + özne + fiil? Kısa cevaplar: Yes, I do. / No, she doesn\'t.\nSoru kelimesiyle: Where do you live? What does he want?',
        ex: [
          ['Do you speak Turkish?', 'Türkçe konuşur musun?'],
          ['What time does the shop open?', 'Dükkân saat kaçta açılır?'],
        ],
      },
    ],
    tips: ['Does she likes değil, Does she like.', '"Be" fiiliyle do kullanılmaz: Do you hungry değil, Are you hungry.'],
    qs: [
      mc('He ___ coffee.', ["don't drink", "doesn't drink", "doesn't drinks"], 1),
      mc('___ your parents work on Saturdays?', ['Do', 'Does', 'Are'], 0),
      fill('___ she live near here? (soru)', 'Does'),
      fill('We ___ (not / watch) much TV.', ["don't watch", 'do not watch']),
      mc('Doğru soru hangisi?', ['Where does he works?', 'Where does he work?', 'Where he works?'], 1),
      order('do / where / live / you', 'Where do you live', 'Nerede yaşıyorsun?'),
      mc('"Does it rain a lot here?" sorusuna kısa olumlu cevap:', ['Yes, it rains.', 'Yes, it does.', 'Yes, it is.'], 1),
      fill('My dog ___ (not / like) cats.', ["doesn't like", 'does not like']),
    ],
  },
  {
    id: 'present-continuous',
    lvl: 'A1',
    title: 'Şimdiki zaman',
    en: 'Present Continuous (I am working)',
    sum: 'Şu anda ya da bu günlerde devam eden işler.',
    notes: [
      {
        h: 'Kuruluşu',
        b: 'am / is / are + fiil-ing. Türkçedeki "-yor" ekine benzer.\nYazım: come → coming (sondaki -e düşer), sit → sitting, run → running (tek heceli, sessiz-sesli-sessiz ile bitende son harf ikilenir), lie → lying.',
        ex: [
          ['I\'m reading a book now.', 'Şu an bir kitap okuyorum.'],
          ['They\'re playing in the garden.', 'Bahçede oynuyorlar.'],
        ],
      },
      {
        h: 'Ne zaman?',
        b: 'Konuştuğumuz anda olanlar (now, right now, at the moment), bu aralar geçici olarak süren şeyler (this week, these days) ve değişen durumlar.',
        ex: [
          ['She\'s working from home this week.', 'Bu hafta evden çalışıyor.'],
          ['Prices are going up.', 'Fiyatlar artıyor.'],
        ],
      },
      {
        h: 'Olumsuz ve soru',
        b: 'I\'m not / isn\'t / aren\'t + -ing. Soru: Are you listening? What is he doing?',
      },
    ],
    tips: ['"am/is/are" atlanmaz: I working değil, I am working.', 'Türkçede "seni seviyorum" -yor ile söylenir ama İngilizcede love, know, like gibi fiiller genelde -ing almaz (sonraki derste).'],
    qs: [
      mc('Look! The baby ___.', ['sleeps', 'is sleeping', 'sleeping'], 1),
      fill('We ___ (wait) for the bus right now.', ['are waiting', "'re waiting"]),
      fill('He ___ (sit) next to the window.', ['is sitting', "'s sitting"]),
      mc('What ___ you doing?', ['do', 'are', 'is'], 1),
      fill('I ___ (not / watch) TV at the moment.', ["'m not watching", 'am not watching']),
      mc('Doğru yazım hangisi?', ['writeing', 'writting', 'writing'], 2),
      order('raining / it / is / now', 'It is raining now', 'Şu an yağmur yağıyor.'),
      mc('"Bu aralar çok çalışıyorum." →', ['I work a lot these days.', "I'm working a lot these days.", 'I working a lot these days.'], 1),
    ],
  },
  {
    id: 'simple-vs-continuous',
    lvl: 'A1',
    title: 'Geniş zaman mı, şimdiki zaman mı?',
    en: 'I do vs I am doing',
    sum: 'Alışkanlık ile şu an olanı ayırt etmek; -ing almayan fiiller.',
    notes: [
      {
        h: 'Fark',
        b: 'Geniş zaman: genel olarak, her zaman, düzenli olarak.\nŞimdiki zaman: şu an, bu aralar, geçici olarak.',
        ex: [
          ['He drives to work. (her gün)', 'İşe arabayla gider.'],
          ['He is walking today because his car is broken.', 'Arabası bozuk olduğu için bugün yürüyor.'],
        ],
      },
      {
        h: 'Durum fiilleri (-ing almaz)',
        b: 'Duygu, düşünce ve sahiplik bildiren fiiller genelde şimdiki zamanda kullanılmaz: like, love, hate, want, need, know, understand, believe, remember, mean, own, belong.\nAnlam değişirse kullanılabilir: I think (sanırım) / I\'m thinking (düşünüyorum, düşünme eylemi).',
        ex: [
          ['I know the answer.', 'Cevabı biliyorum.'],
          ['Do you understand me?', 'Beni anlıyor musun?'],
        ],
      },
    ],
    qs: [
      mc('I ___ what you mean.', ['understand', "'m understanding", 'understanding'], 0),
      mc('Be quiet! I ___ on the phone.', ['talk', "'m talking", 'talks'], 1),
      mc('She usually ___ jeans, but today she ___ a dress.', ['wears / wears', "is wearing / wears", "wears / 's wearing"], 2),
      fill('This bag ___ (belong) to my mother.', 'belongs'),
      fill('Where are the kids? — They ___ (play) outside.', ['are playing', "'re playing"]),
      mc('"Bu kitabı istiyorum." →', ["I'm wanting this book.", 'I want this book.', 'I wanting this book.'], 1),
      mc('Water ___ at 0 °C.', ['freezes', 'is freezing', 'freeze'], 0),
      order('think / I / is / right / she', 'I think she is right', 'Bence o haklı.'),
    ],
  },
  {
    id: 'plurals-countable',
    lvl: 'A1',
    title: 'Çoğullar ve sayılabilen isimler',
    en: 'books, children · countable / uncountable',
    sum: 'İsimleri çoğul yapmak; sayılabilen ve sayılamayan isimler.',
    notes: [
      {
        h: 'Çoğul yapmak',
        b: 'Genelde -s: book → books. -s, -sh, -ch, -x ile bitenlere -es: bus → buses, box → boxes. Sessiz + y → -ies: city → cities. -f/-fe → -ves: knife → knives.\nDüzensizler: man → men, woman → women, child → children, person → people, foot → feet, tooth → teeth, mouse → mice.',
      },
      {
        h: 'Sayılabilen / sayılamayan',
        b: 'Sayılabilenler tekil ve çoğul olur: an apple, three apples.\nSayılamayanlar çoğul olmaz, "a/an" almaz: water, milk, money, information, advice, furniture, bread, music, news.\nMiktar için kalıp kullanırız: a glass of water, a piece of advice, a loaf of bread.',
        ex: [
          ['Can you give me some advice?', 'Bana biraz tavsiye verebilir misin?'],
          ['I bought two bottles of water.', 'İki şişe su aldım.'],
        ],
      },
    ],
    tips: ['Türkçede "bilgiler, tavsiyeler" deriz ama İngilizcede information ve advice çoğul olmaz.', '"Numbers" sonrası isim çoğul olur: two cats (Türkçedeki "iki kedi" gibi tekil değil).'],
    qs: [
      mc('Çoğulu doğru olan hangisi?', ['childs', 'childrens', 'children'], 2),
      fill('one box → two ___', 'boxes'),
      fill('one city → three ___', 'cities'),
      mc('I need some ___.', ['informations', 'information', 'an information'], 1),
      mc('There are five ___ in the room.', ['person', 'peoples', 'people'], 2),
      mc('Hangisi sayılamaz?', ['chair', 'furniture', 'table'], 1),
      fill('Can I have a ___ of water? (bardak)', 'glass'),
      mc('"Dişlerim ağrıyor." →', ['My tooths hurt.', 'My teeth hurt.', 'My teeths hurt.'], 1),
    ],
  },
  {
    id: 'articles-basic',
    lvl: 'A1',
    title: 'a / an / the',
    en: 'Articles: a, an, the',
    sum: 'İsimlerden önce gelen küçük ama önemli kelimeler.',
    notes: [
      {
        h: 'a / an',
        b: 'Tekil, sayılabilen ve ilk kez söz edilen ya da "herhangi bir" anlamındaki isimlerden önce. Sesli harf SESİYLE başlayan kelimelerden önce "an": an apple, an hour (h okunmaz). Ama a university (yu sesiyle başlar).',
        ex: [
          ['I have a car.', 'Bir arabam var.'],
          ['She is an engineer.', 'O bir mühendis.'],
        ],
      },
      {
        h: 'the',
        b: 'Hangisinden söz ettiğimizi ikimiz de biliyorsak: ikinci kez söz edilen, tek olan (the sun, the moon), belirli olan şeyler.',
        ex: [
          ['I saw a dog. The dog was very big.', 'Bir köpek gördüm. Köpek çok büyüktü.'],
          ['Can you close the door, please?', 'Kapıyı kapatır mısın lütfen?'],
        ],
      },
      {
        h: 'Hiçbiri',
        b: 'Genel olarak çoğul ya da sayılamayan isimlerden söz ederken artikel kullanılmaz: I like cats. Water is important. Yemek, dil, spor adlarında da: I play football. We speak English.',
      },
    ],
    qs: [
      mc('She is ___ honest person.', ['a', 'an', 'the'], 1, '"honest"te h okunmaz, o sesiyle başlar.'),
      mc('I go to ___ university in Ankara.', ['a', 'an', 'the'], 0),
      mc('Look at ___ moon!', ['a', 'an', 'the'], 2),
      mc('I love ___ music.', ['the', 'a', '— (hiçbiri)'], 2),
      fill('I bought ___ umbrella yesterday.', 'an'),
      mc('We have a cat and a dog. ___ cat is black.', ['A', 'The', 'An'], 1),
      mc('Doğru cümle hangisi?', ['He plays the tennis.', 'He plays tennis.', 'He plays a tennis.'], 1),
      fill('It takes ___ hour to get there.', 'an'),
    ],
  },
  {
    id: 'pronouns-possessives',
    lvl: 'A1',
    title: 'Zamirler ve iyelik',
    en: "I / me / my / mine · Tom's",
    sum: 'Kişileri ve sahipliği doğru kelimeyle anlatmak.',
    notes: [
      {
        h: 'Dört grup',
        b: 'Özne: I, you, he, she, it, we, they\nNesne: me, you, him, her, it, us, them\nİyelik sıfatı (isimden önce): my, your, his, her, its, our, their\nİyelik zamiri (tek başına): mine, yours, his, hers, ours, theirs',
        ex: [
          ['She loves him.', 'O (kadın) onu (erkeği) seviyor.'],
          ['This is my phone. That one is yours.', 'Bu benim telefonum. Şu seninki.'],
        ],
      },
      {
        h: "İnsanlarda 's",
        b: "Sahiplik için ismin sonuna 's: Ali's car, my mother's job. Çoğulda sadece kesme: my parents' house. Düzensiz çoğulda 's: the children's toys.",
      },
    ],
    tips: ['Türkçede "o" kadın, erkek ve nesne için aynı; İngilizcede he / she / it ayrı.', "its (onun) ile it's (it is) karıştırılmamalı."],
    qs: [
      mc('Can you help ___?', ['I', 'me', 'my'], 1),
      mc('This isn\'t my pen. It\'s ___.', ['her', 'hers', 'she'], 1),
      mc('The dog is eating ___ food.', ["it's", 'its', 'his'], 1),
      fill('We love ___ grandparents. (bizim)', 'our'),
      fill('Give the keys to ___. (onlara)', 'them'),
      mc('"Annemin arabası" →', ["my mother car", "my mother's car", "the car my mother"], 1),
      mc('Doğru cümle hangisi?', ['Him is my brother.', 'He is my brother.', 'His is my brother.'], 1),
      order("is / friend / this / Ayşe's", "This is Ayşe's friend", 'Bu, Ayşe\'nin arkadaşı.'),
    ],
  },
  {
    id: 'can',
    lvl: 'A1',
    title: 'Yetenek ve izin',
    en: "can / can't",
    sum: 'Yapabildiklerimizi söylemek, izin ve rica.',
    notes: [
      {
        h: 'Kuruluşu',
        b: 'can + fiilin yalın hali; bütün öznelerle aynı (she can, -s almaz). Olumsuz: cannot / can\'t. Soru: Can you…?',
        ex: [
          ['I can swim.', 'Yüzebilirim.'],
          ['She can\'t drive.', 'Araba süremez.'],
          ['Can I open the window?', 'Pencereyi açabilir miyim?'],
        ],
      },
      {
        h: 'Kullanımlar',
        b: 'Yetenek (I can speak two languages), izin (You can sit here), rica (Can you help me?), olasılık (It can be cold in April).',
      },
    ],
    tips: ['can\'dan sonra "to" gelmez: I can to swim değil.'],
    qs: [
      mc('My grandmother ___ use a computer.', ["can't", "can't to", "doesn't can"], 0),
      mc('___ you play the guitar?', ['Do', 'Can', 'Are'], 1),
      fill('He ___ (yetenek) speak Japanese very well.', 'can'),
      mc('Doğru cümle hangisi?', ['She cans cook.', 'She can cooks.', 'She can cook.'], 2),
      mc('"Burada sigara içemezsin." →', ["You can't smoke here.", "You don't can smoke here.", 'You can smoke not here.'], 0),
      order('you / me / help / can', 'Can you help me', 'Bana yardım edebilir misin?'),
      mc('"Can I use your phone?" — "Sure, ___."', ['you can', 'you can use it', 'Her ikisi de olur'], 2),
      fill("Penguins are birds, but they ___ fly. (olumsuz)", ["can't", 'cannot']),
    ],
  },
  {
    id: 'past-be',
    lvl: 'A1',
    title: 'Geçmişte olmak',
    en: 'was / were',
    sum: '"be" fiilinin geçmiş hali: idi, -di.',
    notes: [
      {
        h: 'Kuruluşu',
        b: 'I / he / she / it → was\nyou / we / they → were\nOlumsuz: wasn\'t, weren\'t. Soru: Was she…? Were you…?',
        ex: [
          ['I was tired yesterday.', 'Dün yorgundum.'],
          ['We were at the cinema last night.', 'Dün akşam sinemadaydık.'],
          ['Was the film good?', 'Film güzel miydi?'],
        ],
      },
      {
        h: 'Geçmiş zaman ifadeleri',
        b: 'yesterday (dün), last week (geçen hafta), two days ago (iki gün önce), in 2010 (2010\'da), when I was a child (çocukken).',
      },
    ],
    qs: [
      mc('The weather ___ terrible last weekend.', ['was', 'were', 'is'], 0),
      mc('Where ___ you yesterday?', ['was', 'were', 'did'], 1),
      fill('My parents ___ at home last night.', 'were'),
      fill('It ___ (olumsuz) expensive.', ["wasn't", 'was not']),
      mc('"Çocukken utangaçtım." →', ['I am shy when I was a child.', 'I was shy when I was a child.', 'I were shy when I was a child.'], 1),
      order('was / where / the / party', 'Where was the party', 'Parti neredeydi?'),
      mc('Were they happy? — No, they ___.', ["wasn't", "weren't", "didn't"], 1),
      fill('Three years ___, I lived in Bursa. (önce)', 'ago'),
    ],
  },
  {
    id: 'past-simple',
    lvl: 'A1',
    title: 'Geçmiş zaman',
    en: 'Past Simple (worked / went)',
    sum: 'Geçmişte olmuş bitmiş olaylar.',
    notes: [
      {
        h: 'Düzenli fiiller',
        b: 'Fiile -ed eklenir: work → worked, play → played. -e ile bitene -d: live → lived. Sessiz + y → -ied: study → studied. Tek heceli kısa fiilde son harf ikilenir: stop → stopped.',
        ex: [['We watched a film last night.', 'Dün akşam bir film izledik.']],
      },
      {
        h: 'Düzensiz fiiller',
        b: 'En sık kullanılanların çoğu düzensizdir ve ezberlenir: go → went, see → saw, eat → ate, have → had, make → made, take → took, come → came, buy → bought, think → thought, write → wrote.',
        ex: [['She went to London in May.', 'Mayısta Londra\'ya gitti.']],
      },
      {
        h: 'Olumsuz ve soru: did',
        b: 'Olumsuz: didn\'t + fiilin yalın hali. Soru: Did + özne + yalın fiil? Bütün öznelerle aynı.\nDikkat: did varsa fiil geçmiş hale getirilmez: I didn\'t go (I didn\'t went değil).',
        ex: [
          ['I didn\'t see him.', 'Onu görmedim.'],
          ['Did you call your mother?', 'Anneni aradın mı?'],
        ],
      },
    ],
    qs: [
      fill('I ___ (visit) my aunt last Sunday.', 'visited'),
      fill('She ___ (buy) a new coat yesterday.', 'bought'),
      mc('They ___ to the beach two days ago.', ['go', 'went', 'gone'], 1),
      mc('We ___ the answer.', ["didn't knew", "didn't know", "not knew"], 1),
      mc('___ you enjoy the trip?', ['Do', 'Were', 'Did'], 2),
      fill('He ___ (stop) the car.', 'stopped'),
      order('did / when / arrive / you', 'When did you arrive', 'Ne zaman vardın?'),
      mc('"Kahvaltı yapmadım." →', ["I didn't have breakfast.", "I didn't had breakfast.", "I wasn't have breakfast."], 0),
    ],
  },
  {
    id: 'prepositions-time',
    lvl: 'A1',
    title: 'Zaman edatları',
    en: 'at / on / in (time)',
    sum: 'Saatler, günler, aylar ve yıllar için doğru edat.',
    notes: [
      {
        h: 'Kural',
        b: 'at → saatler ve kısa anlar: at 7 o\'clock, at noon, at night, at the weekend (İngiliz kullanımı).\non → günler ve tarihler: on Monday, on 23 April, on my birthday.\nin → aylar, mevsimler, yıllar, yüzyıllar ve günün bölümleri: in May, in summer, in 2024, in the morning.',
        ex: [
          ['The lesson starts at nine.', 'Ders dokuzda başlıyor.'],
          ['I was born on 5 March.', '5 Mart\'ta doğdum.'],
          ['We go skiing in winter.', 'Kışın kayağa gideriz.'],
        ],
      },
      {
        h: 'Edatsız ifadeler',
        b: 'this, next, last, every ile edat kullanılmaz: next week, last Friday, every morning, this summer.',
      },
    ],
    qs: [
      mc('My flight is ___ 6:30.', ['in', 'on', 'at'], 2),
      mc('Schools open ___ September.', ['in', 'on', 'at'], 0),
      mc('See you ___ Friday!', ['in', 'on', 'at'], 1),
      mc('I usually read ___ the evening.', ['in', 'on', 'at'], 0),
      mc('Doğru cümle hangisi?', ['I will call you on next week.', 'I will call you next week.', 'I will call you in next week.'], 1),
      fill('The museum was built ___ 1890.', 'in'),
      fill('We have a party ___ New Year\'s Eve.', 'on'),
      fill('Owls hunt ___ night.', 'at'),
    ],
  },
  {
    id: 'prepositions-place',
    lvl: 'A1',
    title: 'Yer edatları',
    en: 'in / on / at / under / next to…',
    sum: 'Bir şeyin nerede olduğunu anlatmak.',
    notes: [
      {
        h: 'Temel edatlar',
        b: 'in → içinde (in the box, in Istanbul)\non → üstünde, yüzeyinde (on the table, on the wall)\nat → bir noktada, bir yerde (at the door, at school, at home)\nunder → altında · next to → yanında · between → arasında · behind → arkasında · in front of → önünde · opposite → karşısında',
        ex: [
          ['The keys are in my bag.', 'Anahtarlar çantamda.'],
          ['There\'s a picture on the wall.', 'Duvarda bir resim var.'],
          ['The bank is between the café and the bakery.', 'Banka kafe ile fırının arasında.'],
        ],
      },
      {
        h: 'Kalıplaşmış kullanımlar',
        b: 'at home, at work, at school, at the station · in bed, in the car, in hospital · on the bus, on the train, on the plane, on the first floor.',
      },
    ],
    qs: [
      mc('The cat is sleeping ___ the bed. (yatağın altında)', ['on', 'under', 'in'], 1),
      mc('I\'ll meet you ___ the bus stop.', ['at', 'in', 'on'], 0),
      mc('She lives ___ the second floor.', ['in', 'on', 'at'], 1),
      mc('He is ___ bed. He\'s ill.', ['in', 'on', 'at'], 0),
      fill('My house is ___ the school. (karşısında)', 'opposite'),
      fill('We were ___ the train when you called.', 'on'),
      mc('"Arabanın önünde" →', ['in front of the car', 'in the front the car', 'before of the car'], 0),
      fill('There\'s a lamp ___ to the sofa. (yanında)', 'next'),
    ],
  },
  {
    id: 'question-words',
    lvl: 'A1',
    title: 'Soru kelimeleri',
    en: 'What / Where / When / Who / Why / How',
    sum: 'Bilgi isteyen soruları doğru sırayla kurmak.',
    notes: [
      {
        h: 'Kelimeler',
        b: 'What (ne), Where (nerede/nereye), When (ne zaman), Who (kim), Why (neden), How (nasıl), Which (hangisi), Whose (kimin).\nHow ile: How old (kaç yaşında), How much (ne kadar, sayılamayan), How many (kaç tane), How often (ne sıklıkla), How long (ne kadar süre).',
      },
      {
        h: 'Sıralama',
        b: 'Soru kelimesi + yardımcı fiil (do/does/did/is/are/can) + özne + fiil.\nÖzneyi soruyorsak yardımcı fiil gerekmez: Who called you? (Seni kim aradı?) — Who did you call? (Sen kimi aradın?)',
        ex: [
          ['Where do you work?', 'Nerede çalışıyorsun?'],
          ['How many brothers have you got?', 'Kaç erkek kardeşin var?'],
          ['Who broke the window?', 'Camı kim kırdı?'],
        ],
      },
    ],
    qs: [
      mc('___ is your birthday? — In June.', ['Where', 'When', 'Who'], 1),
      mc('___ milk do we need?', ['How many', 'How much', 'How often'], 1),
      mc('___ is that man? — He\'s my uncle.', ['Who', 'What', 'Whose'], 0),
      order('does / start / when / film / the', 'When does the film start', 'Film ne zaman başlıyor?'),
      mc('"Pencereyi kim açtı?" →', ['Who did open the window?', 'Who opened the window?', 'Who the window opened?'], 1),
      fill('___ often do you go to the gym? (Ne sıklıkla)', 'How'),
      fill('___ bag is this? — It\'s mine. (Kimin)', 'Whose'),
      mc('___ are you crying? — Because I\'m sad.', ['What', 'How', 'Why'], 2),
    ],
  },
  {
    id: 'some-any-much-many',
    lvl: 'A1',
    title: 'Miktar bildiren kelimeler',
    en: 'some / any / much / many / a lot of',
    sum: 'Ne kadar ya da kaç tane olduğunu söylemek.',
    notes: [
      {
        h: 'some / any',
        b: 'some → olumlu cümlelerde ve teklif/ricada (biraz, birkaç): I have some friends. Would you like some tea?\nany → olumsuz ve sorularda: I don\'t have any money. Have you got any questions?',
      },
      {
        h: 'much / many / a lot of',
        b: 'many → sayılabilen çoğul (many books)\nmuch → sayılamayan (much time), çoğunlukla olumsuz ve sorularda\na lot of / lots of → ikisiyle de, özellikle olumlu cümlede\nAz için: a few (sayılabilen), a little (sayılamayan).',
        ex: [
          ['There isn\'t much time.', 'Fazla zaman yok.'],
          ['She has a lot of friends.', 'Çok arkadaşı var.'],
          ['I need a little help.', 'Biraz yardıma ihtiyacım var.'],
        ],
      },
    ],
    qs: [
      mc('Is there ___ sugar in the cupboard?', ['some', 'any', 'many'], 1),
      mc('I bought ___ apples at the market.', ['some', 'any', 'much'], 0),
      mc('How ___ people came to the party?', ['much', 'many', 'lot'], 1),
      mc('We don\'t have ___ time.', ['many', 'much', 'a few'], 1),
      fill('Would you like ___ coffee?', 'some'),
      mc('I have ___ friends in Spain. (birkaç)', ['a little', 'a few', 'much'], 1),
      fill('She drinks a ___ of water every day.', 'lot'),
      mc('Doğru cümle hangisi?', ["There aren't some eggs.", "There aren't any eggs.", "There isn't many eggs."], 1),
    ],
  },
];
