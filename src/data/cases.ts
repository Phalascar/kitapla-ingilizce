// Dedektif Kıpır vakaları: kısa İngilizce gizemler (A2–B1).
// Hikâyeler, ipuçları ve çeviriler bu uygulama için yazıldı.
// Her ipucu bir şüpheliyi eler; son ipucu suçluyu gösterir.
import type { Level } from '@/lib/data';

/** [İngilizce, Türkçe] */
export type Line = [string, string];

export type Suspect = { id: string; emoji: string; name: string; about: Line };

export type DetectiveCase = {
  id: string;
  lvl: Level;
  emoji: string;
  title: string;
  titleTr: string;
  story: Line[];
  suspects: Suspect[];
  clues: Line[];
  answer: string;
  why: Line;
};

export const CASES: DetectiveCase[] = [
  {
    id: 'cake',
    lvl: 'A2',
    emoji: '🎂',
    title: 'The Missing Cake',
    titleTr: 'Kayıp Pasta',
    story: [
      ['Grandma made a chocolate cake for the party.', 'Büyükanne parti için çikolatalı bir pasta yaptı.'],
      ['She put it on the kitchen table at three o’clock.', 'Saat üçte onu mutfak masasının üstüne koydu.'],
      ['At four o’clock, the cake was gone!', 'Saat dörtte pasta yoktu!'],
    ],
    suspects: [
      { id: 'tom', emoji: '👦', name: 'Tom', about: ['Tom was in the garden. He was playing football.', 'Tom bahçedeydi. Futbol oynuyordu.'] },
      { id: 'lily', emoji: '👧', name: 'Lily', about: ['Lily was in her room. She was reading a book.', 'Lily odasındaydı. Kitap okuyordu.'] },
      { id: 'max', emoji: '🐶', name: 'Max', about: ['Max is the family dog. He was sleeping on the sofa.', 'Max ailenin köpeği. Kanepede uyuyordu.'] },
    ],
    clues: [
      ['The garden door was locked. Only Lily and Max were in the house.', 'Bahçe kapısı kilitliydi. Evde yalnızca Lily ve Max vardı.'],
      ['Lily doesn’t like chocolate. She never eats it.', 'Lily çikolatayı sevmez. Hiç yemez.'],
      ['There is chocolate on Max’s nose!', 'Max’in burnunda çikolata var!'],
    ],
    answer: 'max',
    why: ['Tom was outside and Lily hates chocolate. Max has chocolate on his nose. Bad dog!', 'Tom dışarıdaydı, Lily çikolatadan hoşlanmıyor. Max’in burnu çikolatalı. Yaramaz köpek!'],
  },
  {
    id: 'window',
    lvl: 'A2',
    emoji: '🪟',
    title: 'The Broken Window',
    titleTr: 'Kırık Pencere',
    story: [
      ['Someone broke Mr. Brown’s window with a ball.', 'Biri Bay Brown’ın penceresini topla kırdı.'],
      ['It happened at five o’clock.', 'Saat beşte oldu.'],
      ['Three children were playing in the street.', 'Sokakta üç çocuk oynuyordu.'],
    ],
    suspects: [
      { id: 'ali', emoji: '🏀', name: 'Ali', about: ['Ali plays basketball every day.', 'Ali her gün basketbol oynar.'] },
      { id: 'emma', emoji: '🎾', name: 'Emma', about: ['Emma plays tennis with her sister.', 'Emma kız kardeşiyle tenis oynar.'] },
      { id: 'sam', emoji: '⚾', name: 'Sam', about: ['Sam plays baseball with his dad.', 'Sam babasıyla beyzbol oynar.'] },
    ],
    clues: [
      ['The ball in Mr. Brown’s living room is small.', 'Bay Brown’ın oturma odasındaki top küçük.'],
      ['The ball is not white. It is yellow.', 'Top beyaz değil. Sarı.'],
      ['There is a tennis racket next to the window.', 'Pencerenin yanında bir tenis raketi var.'],
    ],
    answer: 'emma',
    why: ['A basketball is big, and a baseball is white. The small yellow ball is a tennis ball.', 'Basketbol topu büyüktür, beyzbol topu beyazdır. Küçük sarı top bir tenis topudur.'],
  },
  {
    id: 'phone',
    lvl: 'A2',
    emoji: '📱',
    title: 'Who Took the Phone?',
    titleTr: 'Telefonu Kim Aldı?',
    story: [
      ['Mia left her phone on a bench in the park.', 'Mia telefonunu parkta bir bankın üstünde unuttu.'],
      ['When she came back, it wasn’t there.', 'Geri döndüğünde orada değildi.'],
      ['An old man saw the thief.', 'Yaşlı bir adam hırsızı gördü.'],
    ],
    suspects: [
      { id: 'ben', emoji: '🧔', name: 'Ben', about: ['Ben is tall. He is wearing a red hat and glasses.', 'Ben uzun boylu. Kırmızı bir şapka ve gözlük takıyor.'] },
      { id: 'kate', emoji: '👩', name: 'Kate', about: ['Kate is short. She is wearing a red hat and a blue coat.', 'Kate kısa boylu. Kırmızı bir şapka ve mavi bir mont giyiyor.'] },
      { id: 'leo', emoji: '👨', name: 'Leo', about: ['Leo is tall. He is wearing a green hat.', 'Leo uzun boylu. Yeşil bir şapka takıyor.'] },
    ],
    clues: [
      ['“The thief had a red hat,” the old man said.', '“Hırsızın kırmızı bir şapkası vardı,” dedi yaşlı adam.'],
      ['“And the thief was very tall,” he said.', '“Bir de hırsız çok uzun boyluydu,” dedi.'],
      ['Ben has a pink phone in his pocket, but his own phone is black.', 'Ben’in cebinde pembe bir telefon var ama kendi telefonu siyah.'],
    ],
    answer: 'ben',
    why: ['Leo’s hat is green, and Kate is short. Ben is tall, has a red hat and has Mia’s pink phone.', 'Leo’nun şapkası yeşil, Kate kısa boylu. Ben uzun, kırmızı şapkalı ve Mia’nın pembe telefonu onda.'],
  },
  {
    id: 'carrots',
    lvl: 'A2',
    emoji: '🥕',
    title: 'The Garden Thief',
    titleTr: 'Bahçe Hırsızı',
    story: [
      ['Every night, someone eats the carrots in Grandpa’s garden.', 'Her gece biri Dedemin bahçesindeki havuçları yiyor.'],
      ['Grandpa is very sad. He wants to know who it is.', 'Dedem çok üzgün. Kim olduğunu öğrenmek istiyor.'],
    ],
    suspects: [
      { id: 'horse', emoji: '🐴', name: 'The horse', about: ['The farm horse lives in a field near the garden.', 'Çiftliğin atı bahçenin yakınındaki bir tarlada yaşıyor.'] },
      { id: 'mouse', emoji: '🐭', name: 'The mouse', about: ['A little mouse lives in Grandpa’s house.', 'Dedemin evinde küçük bir fare yaşıyor.'] },
      { id: 'rabbit', emoji: '🐰', name: 'The rabbit', about: ['A white rabbit lives in the forest.', 'Ormanda beyaz bir tavşan yaşıyor.'] },
    ],
    clues: [
      ['The horse’s field has a very high fence. The horse can’t get out.', 'Atın tarlasının çok yüksek bir çiti var. At dışarı çıkamaz.'],
      ['The mouse is too small. It can’t eat ten big carrots in one night.', 'Fare çok küçük. Bir gecede on büyük havuç yiyemez.'],
      ['Grandpa’s night camera shows two long white ears!', 'Dedemin gece kamerası iki uzun beyaz kulak gösteriyor!'],
    ],
    answer: 'rabbit',
    why: ['The horse can’t leave its field and the mouse is too small. Long white ears belong to the rabbit.', 'At tarlasından çıkamaz, fare çok küçük. Uzun beyaz kulaklar tavşanın.'],
  },
  {
    id: 'homework',
    lvl: 'A2',
    emoji: '📝',
    title: 'The Missing Homework',
    titleTr: 'Kayıp Ödev',
    story: [
      ['Ece’s English homework is missing.', 'Ece’nin İngilizce ödevi kayıp.'],
      ['It was in her bag in the morning.', 'Sabah çantasındaydı.'],
      ['At lunchtime, she left the bag on her desk in the classroom.', 'Öğle arasında çantasını sınıfta sırasının üstünde bıraktı.'],
    ],
    suspects: [
      { id: 'can', emoji: '👦', name: 'Can', about: ['Can sits next to Ece. He didn’t do his homework.', 'Can, Ece’nin yanında oturuyor. Ödevini yapmadı.'] },
      { id: 'zoe', emoji: '👧', name: 'Zoe', about: ['Zoe is Ece’s best friend.', 'Zoe, Ece’nin en yakın arkadaşı.'] },
      { id: 'lee', emoji: '🧑‍🏫', name: 'Mr. Lee', about: ['Mr. Lee is the English teacher.', 'Bay Lee İngilizce öğretmeni.'] },
    ],
    clues: [
      ['Zoe went home for lunch. Her mother picked her up at twelve.', 'Zoe öğle yemeği için eve gitti. Annesi onu saat on ikide aldı.'],
      ['Can was in the canteen at lunchtime. Five friends sat with him.', 'Can öğle arasında kantindeydi. Beş arkadaşı onunla oturdu.'],
      ['At lunchtime, Mr. Lee took the homework from every desk in the classroom.', 'Öğle arasında Bay Lee sınıftaki her sıradan ödevleri topladı.'],
    ],
    answer: 'lee',
    why: ['It wasn’t a crime! Mr. Lee collected the homework, and Ece’s homework was in the pile.', 'Bu bir suç değildi! Bay Lee ödevleri topladı ve Ece’nin ödevi de yığının içindeydi.'],
  },
  {
    id: 'wall',
    lvl: 'B1',
    emoji: '⭐',
    title: 'The Painted Wall',
    titleTr: 'Boyanmış Duvar',
    story: [
      ['Last night, someone painted a big blue star on the school wall.', 'Dün gece biri okulun duvarına büyük mavi bir yıldız boyadı.'],
      ['The star is very high on the wall.', 'Yıldız duvarın çok yukarısında.'],
      ['The headteacher is very angry.', 'Okul müdürü çok kızgın.'],
    ],
    suspects: [
      { id: 'jack', emoji: '🧑‍🎨', name: 'Jack', about: ['Jack loves art. There is always paint on his hands.', 'Jack sanatı çok sever. Elleri hep boyalıdır.'] },
      { id: 'nora', emoji: '👧', name: 'Nora', about: ['Nora says she was at her grandmother’s house in another city.', 'Nora başka bir şehirde, büyükannesinin evinde olduğunu söylüyor.'] },
      { id: 'omar', emoji: '⛹️', name: 'Omar', about: ['Omar is on the basketball team. He is very tall.', 'Omar basketbol takımında. Çok uzun boylu.'] },
    ],
    clues: [
      ['Nora’s train ticket shows that she came back this morning.', 'Nora’nın tren bileti bu sabah döndüğünü gösteriyor.'],
      ['There isn’t a ladder at the school, and Jack is the shortest boy in his class.', 'Okulda merdiven yok ve Jack sınıfının en kısa çocuğu.'],
      ['There is blue paint on Omar’s basketball shoes.', 'Omar’ın basketbol ayakkabılarında mavi boya var.'],
    ],
    answer: 'omar',
    why: ['Nora was away and Jack can’t reach so high without a ladder. Tall Omar has blue paint on his shoes.', 'Nora şehir dışındaydı, Jack merdivensiz o kadar yükseğe yetişemez. Uzun boylu Omar’ın ayakkabısında mavi boya var.'],
  },
  {
    id: 'gate',
    lvl: 'B1',
    emoji: '🐕',
    title: 'The Open Gate',
    titleTr: 'Açık Kalan Kapı',
    story: [
      ['This morning, Mr. Green’s dog, Buddy, ran away.', 'Bu sabah Bay Green’in köpeği Buddy kaçtı.'],
      ['Someone left the garden gate open between seven and eight o’clock.', 'Biri bahçe kapısını yedi ile sekiz arasında açık bıraktı.'],
      ['Three people went through the garden at that time.', 'O saatlerde bahçeden üç kişi geçti.'],
    ],
    suspects: [
      { id: 'paul', emoji: '📮', name: 'Paul, the postman', about: ['Paul brings the letters at half past seven every morning.', 'Paul her sabah yedi buçukta mektupları getirir.'] },
      { id: 'mrs', emoji: '👩', name: 'Mrs. Green', about: ['Mrs. Green went out to buy bread and came back at a quarter to eight.', 'Bayan Green ekmek almaya çıktı ve sekize çeyrek kala döndü.'] },
      { id: 'tim', emoji: '🎒', name: 'Tim', about: ['Tim is their son. He left for school at eight o’clock. He was late.', 'Tim onların oğlu. Saat sekizde okula gitti. Geç kalmıştı.'] },
    ],
    clues: [
      ['At twenty to eight, a neighbour saw Buddy in the garden. The gate was closed.', 'Sekize yirmi kala bir komşu Buddy’yi bahçede gördü. Kapı kapalıydı.'],
      ['Mrs. Green came back through the side door, not the garden gate.', 'Bayan Green bahçe kapısından değil, yan kapıdan döndü.'],
      ['Tim ran to the bus in a hurry. His school bag was open, too!', 'Tim acele içinde otobüse koştu. Okul çantası bile açıktı!'],
    ],
    answer: 'tim',
    why: ['The gate was closed after the postman left, and Mrs. Green used the side door. Tim was in a hurry and forgot to close it.', 'Postacı gittikten sonra kapı kapalıydı, Bayan Green yan kapıyı kullandı. Tim acele etti ve kapıyı kapatmayı unuttu.'],
  },
  {
    id: 'diamond',
    lvl: 'B1',
    emoji: '💎',
    title: 'The Museum Diamond',
    titleTr: 'Müzedeki Elmas',
    story: [
      ['A small diamond disappeared from the city museum on Saturday.', 'Cumartesi günü şehir müzesinden küçük bir elmas kayboldu.'],
      ['The guard found the empty glass box at half past four in the afternoon.', 'Bekçi boş cam kutuyu öğleden sonra dört buçukta buldu.'],
      ['You can’t open the box with your hands. You need a special tool.', 'Kutuyu elle açamazsınız. Özel bir alet gerekir.'],
    ],
    suspects: [
      { id: 'hale', emoji: '👩‍🔬', name: 'Dr. Hale', about: ['Dr. Hale is a scientist. She came to study old rocks.', 'Dr. Hale bir bilim insanı. Eski taşları incelemeye geldi.'] },
      { id: 'fox', emoji: '📷', name: 'Mr. Fox', about: ['Mr. Fox is a tourist with a big camera.', 'Bay Fox büyük fotoğraf makinesi olan bir turist.'] },
      { id: 'ruby', emoji: '👩‍🎨', name: 'Ruby', about: ['Ruby is a young painter. She was drawing pictures in the museum.', 'Ruby genç bir ressam. Müzede resim çiziyordu.'] },
    ],
    clues: [
      ['A school group saw the diamond in its box at half past three.', 'Bir okul grubu elması saat üç buçukta kutusunda gördü.'],
      ['Mr. Fox left the museum at two o’clock. The guard remembers him.', 'Bay Fox müzeden saat ikide ayrıldı. Bekçi onu hatırlıyor.'],
      ['The museum camera shows that Ruby didn’t leave her chair from one to five.', 'Müze kamerası Ruby’nin birden beşe kadar sandalyesinden kalkmadığını gösteriyor.'],
      ['Dr. Hale left at twenty past four. There was a small glass-cutting tool in her bag.', 'Dr. Hale dördü yirmi geçe çıktı. Çantasında küçük bir cam kesme aleti vardı.'],
    ],
    answer: 'hale',
    why: ['The diamond was there at 3:30. Mr. Fox had left and Ruby never stood up. Dr. Hale had the tool and left just before the guard came.', 'Elmas 3.30’da yerindeydi. Bay Fox gitmişti, Ruby hiç kalkmadı. Alet Dr. Hale’deydi ve bekçi gelmeden hemen önce çıktı.'],
  },
  {
    id: 'tickets',
    lvl: 'B1',
    emoji: '🎫',
    title: 'The Concert Tickets',
    titleTr: 'Konser Biletleri',
    story: [
      ['Two concert tickets disappeared from Kerem’s desk at the office.', 'Ofiste Kerem’in masasından iki konser bileti kayboldu.'],
      ['The concert was on Friday night.', 'Konser cuma akşamıydı.'],
      ['Kerem put the tickets on his desk on Thursday at five and went home.', 'Kerem biletleri perşembe saat beşte masasına koydu ve eve gitti.'],
    ],
    suspects: [
      { id: 'selin', emoji: '👩‍💼', name: 'Selin', about: ['Selin works with Kerem. She loves the band.', 'Selin, Kerem’le birlikte çalışıyor. Grubu çok seviyor.'] },
      { id: 'kaya', emoji: '🧹', name: 'Mrs. Kaya', about: ['Mrs. Kaya usually cleans the office in the evenings.', 'Bayan Kaya ofisi genellikle akşamları temizler.'] },
      { id: 'arda', emoji: '👨‍💼', name: 'Arda', about: ['Arda is the new worker. He works late every night.', 'Arda yeni çalışan. Her gece geç saate kadar çalışıyor.'] },
    ],
    clues: [
      ['Selin was on a plane to London on Thursday evening. She came back on Saturday.', 'Selin perşembe akşamı Londra uçağındaydı. Cumartesi döndü.'],
      ['Mrs. Kaya was on holiday this week. Nobody cleaned the office.', 'Bayan Kaya bu hafta tatildeydi. Ofisi kimse temizlemedi.'],
      ['On Saturday, Arda’s sister wrote online: “Great concert! Thanks for the tickets, Arda!”', 'Cumartesi Arda’nın kız kardeşi internete yazdı: “Harika konserdi! Biletler için teşekkürler, Arda!”'],
    ],
    answer: 'arda',
    why: ['Selin was in London and Mrs. Kaya was on holiday. Only Arda was in the office, and his sister went to the concert.', 'Selin Londra’daydı, Bayan Kaya tatildeydi. Ofiste yalnızca Arda vardı ve kız kardeşi konsere gitti.'],
  },
  {
    id: 'recipe',
    lvl: 'B1',
    emoji: '🍲',
    title: 'The Secret Recipe',
    titleTr: 'Gizli Tarif',
    story: [
      ['Chef Marco’s secret soup recipe was stolen from his restaurant.', 'Şef Marco’nun gizli çorba tarifi restoranından çalındı.'],
      ['Now the restaurant across the street is selling the same soup!', 'Şimdi karşıdaki restoran aynı çorbayı satıyor!'],
    ],
    suspects: [
      { id: 'bella', emoji: '👩‍🍳', name: 'Bella', about: ['Bella is Marco’s assistant cook.', 'Bella, Marco’nun yardımcı aşçısı.'] },
      { id: 'victor', emoji: '🧔', name: 'Victor', about: ['Victor owns the restaurant across the street.', 'Victor karşıdaki restoranın sahibi.'] },
      { id: 'leo', emoji: '🤵', name: 'Leo', about: ['Leo is a waiter. Before this job, he worked for Victor.', 'Leo bir garson. Bu işten önce Victor’un yanında çalışıyordu.'] },
    ],
    clues: [
      ['The recipe was in a notebook in Marco’s office. Only workers can go into the office.', 'Tarif, Marco’nun ofisindeki bir defterdeydi. Ofise yalnızca çalışanlar girebilir.'],
      ['Bella was on holiday in Spain when the notebook disappeared.', 'Defter kaybolduğunda Bella İspanya’da tatildeydi.'],
      ['The office camera shows a person in a black and white waiter’s uniform next to the notebook.', 'Ofis kamerası defterin yanında siyah beyaz garson üniforması giymiş birini gösteriyor.'],
    ],
    answer: 'leo',
    why: ['Victor can’t go into the office and Bella was in Spain. The camera shows a waiter: Leo took the recipe for his old boss.', 'Victor ofise giremez, Bella İspanya’daydı. Kamera bir garson gösteriyor: Leo tarifi eski patronu için aldı.'],
  },
];
