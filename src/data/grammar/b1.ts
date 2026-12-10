import type { GrammarLesson } from '@/lib/grammar';
import { fill, mc, order } from '@/lib/quiz';

export const B1: GrammarLesson[] = [
  {
    id: 'present-perfect-continuous',
    lvl: 'B1',
    title: 'Süregelen eylem',
    en: 'Present Perfect Continuous (I have been doing)',
    sum: 'Geçmişte başlayıp şimdiye kadar süren ya da yeni bitmiş, izi görülen eylemler.',
    notes: [
      {
        h: 'Kuruluşu',
        b: 'have / has been + fiil-ing.\nSüreye ve eylemin kendisine odaklanır: How long have you been learning English? (Ne zamandır İngilizce öğreniyorsun?)',
        ex: [
          ['It has been raining all day.', 'Bütün gün yağmur yağıyor.'],
          ['I\'ve been waiting for you since six.', 'Altıdan beri seni bekliyorum.'],
        ],
      },
      {
        h: 'Yeni bitmiş, izi duran eylem',
        b: 'Sonucu şu an görülen ama kendisi az önce bitmiş eylemler: You\'re out of breath. Have you been running? (Nefes nefesesin. Koşuyor muydun?)',
      },
      {
        h: 'Simple mı continuous mı?',
        b: 'Present perfect simple → sonuç, ne kadar/kaç tane: I\'ve written three emails.\nPresent perfect continuous → süreç, ne kadar süre: I\'ve been writing emails all morning.\nDurum fiilleri (know, like, own) continuous olmaz: I\'ve known her for years.',
      },
    ],
    qs: [
      mc('She ___ for this company since 2018.', ['works', 'has been working', 'is working'], 1),
      mc('Your eyes are red. ___ you ___?', ['Have / been crying', 'Did / cry', 'Are / crying'], 0),
      mc('I ___ four cups of coffee today.', ['have been drinking', 'have drunk', 'drink'], 1, 'Sayı/sonuç → simple.'),
      fill('How long ___ you been living in Ankara?', 'have'),
      fill('They ___ (play) tennis for two hours.', ["'ve been playing", 'have been playing']),
      mc('I ___ him since we were children.', ["'ve been knowing", "'ve known", 'know'], 1),
      order('been / we / waiting / have / ages / for', 'We have been waiting for ages', 'Çok uzun zamandır bekliyoruz.'),
      mc('"Bütün sabah bu raporu yazıyordum (hâlâ bitmedi)." →', ["I've been writing this report all morning.", "I've written this report all morning.", 'I wrote this report all morning.'], 0),
    ],
  },
  {
    id: 'past-perfect',
    lvl: 'B1',
    title: 'Geçmişin geçmişi',
    en: 'Past Perfect (I had done)',
    sum: 'Geçmişteki bir olaydan daha önce olmuş şeyler.',
    notes: [
      {
        h: 'Kuruluşu',
        b: 'had + fiilin 3. hali (bütün öznelerle aynı). Kısaltma: I\'d, she\'d.\nTürkçedeki "-mişti" ekine benzer.',
        ex: [
          ['When we arrived, the film had already started.', 'Vardığımızda film çoktan başlamıştı.'],
          ['I had never seen snow before I moved to Erzurum.', 'Erzurum\'a taşınmadan önce hiç kar görmemiştim.'],
        ],
      },
      {
        h: 'Sıralama farkı',
        b: 'When I got home, my wife left. → Ben gelince karım çıktı (önce ben geldim).\nWhen I got home, my wife had left. → Ben geldiğimde karım çıkmıştı (önce o çıktı).\nafter / before sırayı zaten açık ettiğinde past simple de yeterlidir.',
      },
      {
        h: 'Past Perfect Continuous',
        b: 'had been + -ing: geçmişteki bir andan önce bir süre devam etmiş eylem: She was tired because she had been working all night.',
      },
    ],
    qs: [
      mc('By the time the police arrived, the thief ___.', ['escaped', 'had escaped', 'has escaped'], 1),
      mc('I didn\'t know him. I ___ him before.', ["hadn't met", "didn't meet", "haven't met"], 0),
      fill('She ___ (already / leave) when I called.', ['had already left', "'d already left"]),
      mc('The ground was wet. It ___ all night.', ['had been raining', 'has been raining', 'was rained'], 0),
      fill('___ you ever flown before that trip? (soru)', 'Had'),
      mc('The film started at 8:30. We arrived at 8:10. When we arrived, the film ___.', ['had started', "hadn't started yet", 'started'], 1),
      order('had / forgotten / I / realised / I / my keys', 'I realised I had forgotten my keys', 'Anahtarlarımı unuttuğumu fark ettim.'),
      mc('"O zamana kadar hiç uçağa binmemişti." →', ['He had never been on a plane until then.', 'He has never been on a plane until then.', 'He never was on a plane until then.'], 0),
    ],
  },
  {
    id: 'used-to',
    lvl: 'B1',
    title: 'Eskiden',
    en: 'used to / would',
    sum: 'Geçmişte olan ama artık olmayan alışkanlıklar ve durumlar.',
    notes: [
      {
        h: 'used to',
        b: 'used to + yalın fiil: eskiden yapardım, artık yapmıyorum. Alışkanlık ve durum için kullanılır.\nOlumsuz: didn\'t use to. Soru: Did you use to…?',
        ex: [
          ['I used to play the violin.', 'Eskiden keman çalardım.'],
          ['There used to be a cinema here.', 'Eskiden burada bir sinema vardı.'],
          ['Did you use to have long hair?', 'Eskiden saçın uzun muydu?'],
        ],
      },
      {
        h: 'would',
        b: 'Geçmişte tekrarlanan eylemleri anlatırken (hikâye dilinde) would da kullanılabilir: Every summer we would go to my grandfather\'s village.\nAma durum fiilleriyle would olmaz: I used to have a dog (I would have a dog YANLIŞ).',
      },
    ],
    tips: ['"use to" ve "used to" karıştırılır: did ile birlikte "use to" (didn\'t use to).', 'Bu kalıp şimdiki zamanda kullanılmaz; şimdiki alışkanlık için usually.'],
    qs: [
      mc('I ___ like vegetables, but now I love them.', ["didn't use to", "didn't used to", "wasn't used to"], 0),
      mc('There ___ be a big tree in our garden.', ['use to', 'used to', 'would'], 1),
      fill('___ you use to walk to school? (soru)', 'Did'),
      mc('When I was a child, my dad ___ read me stories every night.', ['would', 'was used', 'use'], 0),
      mc('Hangisi YANLIŞ?', ['I used to have a bike.', 'I would have a bike.', 'I used to ride my bike every day.'], 1, '"have" durum fiili; would ile olmaz.'),
      fill('She ___ to smoke, but she gave up. (eskiden)', 'used'),
      order('used / live / we / to / in Izmir', 'We used to live in Izmir', 'Eskiden İzmir\'de yaşardık.'),
      mc('"Eskiden çok kitap okurdum." →', ['I use to read a lot.', 'I used to read a lot.', 'I was used to read a lot.'], 1),
    ],
  },
  {
    id: 'ability',
    lvl: 'B1',
    title: 'Yapabilmek: geçmiş ve gelecek',
    en: 'can / could / be able to / manage to',
    sum: 'Yeteneği farklı zamanlarda ifade etmek.',
    notes: [
      {
        h: 'could ve was able to',
        b: 'Geçmişteki genel yetenek: could ya da was able to. My grandmother could speak French.\nGeçmişte belli bir durumda bir şeyi başarmak: was able to / managed to (could değil!): The fire spread fast, but everybody was able to escape.\nOlumsuzda couldn\'t her iki durumda da olur: I couldn\'t open the door.',
      },
      {
        h: 'Diğer zamanlar',
        b: 'can\'ın başka zamanı yoktur, be able to kullanılır:\nwill be able to (yapabileceğim), have been able to, might be able to, would like to be able to.',
        ex: [
          ['I\'ll be able to help you tomorrow.', 'Yarın sana yardım edebileceğim.'],
          ['I haven\'t been able to sleep lately.', 'Son zamanlarda uyuyamıyorum.'],
        ],
      },
    ],
    qs: [
      mc('After a long search, we ___ find a hotel.', ['could', 'were able to', 'can'], 1, 'Belli bir durumda başarma → was/were able to.'),
      mc('I ___ swim when I was five.', ['could', 'can', 'will be able'], 0),
      mc('Next year I ___ drive.', ['can', 'will can', "'ll be able to"], 2),
      fill("I'm sorry, I ___ come to your party last week. (olumsuz)", ["couldn't", 'could not', "wasn't able to"]),
      fill('She has never ___ able to understand maths.', 'been'),
      mc('The exam was hard, but I ___ to pass it.', ['managed', 'could', 'succeeded'], 0),
      order('to / able / be / might / I / come', 'I might be able to come', 'Belki gelebilirim.'),
      mc('"Çocukken üç dil konuşabiliyordu." →', ['She could speak three languages as a child.', 'She can spoke three languages as a child.', 'She could spoke three languages as a child.'], 0),
    ],
  },
  {
    id: 'may-might',
    lvl: 'B1',
    title: 'Olasılık',
    en: 'may / might / could',
    sum: 'Emin olmadığımız şeyleri söylemek.',
    notes: [
      {
        h: 'Şimdi ve gelecekte olasılık',
        b: 'may / might / could + yalın fiil: belki, -ebilir.\nIt might rain later. (Sonra yağmur yağabilir.)\nShe may be at home. (Evde olabilir.)\nOlumsuz: may not / might not (could not değil — couldn\'t "imkânsız" anlamı verir).',
        ex: [
          ['I might go to the gym tonight.', 'Bu akşam spora gidebilirim.'],
          ['He may not know the answer.', 'Cevabı bilmiyor olabilir.'],
        ],
      },
      {
        h: 'Devam eden olasılık',
        b: 'might be + -ing: Don\'t call now. She might be sleeping.',
      },
    ],
    qs: [
      mc('Take an umbrella. It ___ rain.', ['might', 'must', 'can'], 0),
      mc("I'm not sure, but he ___ be in his office.", ['may', 'will', 'should'], 0),
      mc('Hangisi "belki gelmez" anlamında?', ["She couldn't come.", 'She might not come.', "She can't come."], 1),
      fill('They ___ be watching TV. Their lights are on. (olasılık)', ['might', 'may', 'could']),
      mc('We ___ go to Italy next summer — we haven\'t decided.', ['might', 'must', 'will'], 0),
      fill('Be careful. That dog ___ bite. (olabilir)', ['might', 'may', 'could']),
      order('might / late / be / I', 'I might be late', 'Geç kalabilirim.'),
      mc('"Haklı olabilirsin." →', ['You might be right.', 'You might are right.', 'You can be right maybe.'], 0),
    ],
  },
  {
    id: 'passive-basic',
    lvl: 'B1',
    title: 'Edilgen yapı',
    en: 'Passive (is done / was done)',
    sum: 'Eylemi kimin yaptığı değil, ne olduğu önemli olduğunda.',
    notes: [
      {
        h: 'Kuruluşu',
        b: 'be + fiilin 3. hali. Türkçedeki "-ıl/-ın" ekine benzer.\nPresent: is/are made · Past: was/were made.\nYapanı söylemek istersek "by" kullanırız: This book was written by Orhan Pamuk.',
        ex: [
          ['English is spoken all over the world.', 'İngilizce dünyanın her yerinde konuşulur.'],
          ['The bridge was built in 1973.', 'Köprü 1973\'te yapıldı.'],
        ],
      },
      {
        h: 'Ne zaman?',
        b: 'Yapan bilinmiyorsa, önemsizse ya da açıksa: My bike was stolen. (Kimin çaldığını bilmiyorum.)\nResmî ve bilimsel yazılarda çok sık: The samples were analysed.',
      },
    ],
    tips: ['Edilgen yapıda "be" atlanmaz: The car washed YANLIŞ → The car was washed.'],
    qs: [
      mc('Paper ___ from wood.', ['makes', 'is made', 'is making'], 1),
      mc('The thieves ___ last night.', ['were caught', 'caught', 'was caught'], 0),
      fill('This castle ___ (build) in the 12th century.', 'was built'),
      fill('Rice ___ (grow) in many Asian countries.', 'is grown'),
      mc('"Romeo and Juliet" was written ___ Shakespeare.', ['from', 'by', 'with'], 1),
      mc('Hangisi edilgen?', ['They cleaned the room.', 'The room was cleaned.', 'The room is clean.'], 1),
      order('was / my / stolen / phone', 'My phone was stolen', 'Telefonum çalındı.'),
      fill('These cars ___ (not / make) in Germany. (geniş zaman)', ["aren't made", 'are not made']),
    ],
  },
  {
    id: 'passive-tenses',
    lvl: 'B1',
    title: 'Edilgen yapı: bütün zamanlar',
    en: 'is being done / has been done / will be done',
    sum: 'Edilgen yapıyı diğer zamanlarla ve kiplerle kurmak.',
    notes: [
      {
        h: 'Tablo',
        b: 'Present continuous: is being repaired (tamir ediliyor)\nPresent perfect: has been repaired (tamir edildi)\nPast perfect: had been repaired\nFuture: will be repaired (tamir edilecek)\nModal: can / must / should be repaired\ngoing to: is going to be repaired',
        ex: [
          ['The road is being repaired, so use the other one.', 'Yol tamir ediliyor, diğerini kullan.'],
          ['Your order has been sent.', 'Siparişiniz gönderildi.'],
          ['The results will be announced tomorrow.', 'Sonuçlar yarın açıklanacak.'],
          ['This form must be signed.', 'Bu form imzalanmalı.'],
        ],
      },
    ],
    qs: [
      mc('A new hospital ___ in our town at the moment.', ['is building', 'is being built', 'has built'], 1),
      mc('All the tickets ___ already.', ['have been sold', 'have sold', 'are been sold'], 0),
      fill('The winners ___ (announce) next week. (will)', 'will be announced'),
      fill('Mobile phones must ___ switched off.', 'be'),
      mc('When I got there, the problem ___.', ['had been solved', 'has been solved', 'was solving'], 0),
      mc('Hangisi doğru?', ['The house is going to be sold.', 'The house is going to sold.', 'The house going to be sold.'], 0),
      order('been / has / the meeting / cancelled', 'The meeting has been cancelled', 'Toplantı iptal edildi.'),
      mc('"Bu kapı kilitli tutulmalı." →', ['This door should keep locked.', 'This door should be kept locked.', 'This door should be keep locked.'], 1),
    ],
  },
  {
    id: 'reported-statements',
    lvl: 'B1',
    title: 'Dolaylı anlatım',
    en: 'Reported speech: he said (that)…',
    sum: 'Birinin söylediğini başkasına aktarmak.',
    notes: [
      {
        h: 'Zaman kaydırma',
        b: 'Aktarma fiili geçmişteyse (said, told) zamanlar genelde bir adım geriye kayar:\n"I\'m tired." → She said (that) she was tired.\n"I lost my key." → He said he had lost his key.\n"I will call you." → He said he would call me.\n"I can swim." → She said she could swim.\nSöylenen şey hâlâ doğruysa kaydırmak şart değil: He said he likes jazz.',
      },
      {
        h: 'say ve tell',
        b: 'say something (to someone): She said she was busy.\ntell SOMEONE something: She told me she was busy. (told kendinden sonra kişi ister)',
      },
      {
        h: 'Değişen kelimeler',
        b: 'now → then, today → that day, tomorrow → the next day, yesterday → the day before, here → there, this → that.',
      },
    ],
    qs: [
      mc('"I am hungry," she said. → She said she ___ hungry.', ['is', 'was', 'had'], 1),
      mc('He ___ me that he was leaving.', ['said', 'told', 'spoke'], 1),
      fill('"I will help you." → He said he ___ help me.', 'would'),
      fill('"We saw a film." → They said they ___ seen a film.', 'had'),
      mc('"I can\'t come tomorrow." → She said she couldn\'t come ___.', ['tomorrow', 'the next day', 'yesterday'], 1),
      mc('Hangisi doğru?', ['She said me she was ill.', 'She told she was ill.', 'She told me she was ill.'], 2),
      order('he / said / was / he / busy', 'He said he was busy', 'Meşgul olduğunu söyledi.'),
      fill('"I live in Bursa." → Ali said that he ___ in Bursa.', ['lived', 'lives']),
    ],
  },
  {
    id: 'reported-questions',
    lvl: 'B1',
    title: 'Dolaylı sorular ve emirler',
    en: 'She asked if… / He told me to…',
    sum: 'Soruları, rica ve emirleri aktarmak; kibar soru kalıpları.',
    notes: [
      {
        h: 'Soru aktarmak',
        b: 'Aktarılan soruda cümle düz sıraya döner, do/does/did kalkar:\n"Where do you live?" → She asked me where I lived.\nEvet-hayır sorusunda if / whether: "Are you OK?" → He asked if I was OK.',
      },
      {
        h: 'Emir ve rica',
        b: 'tell / ask + kişi + to + fiil: "Sit down." → The teacher told us to sit down.\nOlumsuz: "Don\'t be late." → She told me not to be late.',
      },
      {
        h: 'Kibar (dolaylı) sorular',
        b: 'Could you tell me where the station is? (where is the station değil)\nDo you know what time it starts?',
      },
    ],
    qs: [
      mc('"Where is the bank?" → He asked me where the bank ___.', ['is it', 'was', 'did be'], 1),
      mc('"Do you speak English?" → She asked ___ I spoke English.', ['that', 'if', 'do'], 1),
      fill('"Don\'t touch it!" → She told me ___ touch it.', 'not to'),
      mc('Could you tell me what time ___?', ['does the shop open', 'the shop opens', 'opens the shop'], 1),
      mc('"Please help me." → He asked me ___ him.', ['help', 'to help', 'helping'], 1),
      fill('"What did you buy?" → Mum asked me what I ___ bought.', 'had'),
      order('asked / she / why / was / I / late', 'She asked why I was late', 'Neden geç kaldığımı sordu.'),
      mc('Do you know ___?', ['where does she live', 'where she lives', 'where lives she'], 1),
    ],
  },
  {
    id: 'relative-clauses',
    lvl: 'B1',
    title: 'Sıfat cümlecikleri',
    en: 'who / which / that / whose / where',
    sum: 'İsmi bir cümlecikle tanımlamak: "kitabı yazan adam".',
    notes: [
      {
        h: 'Hangi kelime?',
        b: 'who → insanlar: the man who called you\nwhich → şeyler ve hayvanlar: the car which I bought\nthat → ikisi için de (gündelik dilde çok yaygın)\nwhose → sahiplik: the girl whose bag was stolen\nwhere → yer: the town where I grew up',
        ex: [
          ['The woman who lives next door is a nurse.', 'Yan dairede oturan kadın hemşire.'],
          ['This is the book that changed my life.', 'Hayatımı değiştiren kitap bu.'],
        ],
      },
      {
        h: 'Zamiri atlamak',
        b: 'who/which/that cümleciğin nesnesiyse atılabilir:\nThe film (that) we watched was great. (that, cümleciğin nesnesi → atılabilir)\nAma özne ise atılamaz: The man who called you… (who atılmaz).',
      },
    ],
    tips: ['Türkçede "-en, -diği" eklerini isimden önce koyarız; İngilizcede cümlecik isimden SONRA gelir.', 'Cümlecikte zamiri tekrar etme: the book which I read it YANLIŞ.'],
    qs: [
      mc('The man ___ fixed my car was very friendly.', ['which', 'who', 'whose'], 1),
      mc('I lost the watch ___ my father gave me.', ['who', 'where', 'that'], 2),
      mc('That\'s the café ___ we first met.', ['which', 'where', 'who'], 1),
      fill('I have a friend ___ brother is a pilot.', 'whose'),
      mc('Hangisinde zamir atılabilir?', ['The girl who won the prize is here.', 'The cake that you made was delicious.', 'The dog which bit me ran away.'], 1),
      mc('Hangisi YANLIŞ?', ['The book which I read it was long.', 'The book I read was long.', 'The book that I read was long.'], 0),
      order('who / I / the woman / met / is / a doctor', 'The woman who I met is a doctor', 'Tanıştığım kadın doktor.'),
      fill('Do you know anyone ___ speaks Chinese?', ['who', 'that']),
    ],
  },
  {
    id: 'second-conditional',
    lvl: 'B1',
    title: 'Hayali koşul',
    en: 'If + past, would (Second Conditional)',
    sum: 'Şimdi ya da gelecekte gerçek dışı ya da pek olası olmayan durumlar.',
    notes: [
      {
        h: 'Kalıp',
        b: 'If + past simple, would + yalın fiil.\nIf I had more time, I would learn the guitar. (Daha çok zamanım olsa gitar öğrenirdim — ama yok.)\nGeçmiş zaman burada geçmişi değil, gerçek dışılığı gösterir.',
        ex: [
          ['If I won the lottery, I\'d travel the world.', 'Piyangoyu kazansam dünyayı gezerdim.'],
          ['What would you do if you lost your job?', 'İşini kaybetsen ne yapardın?'],
        ],
      },
      {
        h: 'If I were you',
        b: 'Tavsiye için: If I were you, I\'d apologise. (Yerinde olsam özür dilerdim.)\n"be" fiili bu kalıpta bütün öznelerle "were" olabilir: If she were here…',
      },
      {
        h: 'First mi second mı?',
        b: 'If I see him, I\'ll tell him. (Görmem mümkün.)\nIf I saw a ghost, I\'d scream. (Pek olası değil.)',
      },
    ],
    qs: [
      mc('If I ___ rich, I would buy a house by the sea.', ['am', 'were', 'will be'], 1),
      mc('If you studied harder, you ___ better marks.', ['will get', 'would get', 'get'], 1),
      fill('If I ___ you, I would take the job.', 'were'),
      mc('What ___ you do if you saw a bear?', ['will', 'would', 'did'], 1),
      fill("If she ___ (have) a car, she wouldn't take the bus.", 'had'),
      mc('Hangisi "pek olası değil" anlamında?', ["If it rains, we'll stay in.", 'If it snowed in July, I would be shocked.', 'If you heat water, it boils.'], 1),
      order("if / I / knew / I'd / tell you", "If I knew I'd tell you", 'Bilsem sana söylerdim.'),
      mc('"Kanatlarım olsa uçardım." →', ['If I have wings, I will fly.', 'If I had wings, I would fly.', 'If I would have wings, I flew.'], 1),
    ],
  },
  {
    id: 'wish-present',
    lvl: 'B1',
    title: 'Keşke (şimdi)',
    en: 'I wish I had… / I wish you would…',
    sum: 'Şu anki durumla ilgili pişmanlık ve dilek.',
    notes: [
      {
        h: 'wish + past simple',
        b: 'Şimdiki durumun farklı olmasını istediğimizde: I wish I had a bigger flat. (Keşke daha büyük bir dairem olsa.)\nbe için: I wish I were taller. (konuşmada was da olur)\nI wish I could speak Japanese. (Keşke Japonca konuşabilsem.)',
      },
      {
        h: 'wish + would',
        b: 'Başkasının davranışından şikâyet: I wish you would stop talking. (Keşke konuşmayı bıraksan.)\nKendimiz için would kullanılmaz: I wish I would… YANLIŞ.',
      },
      {
        h: 'If only',
        b: 'If only = keşke (daha duygusal): If only I knew the answer!',
      },
    ],
    qs: [
      mc('I wish I ___ more free time.', ['have', 'had', 'will have'], 1),
      mc('I wish it ___ so cold today.', ["isn't", "wasn't", "won't be"], 1),
      fill('I wish I ___ swim. (yetenek)', 'could'),
      mc('I wish my neighbours ___ so much noise.', ["wouldn't make", "don't make", "won't make"], 0),
      fill('If ___ I lived closer to my family! (keşke)', 'only'),
      mc('"Keşke burada olsan." →', ['I wish you are here.', 'I wish you were here.', 'I wish you will be here.'], 1),
      order('I / I / wish / knew / her name', 'I wish I knew her name', 'Keşke adını bilsem.'),
      mc('Hangisi YANLIŞ?', ['I wish I would be rich.', 'I wish I were rich.', 'If only I were rich.'], 0),
    ],
  },
  {
    id: 'question-tags',
    lvl: 'B1',
    title: 'Değil mi? soruları',
    en: "Question tags: …, isn't it? / …, don't you?",
    sum: 'Cümlenin sonuna eklenen kısa onay soruları.',
    notes: [
      {
        h: 'Kural',
        b: 'Olumlu cümle → olumsuz etiket; olumsuz cümle → olumlu etiket.\nCümledeki yardımcı fiil tekrar edilir; yoksa do / does / did:\nIt\'s cold, isn\'t it?\nYou don\'t eat meat, do you?\nShe lives here, doesn\'t she?\nThey went home, didn\'t they?',
      },
      {
        h: 'Özel durumlar',
        b: 'I am → aren\'t I? (I\'m late, aren\'t I?)\nLet\'s → shall we? (Let\'s go, shall we?)\nEmir → will you? (Close the door, will you?)\nnever, nobody gibi olumsuz anlamlı kelimeler → olumlu etiket: You never listen, do you?',
      },
    ],
    qs: [
      mc('You\'re a teacher, ___?', ["aren't you", "don't you", "isn't it"], 0),
      mc('She can drive, ___?', ["doesn't she", "can't she", "isn't she"], 1),
      fill("They didn't call, ___ they?", 'did'),
      fill('He works at the bank, ___ he?', "doesn't"),
      mc("I'm right, ___?", ["amn't I", "aren't I", 'am I'], 1),
      mc("Let's have a break, ___?", ['shall we', "don't we", 'will you'], 0),
      fill("You've never been to Paris, ___ you?", 'have'),
      mc('It was a great match, ___?', ["wasn't it", "didn't it", "isn't it"], 0),
    ],
  },
  {
    id: 'verb-object-infinitive',
    lvl: 'B1',
    title: 'Birine bir şey yaptırmak',
    en: 'want someone to do · make / let',
    sum: 'Fiil + kişi + to + fiil; make ve let ile kalıplar.',
    notes: [
      {
        h: 'fiil + kişi + to',
        b: 'want, would like, ask, tell, advise, expect, allow, remind, persuade, encourage, teach + kişi + to + fiil:\nI want you to listen. (Dinlemeni istiyorum.)\nShe reminded me to buy milk.',
        ex: [['My parents didn\'t allow me to go out.', 'Ailem dışarı çıkmama izin vermedi.']],
      },
      {
        h: 'make ve let (to YOK)',
        b: 'make + kişi + yalın fiil → zorlamak: The film made me cry.\nlet + kişi + yalın fiil → izin vermek: Let me help you.\nEdilgende make "to" alır: I was made to wait.',
      },
    ],
    tips: ['Türkçedeki "gelmeni istiyorum" yapısı İngilizcede "I want that you come" değil, "I want you to come" olur.'],
    qs: [
      mc('I want ___ me the truth.', ['that you tell', 'you to tell', 'you tell'], 1),
      mc('My boss let me ___ early.', ['to leave', 'leave', 'leaving'], 1),
      mc('That joke made everyone ___.', ['laugh', 'to laugh', 'laughing'], 0),
      fill('The doctor advised me ___ rest.', 'to'),
      fill("Don't let him ___ (drive). He's tired.", 'drive'),
      mc('"Annem bana odamı toplattı." → My mum ___ me tidy my room.', ['let', 'made', 'wanted'], 1),
      order('me / remind / to / call / her', 'Remind me to call her', 'Onu aramamı hatırlat.'),
      mc('Hangisi doğru?', ['She asked me help her.', 'She asked me to help her.', 'She asked to me help her.'], 1),
    ],
  },
];
