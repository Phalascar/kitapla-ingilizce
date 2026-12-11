// Çizgi Dersler: çocuklar için kısa, animasyonlu kelime dersleri (A1).
// Anlatım cümleleri bu uygulama için yazıldı. Kayıtlı ses varsa (assets/voice)
// cümleler o sesle, yoksa telefonun konuşma motoruyla okunur.
// Bu dosya hiçbir şey içe aktarmaz: scripts/build-voice.mts de doğrudan okur.

/** [İngilizce, Türkçe] */
export type Say = [string, string];

export type Scene = {
  w: string;
  tr: string;
  /** büyük resim (yoksa kelimenin resmi) */
  pic?: string;
  /** resmin yanında duran küçük resim (renklerde nesne) */
  side?: string;
  /** sayılarda resim bu kadar kez gösterilir */
  count?: number;
  say: Say;
};

export type Cartoon = {
  id: string;
  emoji: string;
  title: string;
  color: string;
  hello: Say;
  scenes: Scene[];
  bye: Say;
};

export const CARTOONS: Cartoon[] = [
  {
    id: 'fruit',
    emoji: '🍎',
    title: 'Meyve ve sebzeler',
    color: '#FF6B6B',
    hello: ['Hello! I am hungry. Let’s look at some food!', 'Merhaba! Acıktım. Hadi biraz yiyeceğe bakalım!'],
    scenes: [
      { w: 'apple', tr: 'elma', say: ['An apple! The apple is red.', 'Bir elma! Elma kırmızı.'] },
      { w: 'banana', tr: 'muz', say: ['A banana! Monkeys love bananas.', 'Bir muz! Maymunlar muzu çok sever.'] },
      { w: 'grape', tr: 'üzüm', say: ['Grapes! They are small and sweet.', 'Üzüm! Küçük ve tatlılar.'] },
      { w: 'lemon', tr: 'limon', say: ['A lemon! The lemon is yellow and sour.', 'Bir limon! Limon sarı ve ekşi.'] },
      { w: 'tomato', tr: 'domates', say: ['A tomato! It is red and round.', 'Bir domates! Kırmızı ve yuvarlak.'] },
      { w: 'carrot', tr: 'havuç', say: ['A carrot! Rabbits eat carrots.', 'Bir havuç! Tavşanlar havuç yer.'] },
    ],
    bye: ['Yum yum! Now you know six foods. Great job!', 'Ham ham! Artık altı yiyecek biliyorsun. Harikasın!'],
  },
  {
    id: 'animals',
    emoji: '🦁',
    title: 'Hayvanlar',
    color: '#F59E0B',
    hello: ['Hello! Let’s visit the farm and the zoo!', 'Merhaba! Hadi çiftliği ve hayvanat bahçesini gezelim!'],
    scenes: [
      { w: 'dog', tr: 'köpek', say: ['A dog! The dog says woof woof.', 'Bir köpek! Köpek hav hav der.'] },
      { w: 'cat', tr: 'kedi', say: ['A cat! The cat says meow.', 'Bir kedi! Kedi miyav der.'] },
      { w: 'cow', tr: 'inek', say: ['A cow! The cow gives us milk.', 'Bir inek! İnek bize süt verir.'] },
      { w: 'horse', tr: 'at', say: ['A horse! The horse runs fast.', 'Bir at! At hızlı koşar.'] },
      { w: 'lion', tr: 'aslan', say: ['A lion! The lion is the king of animals.', 'Bir aslan! Aslan hayvanların kralıdır.'] },
      { w: 'elephant', tr: 'fil', say: ['An elephant! The elephant is very big.', 'Bir fil! Fil çok büyük.'] },
    ],
    bye: ['Bye bye, animals! You did it!', 'Hoşça kalın hayvanlar! Başardın!'],
  },
  {
    id: 'colors',
    emoji: '🎨',
    title: 'Renkler',
    color: '#8B5CF6',
    hello: ['Hello! The world is full of colors. Let’s look!', 'Merhaba! Dünya renklerle dolu. Hadi bakalım!'],
    scenes: [
      { w: 'red', tr: 'kırmızı', pic: '🔴', side: '🍎', say: ['Red! The apple is red.', 'Kırmızı! Elma kırmızı.'] },
      { w: 'blue', tr: 'mavi', pic: '🔵', side: '🌊', say: ['Blue! The sea is blue.', 'Mavi! Deniz mavi.'] },
      { w: 'green', tr: 'yeşil', pic: '🟢', side: '🍃', say: ['Green! The leaf is green.', 'Yeşil! Yaprak yeşil.'] },
      { w: 'yellow', tr: 'sarı', pic: '🟡', side: '🌞', say: ['Yellow! The sun is yellow.', 'Sarı! Güneş sarı.'] },
      { w: 'black', tr: 'siyah', pic: '⚫', side: '🎩', say: ['Black! The hat is black.', 'Siyah! Şapka siyah.'] },
      { w: 'white', tr: 'beyaz', pic: '⚪', side: '⛄', say: ['White! The snow is white.', 'Beyaz! Kar beyaz.'] },
    ],
    bye: ['Red, blue, green, yellow, black and white. Super!', 'Kırmızı, mavi, yeşil, sarı, siyah ve beyaz. Süper!'],
  },
  {
    id: 'numbers',
    emoji: '🔢',
    title: 'Sayılar',
    color: '#10B981',
    hello: ['Hello! Let’s count together. Are you ready?', 'Merhaba! Hadi birlikte sayalım. Hazır mısın?'],
    scenes: [
      { w: 'one', tr: 'bir', pic: '⭐', count: 1, say: ['One! One star.', 'Bir! Bir yıldız.'] },
      { w: 'two', tr: 'iki', pic: '🐟', count: 2, say: ['Two! Two fish.', 'İki! İki balık.'] },
      { w: 'three', tr: 'üç', pic: '🎈', count: 3, say: ['Three! Three balloons.', 'Üç! Üç balon.'] },
      { w: 'four', tr: 'dört', pic: '🍪', count: 4, say: ['Four! Four cookies.', 'Dört! Dört kurabiye.'] },
      { w: 'five', tr: 'beş', pic: '🌸', count: 5, say: ['Five! Five flowers.', 'Beş! Beş çiçek.'] },
      { w: 'six', tr: 'altı', pic: '🚗', count: 6, say: ['Six! Six cars.', 'Altı! Altı araba.'] },
    ],
    bye: ['One, two, three, four, five, six! You can count in English!', 'Bir, iki, üç, dört, beş, altı! İngilizce sayabiliyorsun!'],
  },
  {
    id: 'body',
    emoji: '🙋',
    title: 'Vücudumuz',
    color: '#EC4899',
    hello: ['Hello! Let’s learn the parts of our body.', 'Merhaba! Hadi vücudumuzun bölümlerini öğrenelim.'],
    scenes: [
      { w: 'hand', tr: 'el', say: ['My hand! I wave my hand. Hello!', 'Elim! Elimi sallıyorum. Merhaba!'] },
      { w: 'arm', tr: 'kol', say: ['My arm! My arm is strong.', 'Kolum! Kolum güçlü.'] },
      { w: 'leg', tr: 'bacak', say: ['My leg! I jump with my legs.', 'Bacağım! Bacaklarımla zıplarım.'] },
      { w: 'nose', tr: 'burun', say: ['My nose! I smell a flower.', 'Burnum! Bir çiçek kokluyorum.'] },
      { w: 'ear', tr: 'kulak', say: ['My ear! I listen with my ears.', 'Kulağım! Kulaklarımla dinlerim.'] },
      { w: 'mouth', tr: 'ağız', say: ['My mouth! I eat with my mouth.', 'Ağzım! Ağzımla yemek yerim.'] },
    ],
    bye: ['Touch your nose! Now touch your ear! Well done!', 'Burnuna dokun! Şimdi kulağına dokun! Aferin!'],
  },
  {
    id: 'clothes',
    emoji: '👕',
    title: 'Giysiler',
    color: '#3B82F6',
    hello: ['Hello! What do we wear today?', 'Merhaba! Bugün ne giyiyoruz?'],
    scenes: [
      { w: 'shirt', tr: 'gömlek', say: ['A shirt! I wear a shirt to school.', 'Bir gömlek! Okula gömlek giyerim.'] },
      { w: 'dress', tr: 'elbise', say: ['A dress! She has a pretty dress.', 'Bir elbise! Onun güzel bir elbisesi var.'] },
      { w: 'jeans', tr: 'kot pantolon', say: ['Jeans! My jeans are blue.', 'Kot pantolon! Kotum mavi.'] },
      { w: 'coat', tr: 'mont', say: ['A coat! It is cold. Wear your coat!', 'Bir mont! Hava soğuk. Montunu giy!'] },
      { w: 'hat', tr: 'şapka', say: ['A hat! The hat is on my head.', 'Bir şapka! Şapka başımın üstünde.'] },
      { w: 'shoe', tr: 'ayakkabı', say: ['A shoe! Where is the other shoe?', 'Bir ayakkabı! Öbür ayakkabı nerede?'] },
    ],
    bye: ['Shirt, dress, jeans, coat, hat and shoes. You look great!', 'Gömlek, elbise, kot, mont, şapka ve ayakkabı. Çok şık oldun!'],
  },
  {
    id: 'vehicles',
    emoji: '🚗',
    title: 'Taşıtlar',
    color: '#EF4444',
    hello: ['Hello! Beep beep! Let’s go for a ride.', 'Merhaba! Bip bip! Hadi gezmeye gidelim.'],
    scenes: [
      { w: 'car', tr: 'araba', say: ['A car! Beep beep! The car is fast.', 'Bir araba! Bip bip! Araba hızlı.'] },
      { w: 'bus', tr: 'otobüs', say: ['A bus! The bus takes us to school.', 'Bir otobüs! Otobüs bizi okula götürür.'] },
      { w: 'train', tr: 'tren', say: ['A train! Choo choo! The train is long.', 'Bir tren! Çuf çuf! Tren uzun.'] },
      { w: 'plane', tr: 'uçak', say: ['A plane! The plane flies in the sky.', 'Bir uçak! Uçak gökyüzünde uçar.'] },
      { w: 'ship', tr: 'gemi', say: ['A ship! The ship is on the sea.', 'Bir gemi! Gemi denizde.'] },
      { w: 'bicycle', tr: 'bisiklet', say: ['A bicycle! I ride my bicycle in the park.', 'Bir bisiklet! Parkta bisiklete binerim.'] },
    ],
    bye: ['What a trip! See you next time!', 'Ne güzel bir yolculuktu! Sonra görüşürüz!'],
  },
  {
    id: 'weather',
    emoji: '🌦️',
    title: 'Hava durumu',
    color: '#0EA5E9',
    hello: ['Hello! Let’s look at the sky. What’s the weather like?', 'Merhaba! Hadi gökyüzüne bakalım. Hava nasıl?'],
    scenes: [
      { w: 'sun', tr: 'güneş', say: ['The sun! It is hot and sunny today.', 'Güneş! Bugün hava sıcak ve güneşli.'] },
      { w: 'cloud', tr: 'bulut', say: ['A cloud! The cloud is white and soft.', 'Bir bulut! Bulut beyaz ve yumuşak.'] },
      { w: 'rain', tr: 'yağmur', say: ['Rain! Take your umbrella.', 'Yağmur! Şemsiyeni al.'] },
      { w: 'snow', tr: 'kar', say: ['Snow! Let’s make a snowman.', 'Kar! Hadi kardan adam yapalım.'] },
      { w: 'wind', tr: 'rüzgâr', say: ['Wind! The wind is strong. Hold your hat!', 'Rüzgâr! Rüzgâr sert. Şapkanı tut!'] },
      { w: 'storm', tr: 'fırtına', say: ['A storm! Boom! Let’s stay at home.', 'Fırtına! Gümm! Hadi evde kalalım.'] },
    ],
    bye: ['Sun, cloud, rain, snow, wind and storm. Great!', 'Güneş, bulut, yağmur, kar, rüzgâr ve fırtına. Harika!'],
  },
  {
    id: 'family',
    emoji: '👪',
    title: 'Ailem',
    color: '#F97316',
    hello: ['Hello! Come and meet my family.', 'Merhaba! Gel, ailemle tanış.'],
    scenes: [
      { w: 'baby', tr: 'bebek', say: ['A baby! The baby is sleeping. Shh!', 'Bir bebek! Bebek uyuyor. Şşş!'] },
      { w: 'boy', tr: 'erkek çocuk', say: ['A boy! He is my brother.', 'Bir erkek çocuk! O benim erkek kardeşim.'] },
      { w: 'girl', tr: 'kız çocuk', say: ['A girl! She is my sister.', 'Bir kız çocuk! O benim kız kardeşim.'] },
      { w: 'man', tr: 'adam', say: ['A man! He is my father.', 'Bir adam! O benim babam.'] },
      { w: 'woman', tr: 'kadın', say: ['A woman! She is my mother.', 'Bir kadın! O benim annem.'] },
      { w: 'grandmother', tr: 'büyükanne', say: ['My grandmother! She makes a cake for me.', 'Büyükannem! Bana pasta yapıyor.'] },
    ],
    bye: ['I love my family! Bye bye!', 'Ailemi seviyorum! Hoşça kal!'],
  },
  {
    id: 'school',
    emoji: '🎒',
    title: 'Okul çantam',
    color: '#14B8A6',
    hello: ['Hello! Let’s open my school bag.', 'Merhaba! Hadi okul çantamı açalım.'],
    scenes: [
      { w: 'bag', tr: 'çanta', say: ['A bag! My bag is full.', 'Bir çanta! Çantam dolu.'] },
      { w: 'book', tr: 'kitap', say: ['A book! I read a book every day.', 'Bir kitap! Her gün kitap okurum.'] },
      { w: 'notebook', tr: 'defter', say: ['A notebook! I write in my notebook.', 'Bir defter! Defterime yazarım.'] },
      { w: 'pencil', tr: 'kurşun kalem', say: ['A pencil! I draw a cat with my pencil.', 'Bir kurşun kalem! Kalemimle bir kedi çizerim.'] },
      { w: 'ruler', tr: 'cetvel', say: ['A ruler! The ruler is long.', 'Bir cetvel! Cetvel uzun.'] },
      { w: 'scissors', tr: 'makas', say: ['Scissors! Cut the paper carefully.', 'Makas! Kâğıdı dikkatlice kes.'] },
    ],
    bye: ['My school bag is ready. Let’s go to school!', 'Okul çantam hazır. Hadi okula gidelim!'],
  },
];

export const getCartoon = (id: string) => CARTOONS.find((c) => c.id === id);
export const cartoonKey = (id: string) => `cartoon-${id}`;

/** Kaydedilecek bütün anlatım cümleleri (ses dosyası üretimi için) */
export const CARTOON_LINES: string[] = CARTOONS.flatMap((c) => [c.hello[0], ...c.scenes.map((s) => s.say[0]), c.bye[0]]);
