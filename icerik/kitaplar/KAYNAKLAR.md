# Kitap kaynakları ve lisanslar

Bu klasördeki her şey yasal olarak ücretsiz kullanılabilir, ticari bir app'te de. Tek şart: **atıf** (yazar, çizer, çevirmen ve lisans app'te görünmeli).

| Klasör / kaynak | Ne var | Lisans | Sayı |
|---|---|---|---|
| `storyweaver/` | Pratham Books / StoryWeaver çocuk hikayeleri (Hindistan) | CC BY 4.0 (birkaçı Public Domain) | 388 |
| `african-storybook/` | African Storybook Project hikayeleri | CC BY 3.0 / 4.0 | 314 |
| `assets/klasik/` | Project Gutenberg'den klasikler (Peter Rabbit, Grimm, Andersen, Oz, Alice, Don Kişot, Sherlock Holmes, Jane Eyre, Dracula…) | Public Domain | 97 |

- **Alınmayanlar:** African Storybook'taki **CC BY-NC** hikayeler (ticari kullanım yasak) ve çok kısa/boş metinler, toplam 60 dosya, bilerek dışarıda bırakıldı.
- **Metin kaynağı:** StoryWeaver ve African Storybook metinleri `github.com/global-asp/pb-source` ve `github.com/global-asp/asp-source` depolarından geliyor. Her dosyanın sonunda `* License / * Text / * Illustration / * Translation` satırları var: app bunları kitabın künye sayfasında göstermeli.
- **Resimler:** Bu dosyalarda yalnızca metin var. Resimli sürümler (PDF/ePub) her kitabın `orijinalSayfa` linkinde, aynı lisansla indirilebiliyor.
- **Gutenberg:** Metinler orijinal dilde. Resimli çocuk kitapları A1–A2, masallar B1–B2, çocuk klasikleri A2–C1, dünya klasikleri B2–C1. AI ile A2/B1 "sadeleştirilmiş" sürümleri üretilebilir; public domain olduğu için bu serbest. Gutenberg sitesini toplu taramak yasak, metinler resmi aynalardan (mirror) ya da tek tek indirilmeli.
- **Seviyeler:** StoryWeaver/African Storybook için seviye **tahmini**: CEFR-J kelime listesi + kelime sayısı + cümle uzunluğu ile otomatik hesaplandı. Gutenberg seviyeleri elle verildi. Yayından önce bir öğretmen kontrol etmeli.

## Klasikler (`assets/kitap/`, `assets/klasik/`)

97 kitap, 74 Project Gutenberg baskısından `npm run classics` ile aktarıldı. Metinler kısaltılmadı; resimler orijinal baskılardan küçültüldü (uzun kitaplarda en fazla 40–60 resim, eşit aralıklarla). Her kitabın giriş ekranında yazar, çizer, çevirmen ve kaynak bağlantısı görünür. Kapaklar orijinal baskının taranmış kapağından ya da ilk büyük çizimden yapıldı; Gutenberg'in kendi logolu kapakları kullanılmadı.

