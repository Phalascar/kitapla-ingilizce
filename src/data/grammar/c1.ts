import type { GrammarLesson } from '@/lib/grammar';
import { fill, mc, order } from '@/lib/quiz';

export const C1: GrammarLesson[] = [
  {
    id: 'inversion',
    lvl: 'C1',
    title: 'Devrik yapı',
    en: 'Never have I… / Not only… / Hardly had…',
    sum: 'Olumsuz anlamlı zarfları başa alıp vurgu yapmak.',
    notes: [
      {
        h: 'Kural',
        b: 'Olumsuz ya da kısıtlayıcı bir ifade cümlenin başına gelirse, soru cümlesindeki gibi yardımcı fiil özneden önce gelir.\nNever have I seen such a mess. (Hayatımda böyle bir dağınıklık görmedim.)\nRarely does she complain.\nNot only did he lie, but he also stole money.',
      },
      {
        h: 'Zaman ifadeleri',
        b: 'Hardly / Scarcely had I arrived when the phone rang. (Daha yeni varmıştım ki telefon çaldı.)\nNo sooner had we sat down than the lights went out.\nNot until I read the letter did I understand.\nOnly then / Only after / Only when … → ana cümlede devrik: Only when she left did I realise how much I loved her.',
      },
      {
        h: 'Koşul devrikleri (resmî)',
        b: 'Had I known = If I had known · Should you need help = If you need help · Were I you = If I were you.',
        ex: [['Should you have any questions, please contact us.', 'Herhangi bir sorunuz olursa lütfen bizimle iletişime geçin.']],
      },
    ],
    qs: [
      mc('Never ___ such a beautiful sunset.', ['I have seen', 'have I seen', 'I saw'], 1),
      mc('Not only ___ late, but she also forgot the tickets.', ['she was', 'was she', 'did she was'], 1),
      fill('No sooner ___ I closed my eyes than the baby started crying.', 'had'),
      mc('Hardly had we left ___ it started to rain.', ['than', 'when', 'that'], 1),
      fill('___ I known about the problem, I would have helped. (If I had known)', 'Had'),
      mc('Only after the meeting ___ the truth.', ['I learned', 'did I learn', 'had I learn'], 1),
      fill('___ you require further information, please call us. (If you should)', 'Should'),
      order('rarely / she / does / complain', 'Rarely does she complain', 'Nadiren şikâyet eder.'),
    ],
  },
  {
    id: 'cleft-sentences',
    lvl: 'C1',
    title: 'Vurgulu cümleler',
    en: 'It was … that… / What I need is…',
    sum: 'Cümlenin bir parçasını öne çıkarmak.',
    notes: [
      {
        h: 'It-cleft',
        b: 'It + be + vurgulanan kısım + that/who…\nNormal: Ali broke the window.\nVurgulu: It was Ali who broke the window. (Camı kıran Ali\'ydi.)\nIt was in 2019 that we first met.',
      },
      {
        h: 'What-cleft',
        b: 'What + cümle + be + vurgulanan kısım:\nWhat I need is a long holiday. (İhtiyacım olan şey uzun bir tatil.)\nWhat surprised me was his calm.\nAll I want is some peace. (Tek istediğim biraz huzur.)\nThe reason (why) … is that…; The thing that … is…',
      },
    ],
    qs: [
      mc('It was my sister ___ told me the news.', ['which', 'who', 'what'], 1),
      mc('___ I really want is a cup of tea.', ['That', 'What', 'Which'], 1),
      fill('It ___ in Paris that they got married.', 'was'),
      mc('All I need ___ a good night\'s sleep.', ['are', 'is', 'be'], 1),
      fill('___ annoys me is his attitude. (Beni rahatsız eden şey)', 'What'),
      mc('"Seni aradım çünkü yardımına ihtiyacım var." (vurgu: neden) →', ['The reason I called you is that I need your help.', 'The reason I called you is because of I need help.', 'It is reason I called you that I need help.'], 0),
      order('it / was / the noise / that / woke / me up', 'It was the noise that woke me up', 'Beni uyandıran gürültüydü.'),
      mc('Hangisi "Hata yapan bendim" anlamında?', ['It was me who made the mistake.', 'What made the mistake was me.', 'I was it who made the mistake.'], 0),
    ],
  },
  {
    id: 'participle-clauses',
    lvl: 'C1',
    title: 'Ortaç cümlecikleri',
    en: 'Having finished… / Built in 1900… / Feeling tired…',
    sum: 'Cümleleri kısaltarak daha akıcı ve resmî yazmak.',
    notes: [
      {
        h: '-ing ile (etken)',
        b: 'Aynı anda ya da sebep: Feeling tired, she went to bed early. (Yorgun hissettiği için…)\nWalking down the street, I saw an old friend.',
      },
      {
        h: 'Having + 3. hal (önce olan)',
        b: 'Having finished his homework, he went out. (Ödevini bitirdikten sonra çıktı.)',
      },
      {
        h: '3. hal ile (edilgen)',
        b: 'Built in 1900, the bridge is still in use. (1900\'de yapılan köprü hâlâ kullanılıyor.)\nIsimden sonra kısaltılmış sıfat cümleciği: The man sitting next to me… (who was sitting) / The car stolen last week… (which was stolen)',
      },
      {
        h: 'Dikkat: sarkan ortaç',
        b: 'Ortacın öznesi ana cümlenin öznesiyle aynı olmalı:\nWalking home, the rain started. YANLIŞ (yağmur yürümüyor)\nWalking home, I got caught in the rain. DOĞRU',
      },
    ],
    qs: [
      mc('___ the letter, she started to cry.', ['Read', 'Having read', 'Being read'], 1),
      mc('___ in 1453, the city became the Ottoman capital.', ['Conquering', 'Conquered', 'Having conquered'], 1),
      mc('The woman ___ to the manager is my aunt.', ['talking', 'talked', 'is talking'], 0),
      fill('___ (not / know) what to do, I called my father.', ['Not knowing']),
      mc('Hangisi YANLIŞ (sarkan ortaç)?', ['Opening the door, I saw a cat.', 'Opening the door, a cat ran in.', 'When I opened the door, a cat ran in.'], 1),
      fill('Most of the goods ___ (sell) in this shop are imported.', 'sold'),
      order('having / we / lunch / eaten / left', 'Having eaten lunch we left', 'Öğle yemeğini yedikten sonra ayrıldık.'),
      mc('"Ses sinyallerini dinlerken bilim insanları bir örüntü fark etti." →', ['Listening to the signals, the scientists noticed a pattern.', 'Listened to the signals, the scientists noticed a pattern.', 'Having listen the signals, scientists noticed a pattern.'], 0),
    ],
  },
  {
    id: 'subjunctive-formal',
    lvl: 'C1',
    title: 'Resmî istek kalıpları',
    en: 'It is essential that he be… / I\'d rather you… / It\'s time…',
    sum: 'Resmî öneri ve gereklilik yapıları; gerçek dışı geçmiş zaman.',
    notes: [
      {
        h: 'Subjunctive',
        b: 'suggest, recommend, insist, demand, require + that + özne + YALIN fiil (bütün öznelerde -s yok):\nThe doctor recommended that she rest.\nIt is essential / vital / important that every student attend.\nİngiliz İngilizcesinde "should" da olur: …that she should rest.',
      },
      {
        h: 'would rather / it\'s time',
        b: 'I\'d rather + yalın fiil (kendim için): I\'d rather stay home.\nI\'d rather + kişi + past simple (başkası için): I\'d rather you didn\'t smoke here.\nIt\'s (high) time + past simple: It\'s time we left. (Gitme vaktimiz geldi.)\nas if / as though + past: He talks as if he knew everything.',
      },
    ],
    qs: [
      mc('The teacher insisted that he ___ the essay again.', ['writes', 'write', 'wrote'], 1),
      mc("I'd rather you ___ anyone about this.", ["don't tell", "didn't tell", "not tell"], 1),
      mc("It's high time you ___ a job.", ['get', 'got', 'will get'], 1),
      fill('It is vital that everyone ___ (be) on time.', 'be'),
      fill("He spends money as if he ___ a millionaire.", ['were', 'was']),
      mc("I'd rather ___ at home tonight.", ['stay', 'to stay', 'stayed'], 0),
      order('it / we / is / time / went', 'It is time we went', 'Gitme vaktimiz geldi.'),
      mc('Hangisi resmî ve doğru?', ['We recommend that he takes a break.', 'We recommend that he take a break.', 'We recommend him take a break.'], 1),
    ],
  },
  {
    id: 'hedging',
    lvl: 'C1',
    title: 'Akademik dil: temkinli anlatım',
    en: 'tend to / appear to / it could be argued that…',
    sum: 'TOEFL ve akademik yazıda kesin konuşmadan fikir sunmak.',
    notes: [
      {
        h: 'Neden?',
        b: 'Akademik yazıda iddiaları kesin değil, kanıta uygun güçte söyleriz. "X causes Y" yerine "X may contribute to Y".',
      },
      {
        h: 'Araçlar',
        b: 'Fiiller: seem to, appear to, tend to, suggest, indicate\nModaller: may, might, could\nZarflar: possibly, probably, arguably, generally, largely, to some extent\nKalıplar: It could be argued that… / There is evidence that… / This suggests that… / It is likely that…',
        ex: [
          ['Students who sleep more tend to perform better.', 'Daha çok uyuyan öğrenciler daha iyi performans gösterme eğiliminde.'],
          ['These results suggest that the drug may be effective.', 'Bu sonuçlar ilacın etkili olabileceğini gösteriyor.'],
        ],
      },
      {
        h: 'Vurgulayıcılar (dengelemek için)',
        b: 'clearly, undoubtedly, it is evident that… — güçlü kanıt varsa kullanılır.',
      },
    ],
    qs: [
      mc('Hangisi en temkinli (akademik)?', ['Social media causes depression.', 'Social media may contribute to depression.', 'Social media always makes people sad.'], 1),
      fill('Older people ___ to sleep less. (eğiliminde)', 'tend'),
      mc('The data ___ that prices will rise.', ['proves totally', 'suggests', 'says for sure'], 1),
      fill('It ___ be argued that cities are safer than villages. (could)', 'could'),
      mc('She ___ to be unaware of the problem.', ['appears', 'appear', 'is appearing'], 0),
      mc('Hangisi kanıt güçlüyken uygundur?', ['It is evident that…', 'It might be that…', 'Possibly…'], 0),
      order('likely / it / is / that / prices / will rise', 'It is likely that prices will rise', 'Fiyatların artması muhtemel.'),
      fill('This is, ___ , the most important discovery of the century. (tartışmaya açık ama)', 'arguably'),
    ],
  },
  {
    id: 'discourse-markers',
    lvl: 'C1',
    title: 'Metni bağlamak',
    en: 'Furthermore / Consequently / On the other hand…',
    sum: 'Paragraflar ve fikirler arasında mantıklı geçişler kurmak.',
    notes: [
      {
        h: 'Görevlerine göre',
        b: 'Ekleme: furthermore, moreover, in addition, what is more\nSonuç: therefore, consequently, as a result, thus\nZıtlık: however, nevertheless, on the other hand, in contrast\nÖrnek: for instance, for example, such as, namely\nAçıklama: in other words, that is to say\nÖzet: in conclusion, to sum up, overall',
        ex: [
          ['The plan is cheap. Moreover, it is easy to implement.', 'Plan ucuz. Üstelik uygulaması kolay.'],
          ['Sales fell. Consequently, several shops closed.', 'Satışlar düştü. Bunun sonucunda birkaç dükkân kapandı.'],
        ],
      },
      {
        h: 'Noktalama',
        b: 'Bu bağlaçlar genelde yeni cümlenin başında, virgülle kullanılır. İki cümleyi sadece virgülle bağlamak için kullanılmaz; noktalı virgül ya da nokta gerekir: It was late; however, we continued.',
      },
    ],
    qs: [
      mc('The flat is small. ___, it is in a great location.', ['Moreover', 'However', 'Therefore'], 1),
      mc('He didn\'t study. ___, he failed the test.', ['Consequently', 'Furthermore', 'Nevertheless'], 0),
      mc('Many fruits, ___ oranges and kiwis, are rich in vitamin C.', ['for instance', 'such as', 'namely that'], 1),
      fill('The course is expensive. ___ addition, it takes two years.', 'In'),
      mc('___, the evidence shows that exercise improves mood. (sonuç paragrafı)', ['In conclusion', 'For example', 'On the other hand'], 0),
      mc('City life is exciting. ___, it can be very stressful.', ['As a result', 'On the other hand', 'In other words'], 1),
      fill('He is a polyglot; in other ___, he speaks many languages.', 'words'),
      mc('Hangisi noktalama olarak doğru?', ['It was raining, however we went out.', 'It was raining; however, we went out.', 'It was raining however, we went out.'], 1),
    ],
  },
  {
    id: 'nominalisation',
    lvl: 'C1',
    title: 'İsimleştirme',
    en: 'Nominalisation: decide → decision',
    sum: 'Fiil ve sıfatları isme çevirerek yoğun, akademik cümleler kurmak.',
    notes: [
      {
        h: 'Fikir',
        b: 'Akademik İngilizce fiil yerine isimle konuşmayı sever:\nGündelik: Prices rose quickly, so people were worried.\nAkademik: The rapid rise in prices caused widespread concern.\nTürkçedeki "-me, -ma, -ış" isimleştirmelerine benzer.',
      },
      {
        h: 'Sık ekler',
        b: '-tion/-sion: decide → decision, reduce → reduction\n-ment: develop → development\n-ance/-ence: perform → performance, differ → difference\n-ity: able → ability, popular → popularity\n-ness: aware → awareness\n-al: arrive → arrival, refuse → refusal',
      },
    ],
    qs: [
      fill('The government decided to cut taxes. → The government\'s ___ to cut taxes…', 'decision'),
      fill('Unemployment increased. → The ___ in unemployment… (increase)', 'increase'),
      mc('isim hali: "fail"', ['failing', 'failure', 'failment'], 1),
      mc('isim hali: "aware"', ['awareness', 'awarity', 'awarement'], 0),
      fill('The plane arrived late. → The late ___ of the plane…', 'arrival'),
      mc('Hangisi daha akademik?', ['Because people used more cars, the air got dirtier.', 'Increased car use led to a decline in air quality.', 'People drove a lot and the air was bad.'], 1),
      fill('They developed the city quickly. → The rapid ___ of the city…', 'development'),
      mc('isim hali: "able"', ['ableness', 'ability', 'ablement'], 1),
    ],
  },
  {
    id: 'advanced-future-past',
    lvl: 'C1',
    title: 'Geçmişte gelecek',
    en: 'was going to / was about to / was to',
    sum: 'Geçmişte planlanan, az kalan ya da sonradan gerçekleşen olaylar.',
    notes: [
      {
        h: 'Kalıplar',
        b: 'was going to → planlamıştım (ama genelde olmadı): I was going to call you, but I forgot.\nwas about to → tam yapmak üzereydim: I was about to leave when she arrived.\nwas on the point of -ing → tam -mek üzereydi (resmî).\nwas to + fiil → kaderin ilerisi (hikâye dili): He was to become the greatest writer of his time. (Zamanının en büyük yazarı olacaktı.)\nwould → geçmişten bakınca gelecek: I knew she would win.',
      },
    ],
    qs: [
      mc('I ___ email you, but my laptop broke.', ['was going to', 'am going to', 'will'], 0),
      mc('We were just ___ go out when it started to rain.', ['going', 'about to', 'on the point'], 1),
      mc('In 1920, nobody knew that she ___ become president.', ['will', 'would', 'is going to'], 1),
      fill('He was ___ the point of giving up when he found the answer.', 'on'),
      fill('That small company ___ to become a global giant. (was to)', 'was'),
      mc('"Seni tam arayacaktım!" →', ['I was about to call you!', 'I will call you!', 'I am about calling you!'], 0),
      order('going / I / was / to / tell / you', 'I was going to tell you', 'Sana söyleyecektim.'),
      mc('She thought the exam ___ easy, but it wasn\'t.', ['will be', 'would be', 'is'], 1),
    ],
  },
];