| Kitap(lar) | Yazar | Çizer / çevirmen | Tür | Kaynak |
|---|---|---|---|---|
| The Story of the Three Little Pigs | İngiliz halk masalı | L. Leslie Brooke | Resimli çocuk kitabı | [PG 18155](https://www.gutenberg.org/ebooks/18155) |
| The Story of the Three Bears, The Golden Goose | İngiliz halk masalı | L. Leslie Brooke | Resimli çocuk kitabı | [PG 15661](https://www.gutenberg.org/ebooks/15661) |
| The Little Red Hen | İngiliz halk masalı | Florence White Williams | Resimli çocuk kitabı | [PG 18735](https://www.gutenberg.org/ebooks/18735) |
| The Little Gingerbread Man | George Haven Putnam | Robert Gaston Herbert | Resimli çocuk kitabı | [PG 25877](https://www.gutenberg.org/ebooks/25877) |
| The Tale of Peter Rabbit | Beatrix Potter | Beatrix Potter | Resimli çocuk kitabı | [PG 14838](https://www.gutenberg.org/ebooks/14838) |
| The Tale of Benjamin Bunny | Beatrix Potter | Beatrix Potter | Resimli çocuk kitabı | [PG 14407](https://www.gutenberg.org/ebooks/14407) |
| The Tale of the Flopsy Bunnies | Beatrix Potter | Beatrix Potter | Resimli çocuk kitabı | [PG 14220](https://www.gutenberg.org/ebooks/14220) |
| The Tale of Tom Kitten | Beatrix Potter | Beatrix Potter | Resimli çocuk kitabı | [PG 14837](https://www.gutenberg.org/ebooks/14837) |
| The Tale of Jemima Puddle-Duck | Beatrix Potter | Beatrix Potter | Resimli çocuk kitabı | [PG 14814](https://www.gutenberg.org/ebooks/14814) |
| The Tale of Timmy Tiptoes | Beatrix Potter | Beatrix Potter | Resimli çocuk kitabı | [PG 14797](https://www.gutenberg.org/ebooks/14797) |
| The Tailor of Gloucester | Beatrix Potter | Beatrix Potter | Resimli çocuk kitabı | [PG 14868](https://www.gutenberg.org/ebooks/14868) |
| The Aesop for Children | Aesop | Milo Winter | Resimli çocuk kitabı | [PG 19994](https://www.gutenberg.org/ebooks/19994) |
| The Velveteen Rabbit | Margery Williams | William Nicholson | Resimli çocuk kitabı | [PG 11757](https://www.gutenberg.org/ebooks/11757) |
| Hansel and Grethel, Little Red-Cap, Cinderella (Aschenputtel), Rapunzel, Rumpelstiltskin, The Frog Prince, The Bremen Town Musicians, The Wolf and the Seven Little Goats | Grimm Kardeşler | Walter Crane (çeviri: Lucy Crane) | Masal | [PG 19068](https://www.gutenberg.org/ebooks/19068) |
| The Ugly Duckling, The Emperor’s New Clothes, The Princess and the Pea, The Little Mermaid, The Nightingale, The Wild Swans, The Snow Queen | Hans Christian Andersen | W. Heath Robinson | Masal | [PG 66688](https://www.gutenberg.org/ebooks/66688) |
| The Happy Prince, The Nightingale and the Rose, The Selfish Giant, The Devoted Friend | Oscar Wilde | Charles Robinson | Masal | [PG 30120](https://www.gutenberg.org/ebooks/30120) |
| How the Whale Got His Throat, How the Camel Got His Hump, How the Rhinoceros Got His Skin, How the Leopard Got His Spots, The Elephant’s Child, The Cat That Walked by Himself | Rudyard Kipling | Joseph M. Gleeson | Masal | [PG 32488](https://www.gutenberg.org/ebooks/32488) |
| The Wonderful Wizard of Oz | L. Frank Baum | W. W. Denslow | Çocuk klasiği | [PG 43936](https://www.gutenberg.org/ebooks/43936) |
| Black Beauty (Young Folks’ Edition) | Anna Sewell | 1902 baskısı | Çocuk klasiği | [PG 11860](https://www.gutenberg.org/ebooks/11860) |
| Alice’s Adventures in Wonderland | Lewis Carroll | Arthur Rackham | Çocuk klasiği | [PG 28885](https://www.gutenberg.org/ebooks/28885) |
| The Jungle Book | Rudyard Kipling | J. Lockwood Kipling, W. H. Drake | Çocuk klasiği | [PG 236](https://www.gutenberg.org/ebooks/236) |
| The Adventures of Tom Sawyer | Mark Twain | True W. Williams | Çocuk klasiği | [PG 74](https://www.gutenberg.org/ebooks/74) |
| Treasure Island | Robert Louis Stevenson | Louis Rhead | Çocuk klasiği | [PG 120](https://www.gutenberg.org/ebooks/120) |
| Robinson Crusoe (in Words of One Syllable) | Daniel Defoe (uyarlayan: Mary Godolphin) | iç resim yok | Çocuk klasiği | [PG 6936](https://www.gutenberg.org/ebooks/6936) |
| Peter and Wendy (Peter Pan) | J. M. Barrie | F. D. Bedford | Çocuk klasiği | [PG 26654](https://www.gutenberg.org/ebooks/26654) |
| The Secret Garden | Frances Hodgson Burnett | Maria Louise Kirk | Çocuk klasiği | [PG 17396](https://www.gutenberg.org/ebooks/17396) |
| Five Children and It | E. Nesbit | H. R. Millar | Çocuk klasiği | [PG 17314](https://www.gutenberg.org/ebooks/17314) |
| The Princess and the Goblin | George MacDonald | Jessie Willcox Smith | Çocuk klasiği | [PG 34339](https://www.gutenberg.org/ebooks/34339) |
| The Swiss Family Robinson | Johann David Wyss | John Gilbert | Çocuk klasiği | [PG 11703](https://www.gutenberg.org/ebooks/11703) |
| Don Quixote, Volume I | Miguel de Cervantes | Gustave Doré (çeviri: John Ormsby) | Dünya klasiği | [PG 5921](https://www.gutenberg.org/ebooks/5921) |
| Don Quixote, Volume II | Miguel de Cervantes | Gustave Doré (çeviri: John Ormsby) | Dünya klasiği | [PG 5946](https://www.gutenberg.org/ebooks/5946) |
| Gulliver’s Travels (Lilliput and Brobdingnag) | Jonathan Swift | 1900 D. C. Heath baskısı | Dünya klasiği | [PG 17157](https://www.gutenberg.org/ebooks/17157) |
| Robin Hood | Paul Creswick | N. C. Wyeth | Dünya klasiği | [PG 28700](https://www.gutenberg.org/ebooks/28700) |
| The Legends of King Arthur and His Knights | James Knowles (Malory’den) | Lancelot Speed | Dünya klasiği | [PG 12753](https://www.gutenberg.org/ebooks/12753) |
| Tales from Shakespeare | Charles ve Mary Lamb | Arthur Rackham | Dünya klasiği | [PG 20657](https://www.gutenberg.org/ebooks/20657) |
| A Christmas Carol | Charles Dickens | Arthur Rackham | Dünya klasiği | [PG 24022](https://www.gutenberg.org/ebooks/24022) |
| Pride and Prejudice | Jane Austen | Hugh Thomson | Dünya klasiği | [PG 1342](https://www.gutenberg.org/ebooks/1342) |
| Twenty Thousand Leagues under the Sea | Jules Verne | eski baskı gravürleri | Dünya klasiği | [PG 164](https://www.gutenberg.org/ebooks/164) |
| Around the World in Eighty Days | Jules Verne | çeviri: George Makepeace Towle | Dünya klasiği | [PG 103](https://www.gutenberg.org/ebooks/103) |
| The Adventures of Sherlock Holmes | Arthur Conan Doyle | iç resim yok | Dünya klasiği | [PG 1661](https://www.gutenberg.org/ebooks/1661) |
| The Call of the Wild | Jack London | iç resim yok | Dünya klasiği | [PG 215](https://www.gutenberg.org/ebooks/215) |
| The Time Machine | H. G. Wells | iç resim yok | Dünya klasiği | [PG 35](https://www.gutenberg.org/ebooks/35) |
| The Strange Case of Dr Jekyll and Mr Hyde | Robert Louis Stevenson | iç resim yok | Dünya klasiği | [PG 43](https://www.gutenberg.org/ebooks/43) |
| Frankenstein | Mary Shelley | iç resim yok | Dünya klasiği | [PG 84](https://www.gutenberg.org/ebooks/84) |
| The Seven Voyages of Sindbad the Sailor, Aladdin and the Wonderful Lamp | Binbir Gece Masalları (derleyen: Andrew Lang) | iç resim yok | Masal | [PG 128](https://www.gutenberg.org/ebooks/128) |

- **Lisans:** Hepsi ABD'de kamu malı (1930'dan önce yayımlandı). Gutenberg'in başlık, son ve lisans bölümleri ayıklandı; uygulamada yalnızca kamu malı metin ve resimler var, kaynak olarak da orijinal baskının bağlantısı gösteriliyor.
- **ABD dışı:** Ömür + 70 yıl kuralı geçerli ülkelerde (Türkiye ve AB dahil) eser, yazar, çizer ve çevirmenin ölümünden 70 yıl sonra kamu malı olur.
  - Milo Winter (The Aesop for Children) 1956'da öldü. Çizimleri bu ülkelerde **1 Ocak 2027**'de kamu malı olur.
  - Dünya ve çocuk klasikleri rafına eklenen kitaplarda en yakın ölüm tarihleri: F. D. Bedford (Peter Pan) 1954, Paul Creswick (Robin Hood) 1947, H. G. Wells 1946, N. C. Wyeth 1945.
  - Çizeri ya da çevirmeni belirtilmemiş baskılar: Black Beauty (1902), Gulliver (1900, D. C. Heath), Twenty Thousand Leagues (19. yüzyıl çevirisi ve gravürleri), Swiss Family Robinson'ın 1850 çevirisi. Bunlar 70 yıldan çok önce yayımlandı; yine de yayından önce kimin çizdiği araştırılmalı.
  - Bilerek alınmayanlar: Pinocchio (çevirmen 1972'de öldü), Heidi (çevirmen belirsiz), uzun ya da resimsiz baskılar (Sefiller, Through the Looking-Glass).
  - Uygulama yayına alınmadan önce çizerlerin ölüm tarihleri bir kez daha kontrol edilmeli.
- **Seviyeler** elle verildi (metnin uzunluğu ve kelime düzeyine bakılarak). Sözlükte olmayan kelimeler `scripts/out/classics-missing.tsv` dosyasına yazılır; sözlük genişledikçe kelimeye dokununca anlam bulma oranı artar.

### 2026 Aralık eklemeleri: yeni klasikler ve seviyeli baskılar

Aynı eserin farklı seviyelerdeki baskıları ayrı kitap olarak eklendi ve uygulamada birbirine bağlandı (kitap sayfasında "Bu kitabın diğer seviyeleri", kütüphanede "Aynı kitap, farklı seviyeler" rafı). Örneğin Robinson Crusoe: A2 tek heceli baskı → B1 John Lang'in çocuklar için anlatımı → C1 Defoe'nun orijinal metni.

| Kitap | Seviye | Yazar | Çizer / not | Tür | Kaynak |
|---|---|---|---|---|---|
| The Nursery “Alice” | A1 | Lewis Carroll | John Tenniel, E. Gertrude Thomson | Resimli çocuk kitabı | [PG 55040](https://www.gutenberg.org/ebooks/55040) |
| The Swiss Family Robinson (in Words of One Syllable) | A2 | Johann David Wyss (uyarlayan: Mary Godolphin) | iç resim alınmadı | Çocuk klasiği | [PG 6692](https://www.gutenberg.org/ebooks/6692) |
| Robinson Crusoe, Told to the Children | B1 | Daniel Defoe (yeniden anlatan: John Lang) | iç resim alınmadı | Çocuk klasiği | [PG 67907](https://www.gutenberg.org/ebooks/67907) |
| Robinson Crusoe (orijinal metin) | C1 | Daniel Defoe | iç resim alınmadı | Çocuk klasiği | [PG 521](https://www.gutenberg.org/ebooks/521) |
| Black Beauty (orijinal metin) | B2 | Anna Sewell | iç resim alınmadı | Çocuk klasiği | [PG 271](https://www.gutenberg.org/ebooks/271) |
| Gulliver’s Travels (orijinal metin) | C1 | Jonathan Swift | iç resim alınmadı | Dünya klasiği | [PG 829](https://www.gutenberg.org/ebooks/829) |
| Don Quixote of the Mancha (Retold by Judge Parry) | B2 | Miguel de Cervantes (yeniden anlatan: Edward Abbott Parry) | Walter Crane | Dünya klasiği | [PG 55106](https://www.gutenberg.org/ebooks/55106) |
| The Merry Adventures of Robin Hood | C1 | Howard Pyle | Howard Pyle | Dünya klasiği | [PG 10148](https://www.gutenberg.org/ebooks/10148) |
| Stories of King Arthur and His Knights | B1 | Thomas Malory (yeniden anlatan: U. Waldo Cutler) | iç resim alınmadı | Dünya klasiği | [PG 22053](https://www.gutenberg.org/ebooks/22053) |
| The Adventures of Ulysses | B2 | Homeros (yeniden anlatan: Charles Lamb) | iç resim alınmadı | Dünya klasiği | [PG 7768](https://www.gutenberg.org/ebooks/7768) |
| The Odyssey | C1 | Homeros (çeviri: Samuel Butler, ö. 1902) | iç resim alınmadı | Dünya klasiği | [PG 1727](https://www.gutenberg.org/ebooks/1727) |
| Fifty Famous Stories Retold | A2 | James Baldwin | iç resim alınmadı | Masal | [PG 18442](https://www.gutenberg.org/ebooks/18442) |
| Old Greek Stories | B1 | James Baldwin | iç resim alınmadı | Masal | [PG 11582](https://www.gutenberg.org/ebooks/11582) |
| A Little Princess | B1 | Frances Hodgson Burnett | iç resim alınmadı | Çocuk klasiği | [PG 146](https://www.gutenberg.org/ebooks/146) |
| The Railway Children | B1 | E. Nesbit | iç resim alınmadı | Çocuk klasiği | [PG 1874](https://www.gutenberg.org/ebooks/1874) |
| Pollyanna | B1 | Eleanor H. Porter | iç resim alınmadı | Çocuk klasiği | [PG 1450](https://www.gutenberg.org/ebooks/1450) |
| The Canterville Ghost | B1 | Oscar Wilde | Wallace Goldsmith | Dünya klasiği | [PG 14522](https://www.gutenberg.org/ebooks/14522) |
| Anne of Green Gables | B2 | L. M. Montgomery | iç resim alınmadı | Çocuk klasiği | [PG 45](https://www.gutenberg.org/ebooks/45) |
| Little Women | B2 | Louisa May Alcott | iç resim alınmadı | Çocuk klasiği | [PG 514](https://www.gutenberg.org/ebooks/514) |
| The Wind in the Willows | B2 | Kenneth Grahame | iç resim alınmadı | Çocuk klasiği | [PG 289](https://www.gutenberg.org/ebooks/289) |
| The Hound of the Baskervilles | B2 | Arthur Conan Doyle | iç resim alınmadı | Dünya klasiği | [PG 2852](https://www.gutenberg.org/ebooks/2852) |
| The War of the Worlds | B2 | H. G. Wells | iç resim alınmadı | Dünya klasiği | [PG 36](https://www.gutenberg.org/ebooks/36) |
| White Fang | B2 | Jack London | iç resim alınmadı | Dünya klasiği | [PG 910](https://www.gutenberg.org/ebooks/910) |
| The Four Million (The Gift of the Magi and Other Stories) | B2 | O. Henry | iç resim alınmadı | Dünya klasiği | [PG 2776](https://www.gutenberg.org/ebooks/2776) |
| Jane Eyre | C1 | Charlotte Brontë | F. H. Townsend | Dünya klasiği | [PG 1260](https://www.gutenberg.org/ebooks/1260) |
| Great Expectations | C1 | Charles Dickens | iç resim alınmadı | Dünya klasiği | [PG 1400](https://www.gutenberg.org/ebooks/1400) |
| Oliver Twist | C1 | Charles Dickens | iç resim alınmadı | Dünya klasiği | [PG 730](https://www.gutenberg.org/ebooks/730) |
| Dracula | C1 | Bram Stoker | iç resim alınmadı | Dünya klasiği | [PG 345](https://www.gutenberg.org/ebooks/345) |
| The Picture of Dorian Gray | C1 | Oscar Wilde | iç resim alınmadı | Dünya klasiği | [PG 174](https://www.gutenberg.org/ebooks/174) |

- **Lisans kontrolü:** Bütün eserler 1930'dan önce yayımlandı (ABD'de kamu malı). Resmi alınan baskılarda çizerlerin ölüm yılları: John Tenniel 1914, E. Gertrude Thomson 1929, Walter Crane 1915, Howard Pyle 1911, Wallace Goldsmith 1935, F. H. Townsend 1920. Yeniden anlatan ve çevirmenler: Mary Godolphin (Lucy Aikin'in takma adı) 1864, John Lang 1917 (editör Louey Chisholm 1948), Edward Abbott Parry 1943, U. Waldo Cutler 1934, Charles Lamb 1834, Samuel Butler 1902, James Baldwin 1925. Yazarların en geç ölenleri L. M. Montgomery (1942) ve Eleanor H. Porter (1920); hepsi 1956'dan önce.
- **Resimsiz baskılar:** Çizerinin kim olduğu ya da ölüm tarihi belli olmayan baskılardan yalnızca metin alındı ("iç resim alınmadı"). Bu 29 kitabın kapakları bu uygulama için Adobe Firefly (Firefly Image 4) ile üretildi (`assets/kapak/`). Kapaklarda yazı yoktur; hiçbiri bir baskının kapağının kopyası değildir.
- **Metin düzeltmeleri:** Gutenberg'in başlık, son, dipnot ve "Transcriber's Note" bölümleri ayıklandı; Fifty Famous Stories'deki çocuklar için hecelenmiş kelimeler ("to-geth-er") birleştirildi.

## Kelime listeleri (`../kelime-listeleri/`)
- **CEFR-J Vocabulary Profile 1.5** (A1–B2, ~7.800 kelime): ticari kullanım ücretsiz, **atıf şart**: *"The CEFR-J Wordlist Version 1.5. Compiled by Yukio Tono, Tokyo University of Foreign Studies."*
- **Octanove C1/C2 Vocabulary Profile 1.0**: CC BY-SA 4.0.

## Eklenebilecek diğer yasal kaynaklar
- **Book Dash** (bookdash.org): CC BY 4.0, resimli PDF çocuk kitapları.
- **LibriVox** (librivox.org): Gutenberg kitaplarının public domain sesli okumaları, "dinle + oku" modu için.
- **Tatoeba** (tatoeba.org): İngilizce–Türkçe örnek cümle çiftleri, CC BY 2.0 FR (bir kısmı CC0).
- **Wiktionary**: Sözlük verisi, CC BY-SA.

> Oxford Bookworms, Penguin Readers, Cambridge Readers ve benzeri seriler telifli. İnternette PDF'leri dolaşsa bile app'e konmamalı.
