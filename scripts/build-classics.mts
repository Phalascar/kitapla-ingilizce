// Project Gutenberg'deki resimli klasikleri uygulama verisine çevirir.
// Çalıştırma: npm run classics   (önce npm run data: sözlük ve CEFR dosyalarını kullanır)
// Girdi:  scripts/out/gutenberg/raw/<pg>/   (yoksa gutenberg.org'dan indirilir; git'e girmez)
// Çıktı:  src/data/classics.json            kitap bilgileri
//         assets/kitap/<slug>.book           sayfalar (JSON; JS paketine girmez, açılınca yüklenir)
//         src/data/classics-pages.ts         sayfa ve resim dosyalarının tablosu
// Kapak:  assets/kapak/<slug>.jpg varsa (ör. Firefly ile tasarlanmış) kapak olarak kullanılır
//         assets/klasik/<slug>/NN.jpg        küçültülmüş resimler (uygulamayla paketlenir)
//         src/data/words5.json               Kelime Tahmini oyununun geçerli kelime listesi
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HTMLElement, Node, NodeType, parse, TextNode } from 'node-html-parser';
import sharp from 'sharp';

import { findLemma, lemmaCandidates, splitWords } from '../src/lib/lemma.ts';

// Windows'ta açık dosya sınırına takılmamak için sharp önbelleği kapalı
sharp.cache(false);

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(root, 'scripts/out/gutenberg/raw');
const IMG_DIR = join(root, 'assets/klasik');
const allImages: string[] = [];
const DATA_DIR = join(root, 'assets/kitap');
const COVER_DIR = join(root, 'assets/kapak');

// ---------- Kitap listesi ----------
type Marker = { /** işaretten kaç blok önce başlasın/bitsin */ back?: number; lvl?: number; h?: RegExp; p?: RegExp; imgAlt?: RegExp; imgSrc?: RegExp; nth?: number };
type Spec = {
  slug: string; pg: number; title: string; lvl: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  /** yazar; çizer (resimsiz baskılarda yok); çevirmen; dizi */
  by: string; il?: string; tr?: string; col?: string;
  /** kütüphane rafı (yoksa: dizisi olan masal, olmayan resimli kitap) */
  grp?: 'pic' | 'tale' | 'novel' | 'world';
  from: Marker; to?: Marker;
  /** bu bloklar yeni bölüm başlatır (başlık olarak gösterilir) */
  chapter?: Marker;
  /** en fazla kaç resim (eşit aralıkla seçilir) */
  cap?: number;
  /** metin düzeltmeleri (ör. resim olarak basılmış ilk harf) */
  fixes?: [RegExp, string][];
  /** alt yazısı olmayan süslü ilk harf resimleri: dosya → harf */
  drops?: Record<string, string>;
  /** kapak olarak kullanılacak resim (yoksa ilk sayfa resmi) */
  coverSrc?: string;
  /** içindekiler satırlarından bölüm adları: (romen rakamı, ad) */
  toc?: RegExp;
  /** resimleri alma (çizerin ölüm yılı bilinmiyorsa ya da 1956 ve sonrasıysa) */
  noImg?: true;
  /** çocuklar için hecelenmiş kelimeleri birleştir ("to-geth-er" → "together") */
  dehyphen?: true;
};

const POTTER = { by: 'Beatrix Potter', il: 'Beatrix Potter', col: 'Beatrix Potter' };
const GRIMM = { by: 'Grimm Kardeşler', il: 'Walter Crane', tr: 'Lucy Crane', col: 'Grimm Masalları', lvl: 'B1' as const };
const ANDERSEN = { by: 'Hans Christian Andersen', il: 'W. Heath Robinson', col: 'Andersen Masalları', lvl: 'B1' as const };
const WILDE = { by: 'Oscar Wilde', il: 'Charles Robinson', col: 'Oscar Wilde Masalları', lvl: 'B1' as const };
const KIPLING = { by: 'Rudyard Kipling', il: 'Joseph M. Gleeson', col: 'Just So Stories', lvl: 'B2' as const };
const grimm = (slug: string, title: string, alt: RegExp): Spec =>
  // her masal, adının yazılı olduğu resimden hemen önceki büyük baş resmiyle başlar
  ({ ...GRIMM, slug, title, pg: 19068, from: { imgAlt: alt, imgSrc: /-title\./, back: 1 }, to: { imgSrc: /-title\./, back: 1 } });
const h2Tale = (base: typeof ANDERSEN | typeof KIPLING, pg: number, slug: string, title: string, h: RegExp): Spec =>
  ({ ...base, slug, title, pg, from: { h }, to: { h: /./ } });
const wilde = (slug: string, title: string, h: RegExp): Spec =>
  ({ ...WILDE, slug, title, pg: 30120, from: { h, lvl: 4 }, to: { h: /./ } });

const SPECS: Spec[] = [
  // Resimli kitaplar
  { slug: 'three-little-pigs', pg: 18155, title: 'The Story of the Three Little Pigs', lvl: 'A1', by: 'İngiliz halk masalı', il: 'L. Leslie Brooke', from: { h: /^THE STORY OF THE THREE LITTLE PIGS\.?$/, lvl: 2 } },
  { slug: 'three-bears', pg: 15661, title: 'The Story of the Three Bears', lvl: 'A1', by: 'İngiliz halk masalı', il: 'L. Leslie Brooke', from: { h: /^THE STORY OF THE THREE BEARS$/ }, to: { h: /./ } },
  { slug: 'little-red-hen', pg: 18735, title: 'The Little Red Hen', lvl: 'A1', by: 'İngiliz halk masalı', il: 'Florence White Williams', from: { h: /^The Little Red Hen$/, lvl: 2 },
    drops: { 'images/image_005_1.jpg': 'A', 'images/image_017_1.jpg': 'S', 'images/image_012_1.jpg': 'S', 'images/image_007_1.jpg': 'W', 'images/image_009_1.jpg': 'O', 'images/image_011_1.jpg': 'C', 'images/image_016_2.jpg': 'T', 'images/image_020.jpg': 'P' },
    fixes: [[/^Little Red Hen lived/, 'A Little Red Hen lived']] },
  { slug: 'golden-goose', pg: 15661, title: 'The Golden Goose', lvl: 'A2', by: 'Grimm Kardeşler', il: 'L. Leslie Brooke', from: { h: /^THE GOLDEN GOOSE$/, nth: 2 }, to: { h: /./ } },
  { slug: 'gingerbread-man', pg: 25877, title: 'The Little Gingerbread Man', lvl: 'A2', coverSrc: 'images/i001tn.jpg', by: 'George Haven Putnam', il: 'Robert Gaston Herbert', from: { imgSrc: /i009.gif$/ }, fixes: [[/^Ne day/, 'One day']] },
  { ...POTTER, slug: 'peter-rabbit', pg: 14838, title: 'The Tale of Peter Rabbit', lvl: 'A2', from: { p: /^Once upon a time there were four little Rabbits/ } },
  { ...POTTER, slug: 'benjamin-bunny', pg: 14407, title: 'The Tale of Benjamin Bunny', lvl: 'A2', from: { p: /^One morning a little rabbit sat on a bank/ } },
  { ...POTTER, slug: 'flopsy-bunnies', pg: 14220, title: 'The Tale of the Flopsy Bunnies', lvl: 'A2', from: { p: /^It is said that the effect of eating too much lettuce/ } },
  { ...POTTER, slug: 'tom-kitten', pg: 14837, title: 'The Tale of Tom Kitten', lvl: 'A2', from: { p: /^Once upon a time there were three little kittens/ } },
  { ...POTTER, slug: 'jemima-puddle-duck', pg: 14814, title: 'The Tale of Jemima Puddle-Duck', lvl: 'A2', from: { p: /^What a funny sight it is/ } },
  { ...POTTER, slug: 'timmy-tiptoes', pg: 14797, title: 'The Tale of Timmy Tiptoes', lvl: 'B1', from: { p: /^Once upon a time there was a little fat comfortable grey squirrel/ } },
  { ...POTTER, slug: 'tailor-of-gloucester', pg: 14868, title: 'The Tailor of Gloucester', lvl: 'B1', from: { h: /^THE TAILOR OF GLOUCESTER$/ }, to: { h: /^THE END$/ } },
  { slug: 'aesop', pg: 19994, title: 'The Aesop for Children', lvl: 'A2', by: 'Aesop', il: 'Milo Winter', from: { h: /^THE WOLF AND THE KID$/ }, chapter: { h: /./ }, cap: 120 },
  { slug: 'velveteen-rabbit', pg: 11757, title: 'The Velveteen Rabbit', lvl: 'B1', by: 'Margery Williams', il: 'William Nicholson', from: { p: /^Here was once a velveteen/ }, fixes: [[/^Here was once a velveteen/, 'There was once a velveteen']] },

  // Masallar
  grimm('hansel-and-grethel', 'Hansel and Grethel', /HANSEL/i),
  grimm('little-red-cap', 'Little Red-Cap', /RED.?CAP/i),
  grimm('cinderella', 'Cinderella (Aschenputtel)', /ASCHENPUTTEL/i),
  grimm('rapunzel', 'Rapunzel', /^RAPUNZEL$/i),
  grimm('rumpelstiltskin', 'Rumpelstiltskin', /RUMPEL/i),
  grimm('frog-prince', 'The Frog Prince', /FROG PRINCE/i),
  grimm('bremen-town-musicians', 'The Bremen Town Musicians', /BREMEN/i),
  grimm('wolf-and-seven-kids', 'The Wolf and the Seven Little Goats', /SEVEN LITTLE GOATS/i),
  h2Tale(ANDERSEN, 66688, 'ugly-duckling', 'The Ugly Duckling', /^THE UGLY DUCKLING$/),
  h2Tale(ANDERSEN, 66688, 'emperors-new-clothes', 'The Emperor’s New Clothes', /^THE EMPEROR’S NEW CLOTHES$/),
  h2Tale(ANDERSEN, 66688, 'princess-and-the-pea', 'The Princess and the Pea', /^THE REAL PRINCESS$/),
  h2Tale(ANDERSEN, 66688, 'little-mermaid', 'The Little Mermaid', /^THE LITTLE MERMAID$/),
  h2Tale(ANDERSEN, 66688, 'andersen-nightingale', 'The Nightingale', /^THE NIGHTINGALE$/),
  h2Tale(ANDERSEN, 66688, 'wild-swans', 'The Wild Swans', /^THE WILD SWANS$/),
  { ...h2Tale(ANDERSEN, 66688, 'snow-queen', 'The Snow Queen', /^THE SNOW QUEEN$/), lvl: 'B2', from: { h: /^PART THE FIRST$/ }, to: { h: /^ELFIN-MOUNT$/ }, chapter: { h: /^PART THE/ } },
  wilde('happy-prince', 'The Happy Prince', /^THE HAPPY PRINCE$/),
  wilde('nightingale-and-the-rose', 'The Nightingale and the Rose', /^THE NIGHTINGALE AND THE ROSE$/),
  wilde('selfish-giant', 'The Selfish Giant', /^THE SELFISH GIANT$/),
  wilde('devoted-friend', 'The Devoted Friend', /^THE DEVOTED FRIEND$/),
  h2Tale(KIPLING, 32488, 'whale-throat', 'How the Whale Got His Throat', /^HOW THE WHALE GOT HIS THROAT$/),
  h2Tale(KIPLING, 32488, 'camel-hump', 'How the Camel Got His Hump', /^HOW THE CAMEL GOT HIS HUMP$/),
  h2Tale(KIPLING, 32488, 'rhinoceros-skin', 'How the Rhinoceros Got His Skin', /^HOW THE RHINOCEROS GOT HIS SKIN$/),
  h2Tale(KIPLING, 32488, 'leopard-spots', 'How the Leopard Got His Spots', /^HOW THE LEOPARD GOT HIS SPOTS$/),
  h2Tale(KIPLING, 32488, 'elephants-child', 'The Elephant’s Child', /^THE ELEPHANT'S CHILD$/),
  h2Tale(KIPLING, 32488, 'cat-walked-by-himself', 'The Cat That Walked by Himself', /^THE CAT THAT WALKED BY HIMSELF$/),

  // Romanlar
  { slug: 'wizard-of-oz', pg: 43936, title: 'The Wonderful Wizard of Oz', lvl: 'B1', coverSrc: 'images/i001_edit.jpg', by: 'L. Frank Baum', il: 'W. W. Denslow', from: { imgAlt: /^Chapter I$/ }, chapter: { imgAlt: /^(Chapter [IVXL]+|Home Again)$/ }, toc: /CHAPTER ([IVXL]+)<\/a>\.—([^<]+?)\.?<br>/g, cap: 45 },
  { slug: 'black-beauty', pg: 11860, title: 'Black Beauty (Young Folks’ Edition)', lvl: 'B1', by: 'Anna Sewell', il: '1902 baskısı', from: { h: /^CHAPTER I$/ }, chapter: { h: /^CHAPTER / } },
  { slug: 'alice', pg: 28885, title: 'Alice’s Adventures in Wonderland', lvl: 'B2', by: 'Lewis Carroll', il: 'Arthur Rackham', from: { p: /^CHAPTER I$/i }, to: { h: /^THE END$/ }, chapter: { p: /^CHAPTER [IVXL]+$/i } },
  { slug: 'jungle-book', pg: 236, title: 'The Jungle Book', lvl: 'B2', by: 'Rudyard Kipling', il: 'J. Lockwood Kipling, W. H. Drake', from: { h: /^Mowgli’s Brothers$/ }, chapter: { h: /./ }, cap: 40 },
  { slug: 'tom-sawyer', pg: 74, title: 'The Adventures of Tom Sawyer', lvl: 'B2', by: 'Mark Twain', il: 'True W. Williams', from: { h: /^CHAPTER I$/ }, chapter: { h: /^CHAPTER / }, cap: 40 },
  { slug: 'treasure-island', pg: 120, title: 'Treasure Island', lvl: 'C1', by: 'Robert Louis Stevenson', il: 'Louis Rhead', from: { h: /^PART ONE/ }, chapter: { h: /^(PART |[IVXL]+ )/ }, cap: 40 },
  { slug: 'robinson-crusoe', pg: 6936, title: 'Robinson Crusoe (in Words of One Syllable)', lvl: 'A2', by: 'Daniel Defoe (uyarlayan: Mary Godolphin)', from: { h: /^IN WORDS OF ONE SYLLABLE\.$/ } },
  { slug: 'peter-pan', pg: 26654, title: 'Peter and Wendy (Peter Pan)', lvl: 'B2', by: 'J. M. Barrie', il: 'F. D. Bedford', coverSrc: 'images/icover.jpg', from: { h: /^CHAPTER I$/, lvl: 2 }, chapter: { h: /^CHAPTER [IVXL]+$/, lvl: 2 } },
  { slug: 'secret-garden', pg: 17396, title: 'The Secret Garden', lvl: 'B1', by: 'Frances Hodgson Burnett', il: 'Maria Louise Kirk', coverSrc: 'images/cover.jpg', from: { h: /^CHAPTER I$/, lvl: 2 }, chapter: { h: /^CHAPTER [IVXL]+$/, lvl: 2 } },
  { slug: 'five-children-and-it', pg: 17314, title: 'Five Children and It', lvl: 'B1', by: 'E. Nesbit', il: 'H. R. Millar', from: { h: /^CHAPTER I$/, lvl: 2 }, chapter: { h: /^CHAPTER [IVXL]+/, lvl: 2 } },
  { slug: 'princess-and-goblin', pg: 34339, title: 'The Princess and the Goblin', lvl: 'B2', by: 'George MacDonald', il: 'Jessie Willcox Smith', coverSrc: 'images/coverpage.jpg', from: { h: /^CHAPTER I$/ }, chapter: { h: /^CHAPTER [IVXL]+$/ } },
  { slug: 'swiss-family-robinson', pg: 11703, title: 'The Swiss Family Robinson', lvl: 'B2', by: 'Johann David Wyss', il: 'John Gilbert', from: { h: /^CHAPTER I\.$/ }, to: { p: /^Christmas PRESENTS AND GIFT-BOOKS/ }, chapter: { h: /^(CHAPTER [IVXL]+\.|CONCLUSION\.|POSTSCRIPT.*)$/ } },

  // Dünya klasikleri
  { slug: 'don-quixote-1', pg: 5921, title: 'Don Quixote, Volume I', lvl: 'C1', by: 'Miguel de Cervantes', il: 'Gustave Doré', tr: 'John Ormsby', col: 'Don Quixote', coverSrc: 'images/cover.jpg', from: { h: /^CHAPTER I\.$/ }, chapter: { h: /^CHAPTER [IVXLC]+\.?$/ }, cap: 60 },
  { slug: 'don-quixote-2', pg: 5946, title: 'Don Quixote, Volume II', lvl: 'C1', by: 'Miguel de Cervantes', il: 'Gustave Doré', tr: 'John Ormsby', col: 'Don Quixote', coverSrc: 'images/cover.jpg', from: { h: /^CHAPTER I\.$/ }, chapter: { h: /^CHAPTER [IVXLC]+\.?$/ }, cap: 60 },
  { slug: 'gullivers-travels', pg: 17157, title: 'Gulliver’s Travels (Lilliput and Brobdingnag)', lvl: 'B2', by: 'Jonathan Swift', il: '1900 D. C. Heath baskısı', coverSrc: 'images/cover.jpg', from: { h: /^PART I\.$/ }, to: { h: /^NOTE\.$/ }, chapter: { h: /^(PART [IV]+\.|CHAPTER [IVX]+\.?)$/ } },
  { slug: 'robin-hood', pg: 28700, title: 'Robin Hood', lvl: 'B2', by: 'Paul Creswick', il: 'N. C. Wyeth', coverSrc: 'images/imgcover.jpg', from: { h: /^CHAPTER I$/ }, chapter: { h: /^(CHAPTER [IVXL]+|EPILOGUE)$/ } },
  { slug: 'king-arthur', pg: 12753, title: 'The Legends of King Arthur and His Knights', lvl: 'C1', by: 'James Knowles (Malory’den)', il: 'Lancelot Speed', from: { h: /^CHAPTER I$/ }, chapter: { h: /^CHAPTER [IVXL]+$/ } },
  { slug: 'tales-from-shakespeare', pg: 20657, title: 'Tales from Shakespeare', lvl: 'B2', by: 'Charles ve Mary Lamb', il: 'Arthur Rackham', from: { imgAlt: /^THE TEMPEST$/ },
    chapter: { imgAlt: /^(THE TEMPEST|A MIDSUMMER NIGHT'S DREAM|THE WINTER'S TALE|MUCH ADO ABOUT NOTHING|AS YOU LIKE IT|THE TWO GENTLEMEN OF VERONA|THE MERCHANT OF VENICE\.?|CYMBELINE|KING LEAR|MACBETH|ALL'S WELL THAT ENDS WELL|THE TAMING OF THE SHREW|THE COMEDY OF ERRORS|MEASURE FOR MEASURE|TWELFTH NIGHT OR WHAT YOU WILL|TIMON OF ATHENS|ROMEO AND JULIET|HAMLET, PRINCE OF DENMARK|OTHELLO|PERICLES, PRINCE OF TYRE)$/ } },
  { slug: 'christmas-carol', pg: 24022, title: 'A Christmas Carol', lvl: 'B2', by: 'Charles Dickens', il: 'Arthur Rackham', from: { h: /^STAVE ONE$/ }, chapter: { h: /^STAVE / } },
  { slug: 'pride-and-prejudice', pg: 1342, title: 'Pride and Prejudice', lvl: 'C1', by: 'Jane Austen', il: 'Hugh Thomson', coverSrc: 'images/cover.jpg', from: { h: /^Chapter I\.$/i }, to: { p: /^Chiswick PRESS/ }, chapter: { h: /^CHAPTER [IVXL]+\.?$/i }, cap: 50 },
  { slug: 'twenty-thousand-leagues', pg: 164, title: 'Twenty Thousand Leagues under the Sea', lvl: 'B2', by: 'Jules Verne', il: 'eski baskı gravürleri', from: { h: /^PART ONE$/ }, chapter: { h: /^(PART \w+|CHAPTER [IVXL]+ .*)$/ } },
  { slug: 'around-the-world', pg: 103, title: 'Around the World in Eighty Days', lvl: 'B2', by: 'Jules Verne', tr: 'George Makepeace Towle', coverSrc: 'images/cover.jpg', from: { h: /^CHAPTER I\. / }, chapter: { h: /^CHAPTER [IVXL]+\. / } },
  { slug: 'sherlock-holmes', pg: 1661, title: 'The Adventures of Sherlock Holmes', lvl: 'B2', by: 'Arthur Conan Doyle', coverSrc: 'images/cover.jpg', from: { h: /^I\. A SCANDAL IN BOHEMIA$/ }, chapter: { h: /^[IVX]+\. /, lvl: 2 } },
  { slug: 'call-of-the-wild', pg: 215, title: 'The Call of the Wild', lvl: 'B2', by: 'Jack London', coverSrc: 'images/cover.jpg', from: { h: /^Chapter I\./ }, chapter: { h: /^Chapter [IVX]+\./ } },
  { slug: 'time-machine', pg: 35, title: 'The Time Machine', lvl: 'B2', by: 'H. G. Wells', coverSrc: 'images/cover.jpg', from: { h: /^I\. Introduction$/ }, chapter: { h: /./, lvl: 2 } },
  { slug: 'jekyll-and-hyde', pg: 43, title: 'The Strange Case of Dr Jekyll and Mr Hyde', lvl: 'C1', by: 'Robert Louis Stevenson', from: { h: /^STORY OF THE DOOR$/ }, chapter: { h: /./, lvl: 2 } },
  { slug: 'frankenstein', pg: 84, title: 'Frankenstein', lvl: 'C1', by: 'Mary Shelley', from: { h: /^Letter 1$/ }, chapter: { h: /^(Letter|Chapter) \d+$/ } },

  // Binbir Gece (Andrew Lang'in seçkisi)
  { slug: 'sindbad', pg: 128, title: 'The Seven Voyages of Sindbad the Sailor', lvl: 'B1', by: 'Binbir Gece Masalları (derleyen: Andrew Lang)', col: 'Binbir Gece Masalları', from: { h: /^The Seven Voyages of Sindbad the Sailor$/ }, to: { h: /^The Little Hunchback$/ }, chapter: { h: /./, lvl: 3 } },
  { slug: 'aladdin', pg: 128, title: 'Aladdin and the Wonderful Lamp', lvl: 'B1', by: 'Binbir Gece Masalları (derleyen: Andrew Lang)', col: 'Binbir Gece Masalları', from: { h: /^Aladdin and the Wonderful Lamp$/ }, to: { h: /./, lvl: 3 } },

  // Aynı eserin farklı seviyelerdeki baskıları (kısaltılmış / çocuklar için yeniden anlatılmış / orijinal)
  { slug: 'nursery-alice', pg: 55040, title: 'The Nursery “Alice”', lvl: 'A1', by: 'Lewis Carroll', il: 'John Tenniel, E. Gertrude Thomson', grp: 'pic', from: { h: /^I\. THE WHITE RABBIT\.$/ }, to: { h: /^AN EASTER GREETING/ }, chapter: { h: /^[IVX]+\. /, lvl: 2 } },
  { slug: 'swiss-family-one-syllable', pg: 6692, title: 'The Swiss Family Robinson (in Words of One Syllable)', lvl: 'A2', by: 'Johann David Wyss (uyarlayan: Mary Godolphin)', grp: 'novel', noImg: true, from: { h: /^CHAPTER I\.$/ }, chapter: { h: /^CHAPTER [IVXL]+\.$/ } },
  { slug: 'robinson-crusoe-told', pg: 67907, title: 'Robinson Crusoe, Told to the Children', lvl: 'B1', by: 'Daniel Defoe (yeniden anlatan: John Lang)', grp: 'novel', noImg: true, from: { h: /^CHAPTER I HOW ROBINSON/ }, to: { p: /^Edinburgh: Printed/ }, chapter: { h: /^CHAPTER [IVXL]+ / } },
  { slug: 'robinson-crusoe-original', pg: 521, title: 'Robinson Crusoe (orijinal metin)', lvl: 'C1', by: 'Daniel Defoe', grp: 'novel', noImg: true, from: { h: /^CHAPTER I\. START IN LIFE$/ }, chapter: { h: /^CHAPTER [IVXL]+\. / } },
  { slug: 'black-beauty-original', pg: 271, title: 'Black Beauty (orijinal metin)', lvl: 'B2', by: 'Anna Sewell', grp: 'novel', noImg: true, from: { h: /^01 My Early Home$/ }, chapter: { h: /^(\d\d [A-Z]|Part [IV]+$)/ } },
  { slug: 'gullivers-travels-original', pg: 829, title: 'Gulliver’s Travels (orijinal metin)', lvl: 'C1', by: 'Jonathan Swift', grp: 'world', noImg: true, from: { h: /^PART I\. A VOYAGE TO LILLIPUT\.$/ }, to: { h: /^FOOTNOTES:$/ }, chapter: { h: /^(PART [IV]+\.|CHAPTER [IVXL]+\.)/ } },
  { slug: 'don-quixote-parry', pg: 55106, title: 'Don Quixote of the Mancha (Retold by Judge Parry)', lvl: 'B2', by: 'Miguel de Cervantes (yeniden anlatan: Edward Abbott Parry)', il: 'Walter Crane', col: 'Don Quixote', grp: 'world', from: { h: /^CHAPTER I An Introduction/ }, chapter: { h: /^CHAPTER [IVXL]+ / }, cap: 30 },
  { slug: 'robin-hood-pyle', pg: 10148, title: 'The Merry Adventures of Robin Hood', lvl: 'C1', by: 'Howard Pyle', il: 'Howard Pyle', grp: 'world', from: { h: /^PROLOGUE$/ }, chapter: { h: /./, lvl: 2 } },
  { slug: 'king-arthur-cutler', pg: 22053, title: 'Stories of King Arthur and His Knights', lvl: 'B1', by: 'Thomas Malory (yeniden anlatan: U. Waldo Cutler)', grp: 'world', noImg: true, from: { h: /^CHAPTER I$/, lvl: 3 }, chapter: { h: /^CHAPTER [IVXL]+$/ } },
  { slug: 'adventures-of-ulysses', pg: 7768, title: 'The Adventures of Ulysses', lvl: 'B2', by: 'Homeros (yeniden anlatan: Charles Lamb)', grp: 'world', noImg: true, from: { h: /^CHAPTER ONE$/, lvl: 2 }, chapter: { h: /^CHAPTER [A-Z]+$/, lvl: 2 } },
  { slug: 'odyssey-butler', pg: 1727, title: 'The Odyssey', lvl: 'C1', by: 'Homeros', tr: 'Samuel Butler', grp: 'world', noImg: true, from: { h: /^BOOK I$/ }, to: { h: /^FOOTNOTES:$/ }, chapter: { h: /^BOOK [IVXL]+$/ } },

  // Resimsiz klasikler (kapakları ayrıca tasarlanır)
  { slug: 'fifty-famous-stories', pg: 18442, title: 'Fifty Famous Stories Retold', lvl: 'A2', by: 'James Baldwin', grp: 'tale', noImg: true, dehyphen: true, from: { h: /^KING ALFRED AND THE CAKES\.$/ }, chapter: { h: /./, lvl: 2 } },
  { slug: 'old-greek-stories', pg: 11582, title: 'Old Greek Stories', lvl: 'B1', by: 'James Baldwin', grp: 'tale', noImg: true, from: { h: /^JUPITER AND HIS MIGHTY COMPANY\.$/ }, chapter: { h: /./, lvl: 2 } },
  { slug: 'little-princess', pg: 146, title: 'A Little Princess', lvl: 'B1', by: 'Frances Hodgson Burnett', grp: 'novel', noImg: true, from: { h: /^1$/, lvl: 3 }, chapter: { h: /^\d+$/, lvl: 3 } },
  { slug: 'railway-children', pg: 1874, title: 'The Railway Children', lvl: 'B1', by: 'E. Nesbit', grp: 'novel', noImg: true, from: { h: /^Chapter I\. / }, chapter: { h: /^Chapter [IVXL]+\. / } },
  { slug: 'pollyanna', pg: 1450, title: 'Pollyanna', lvl: 'B1', by: 'Eleanor H. Porter', grp: 'novel', noImg: true, from: { h: /^CHAPTER I\. MISS POLLY$/ }, chapter: { h: /^CHAPTER [IVXL]+\. / } },
  { slug: 'canterville-ghost', pg: 14522, title: 'The Canterville Ghost', lvl: 'B1', by: 'Oscar Wilde', il: 'Wallace Goldsmith', grp: 'world', from: { h: /^I$/, lvl: 2 }, chapter: { h: /^[IVX]+$/, lvl: 2 } },
  { slug: 'anne-of-green-gables', pg: 45, title: 'Anne of Green Gables', lvl: 'B2', by: 'L. M. Montgomery', grp: 'novel', noImg: true, from: { h: /^CHAPTER I\. Mrs\. Rachel/ }, chapter: { h: /^CHAPTER [IVXL]+\. / } },
  { slug: 'little-women', pg: 514, title: 'Little Women', lvl: 'B2', by: 'Louisa May Alcott', grp: 'novel', noImg: true, from: { h: /^PART 1$/ }, chapter: { h: /^(PART \d|CHAPTER [A-Z-]+ )/ } },
  { slug: 'wind-in-the-willows', pg: 289, title: 'The Wind in the Willows', lvl: 'B2', by: 'Kenneth Grahame', grp: 'novel', noImg: true, from: { h: /^I\. THE RIVER BANK$/ }, chapter: { h: /^[IVX]+\. / } },
  { slug: 'hound-of-the-baskervilles', pg: 2852, title: 'The Hound of the Baskervilles', lvl: 'B2', by: 'Arthur Conan Doyle', col: 'Sherlock Holmes', grp: 'world', noImg: true, from: { h: /^Chapter 1\. / }, chapter: { h: /^Chapter \d+\. / } },
  { slug: 'war-of-the-worlds', pg: 36, title: 'The War of the Worlds', lvl: 'B2', by: 'H. G. Wells', grp: 'world', noImg: true, from: { h: /^BOOK ONE / }, chapter: { h: /^(BOOK \w+ |[IVX]+\. )/ } },
  { slug: 'white-fang', pg: 910, title: 'White Fang', lvl: 'B2', by: 'Jack London', grp: 'world', noImg: true, from: { h: /^PART I$/ }, chapter: { h: /^(PART [IV]+$|CHAPTER [IVX]+ )/ } },
  { slug: 'four-million', pg: 2776, title: 'The Four Million (The Gift of the Magi and Other Stories)', lvl: 'B2', by: 'O. Henry', grp: 'world', noImg: true, from: { h: /^TOBIN’S PALM$/ }, chapter: { h: /./, lvl: 2 } },
  { slug: 'jane-eyre', pg: 1260, title: 'Jane Eyre', lvl: 'C1', by: 'Charlotte Brontë', il: 'F. H. Townsend', grp: 'world', from: { h: /^CHAPTER I$/ }, chapter: { h: /^CHAPTER [IVXL]+/ } },
  { slug: 'great-expectations', pg: 1400, title: 'Great Expectations', lvl: 'C1', by: 'Charles Dickens', grp: 'world', noImg: true, from: { h: /^Chapter I\.$/ }, chapter: { h: /^Chapter [IVXL]+\.$/ } },
  { slug: 'oliver-twist', pg: 730, title: 'Oliver Twist', lvl: 'C1', by: 'Charles Dickens', grp: 'world', noImg: true, from: { h: /^CHAPTER I\. TREATS/ }, chapter: { h: /^CHAPTER [IVXL]+\. / } },
  { slug: 'dracula', pg: 345, title: 'Dracula', lvl: 'C1', by: 'Bram Stoker', grp: 'world', noImg: true, from: { h: /^CHAPTER I JONATHAN/ }, to: { h: /^NOTE$/ }, chapter: { h: /^CHAPTER [IVXL]+\b/ } },
  { slug: 'dorian-gray', pg: 174, title: 'The Picture of Dorian Gray', lvl: 'C1', by: 'Oscar Wilde', grp: 'world', noImg: true, from: { h: /^THE PREFACE$/ }, chapter: { h: /^(THE PREFACE|CHAPTER [IVXL]+\.)$/ } },
];

// Aynı eserin farklı seviyedeki baskıları: kitap sayfasında "Diğer seviyeler" olarak birbirine bağlanır
const WORKS: Record<string, string[]> = {
  alice: ['nursery-alice', 'alice'],
  'robinson-crusoe': ['robinson-crusoe', 'robinson-crusoe-told', 'robinson-crusoe-original'],
  'swiss-family-robinson': ['swiss-family-one-syllable', 'swiss-family-robinson'],
  'black-beauty': ['black-beauty', 'black-beauty-original'],
  'gullivers-travels': ['gullivers-travels', 'gullivers-travels-original'],
  'don-quixote': ['don-quixote-parry', 'don-quixote-1', 'don-quixote-2'],
  'robin-hood': ['robin-hood', 'robin-hood-pyle'],
  'king-arthur': ['king-arthur-cutler', 'king-arthur'],
  odyssey: ['adventures-of-ulysses', 'odyssey-butler'],
};
const workOf = (slug: string) => Object.entries(WORKS).find(([, list]) => list.includes(slug))?.[0];

// kütüphane rafı: resimli kitap, masal, çocuk klasiği ya da dünya klasiği
const NOVELS = new Set(['wizard-of-oz', 'black-beauty', 'alice', 'jungle-book', 'tom-sawyer', 'treasure-island', 'robinson-crusoe', 'peter-pan', 'secret-garden', 'five-children-and-it', 'princess-and-goblin', 'swiss-family-robinson']);
const WORLD = new Set(['don-quixote-1', 'don-quixote-2', 'gullivers-travels', 'robin-hood', 'king-arthur', 'tales-from-shakespeare', 'christmas-carol', 'pride-and-prejudice', 'twenty-thousand-leagues', 'around-the-world', 'sherlock-holmes', 'call-of-the-wild', 'time-machine', 'jekyll-and-hyde', 'frankenstein']);
const grpOf = (s: Spec) =>
  s.grp ?? (NOVELS.has(s.slug) ? 'novel' : WORLD.has(s.slug) ? 'world' : s.col && s.col !== 'Beatrix Potter' ? 'tale' : 'pic');

// ---------- İndirme ----------
function ensureRaw(pg: number): string {
  const dir = join(RAW, String(pg));
  if (!existsSync(dir)) {
    mkdirSync(RAW, { recursive: true });
    const zip = join(RAW, `${pg}.zip`);
    if (!existsSync(zip)) {
      console.log(`indiriliyor: ${pg}`);
      execFileSync('curl', ['-sSfL', '-A', 'kitapla-ingilizce-build/1.0', '-o', zip, `https://www.gutenberg.org/cache/epub/${pg}/pg${pg}-h.zip`]);
    }
    mkdirSync(dir);
    execFileSync(process.platform === 'win32' ? 'C:/Windows/System32/tar.exe' : 'tar', ['-xf', zip, '-C', dir]);
  }
  return dir;
}

// ---------- HTML → bloklar ----------
type Block =
  | { k: 'h'; lvl: number; text: string }
  | { k: 'p'; text: string }
  | { k: 'img'; src: string; alt: string; cap?: string; deco?: boolean };

const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TABLE', 'TR', 'TD', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'SECTION', 'CENTER', 'DL', 'DD', 'DT', 'PRE', 'HR']);
const SKIP_CLASS = /pagenum|pg-boilerplate|footnote|tnote|transnote|toc|noprint/i;
const DECO = /dropcap|drop-img|initial|ornament|deco|tailpiece/i;

function cls(el: HTMLElement) {
  return el.getAttribute('class') ?? '';
}
function textOf(node: Node): string {
  // kaynak dosyadaki satır kırılımları boşluktur; yalnızca <br> gerçek satır sonudur
  if (node.nodeType === NodeType.TEXT_NODE) return (node as TextNode).text.replace(/\s+/g, ' ');
  if (node.nodeType !== NodeType.ELEMENT_NODE) return '';
  const el = node as HTMLElement;
  if (el.tagName === 'BR') return '\n';
  if (el.tagName === 'IMG' || SKIP_CLASS.test(cls(el))) return '';
  return el.childNodes.map(textOf).join('');
}
function clean(text: string) {
  return text
    .replace(/\[(?:Illustration|Pg \d+|\d+)[^\]]*\]/gi, '')
    .split('\n')
    .map((l) => l.replace(/[ \t ]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
    .trim();
}

function extract(html: string, drops: Record<string, string> = {}): Block[] {
  const doc = parse(html, { blockTextElements: { script: false, style: false, pre: true } });
  const body = doc.querySelector('body') ?? doc;
  const out: Block[] = [];

  // süslü ilk harf resmi (alt="T") → sonraki paragrafın başına eklenecek harf
  let dropLetter = '';
  /** resmi ekler; gerçek bir resimse (süs ya da ilk harf değilse) true döner */
  const pushImg = (img: HTMLElement, deco: boolean) => {
    // küçük resim büyük sürüme bağlıysa büyüğünü kullan
    const href = img.parentNode?.tagName === 'A' ? img.parentNode.getAttribute('href') : undefined;
    const src = href && /\.(jpe?g|png|gif)$/i.test(href) ? href : img.getAttribute('src');
    const alt = (img.getAttribute('alt') ?? '').trim();
    // (Kipling'de "HEAR" gibi bütün bir kelime de resim olabiliyor)
    const letter =
      (src && drops[src]) || (/^[“"‘']?[A-Z]{1,6}$/.test(alt) ? alt : '') || (alt.match(/^Drop Ca(?:se|p)s? ([A-Z])$/i)?.[1] ?? '');
    if (letter) dropLetter = letter;
    const isDeco = deco || !!letter || DECO.test(cls(img)) || DECO.test(cls(img.parentNode)) || DECO.test(src ?? '');
    if (src) out.push({ k: 'img', src, alt, deco: isDeco });
    return !!src && !isDeco;
  };
  const caption = (text: string) => {
    const last = out[out.length - 1];
    if (last?.k === 'img' && text) last.cap = last.cap ? `${last.cap} ${text}` : text;
  };
  const pushPara = (raw: string, verse: boolean) => {
    let text = verse ? raw : raw.replace(/\n/g, ' ');
    if (dropLetter.replace(/\W/g, '').length > 1) {
      // bütün kelime: "HEAR" + "and attend" → "HEAR and attend"
      if (/^[a-z]/.test(text)) text = `${dropLetter} ${text}`;
    } else if (dropLetter && (/^[a-z]/.test(text) || /^[A-Z]+\b/.test(text))) {
      // tek harf: "T" + "he first" → "The first", "I" + "N the sea" → "IN the sea"
      text = dropLetter + text;
    }
    dropLetter = '';
    // "THERE was once" / "SQUIRE Trelawney" → "There was once" / "Squire Trelawney"
    text = text.replace(/^([“"‘']?)([A-Z])([A-Z’']+)(?=[\s,])/, (m, q, a, rest) => (rest.length > 0 && !/^I$/.test(a + rest) ? q + a + rest.toLowerCase() : m));
    out.push({ k: 'p', text });
  };

  function walk(node: Node, ctx: { fig: boolean; deco: boolean; verse: boolean }) {
    if (node.nodeType !== NodeType.ELEMENT_NODE) {
      return;
    }
    const el = node as HTMLElement;
    const c = cls(el);
    const id = el.getAttribute('id') ?? '';
    if (SKIP_CLASS.test(c) || /pg-header|pg-footer/.test(id) || ['SCRIPT', 'STYLE'].includes(el.tagName)) return;
    const deco = ctx.deco || DECO.test(c);
    const fig = ctx.fig || /^(fig|illus|image|plate|caption)|\bfig|illustration/i.test(c);
    const verse = ctx.verse || /poem|stanza|verse/i.test(c);

    // bazı resimli kitaplar resmi metnin arkasına CSS arka planı olarak koyar
    const bg = (el.getAttribute('style') ?? '').match(/background-image:\s*url\(['"]?([^'")]+)['"]?\)/i);
    if (bg) out.push({ k: 'img', src: bg[1], alt: '' });

    if (el.tagName === 'IMG') {
      pushImg(el, deco);
      return;
    }
    if (/^H[1-6]$/.test(el.tagName)) {
      el.querySelectorAll('img').forEach((img) => pushImg(img, deco));
      // başlığın içine konmuş resim altyazısı başlık metnine karışmasın
      el.querySelectorAll('.caption').forEach((capEl) => {
        caption(clean(textOf(capEl)).replace(/\n/g, ' '));
        capEl.remove();
      });
      const text = clean(textOf(el)).replace(/\n/g, ' ');
      if (text) out.push({ k: 'h', lvl: Number(el.tagName[1]), text });
      return;
    }
    if (/caption/i.test(c)) return caption(clean(textOf(el)).replace(/\n/g, ' '));

    const hasBlockChild = el.childNodes.some(
      (ch) => ch.nodeType === NodeType.ELEMENT_NODE && BLOCK_TAGS.has((ch as HTMLElement).tagName),
    );
    const isLeafBlock = ['P', 'LI', 'DD', 'DT', 'PRE', 'DIV', 'TD', 'BLOCKQUOTE', 'CENTER'].includes(el.tagName) && !hasBlockChild;
    if (isLeafBlock) {
      const withImg = el.querySelectorAll('img').map((img) => pushImg(img, deco)).some(Boolean);
      const text = clean(textOf(el));
      if (!text) return;
      // şekil kutusundaki ya da resimle aynı paragraftaki kısa yazı altyazıdır; uzunsa hikâye metnidir
      if ((fig && wordCount(text) <= 40) || (withImg && wordCount(text) <= 12)) caption(text.replace(/\n/g, ' '));
      else pushPara(text, verse);
      return;
    }
    for (const ch of el.childNodes) walk(ch, { fig, deco, verse });
  }
  walk(body, { fig: false, deco: false, verse: false });
  return out;
}

// ---------- Aralık bulma ----------
function matches(b: Block, m: Marker) {
  if (m.h && !(b.k === 'h' && m.h.test(b.text) && (!m.lvl || b.lvl === m.lvl))) return false;
  if (m.p && !(b.k === 'p' && m.p.test(b.text))) return false;
  if (m.imgAlt && !(b.k === 'img' && m.imgAlt.test(b.alt))) return false;
  if (m.imgSrc && !(b.k === 'img' && m.imgSrc.test(b.src))) return false;
  return !!(m.h || m.p || m.imgAlt || m.imgSrc);
}
function range(blocks: Block[], spec: Spec): [number, number] {
  let seen = 0;
  const start = blocks.findIndex((b) => matches(b, spec.from) && ++seen === (spec.from.nth ?? 1));
  if (start < 0) throw new Error(`${spec.slug}: başlangıç bulunamadı`);
  let end = blocks.length;
  if (spec.to) {
    const rel = blocks.slice(start + 1).findIndex((b) => matches(b, spec.to!) && !(b.k === 'h' && b.text === (blocks[start] as { text?: string }).text));
    if (rel >= 0) end = start + 1 + rel - (spec.to.back ?? 0);
  }
  // dijitalleştirenlerin notları kitaba dahil değil
  const note = blocks.slice(start + 1, end).findIndex((b) => b.k !== 'img' && /^(Transcriber'?s Notes?\b|End of (the )?Project Gutenberg)/i.test(b.text));
  if (note >= 0) end = start + 1 + note;
  return [start - (spec.from.back ?? 0), end];
}

// ---------- Sayfalama ----------
type Img = { s: string; w: number; h: number; c?: string };
type Page = { h?: string; t: string; img?: Img };

const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;
const upperShare = (s: string) => (s.match(/[A-Z]/g)?.length ?? 0) / Math.max(1, s.match(/[A-Za-z]/g)?.length ?? 0);
function titleCase(s: string) {
  let t =
    upperShare(s) >= 0.6
      ? s
          .toLowerCase()
          .replace(/(^|[\s(“"‘—-])([a-z])/g, (_, a, b) => a + b.toUpperCase())
          // küçük kelimeler küçük harf; ama nokta, iki nokta ya da tireden hemen sonra değil
          .replace(/(?<=[^.:—]\s)(Of|The|And|A|An|In|On|To|With|By|For|At|Its|From)\b/g, (w) => w.toLowerCase())
      : s;
  // "CHAPTER I. Mrs. Rachel…" (karışık harfli başlık) → "Chapter I. Mrs. Rachel…"
  t = t.replace(/^(CHAPTER|STAVE|PART|BOOK)\b/, (w) => w[0] + w.slice(1).toLowerCase());
  // Roma rakamları: "Ii. The Red-Headed League" → "II. …", "Chapter iv" → "Chapter IV"
  t = t
    .replace(/^([IVXLCivxlc]+)(?=\.)/, (r) => r.toUpperCase())
    .replace(/\b(Chapter|Stave|Part|Book) ([ivxlc]+)\b/gi, (_, a, r) => `${a} ${r.toUpperCase()}`);
  // "Chapter I. In Which…" / "Chapter I a Shifting Reef" / "Chapter Two a Merry Christmas" → "Chapter … — A …"
  return t.replace(new RegExp(`^((?:Chapter|Stave|Part|Book) ${NUM})\\.?\\s+(?![—(])(\\S)`), (_, a, c) => `${a} — ${c.toUpperCase()}`);
}
const NUM_WORDS = 'One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve|Thirteen|Fourteen|Fifteen|Sixteen|Seventeen|Eighteen|Nineteen|Twenty|Thirty|Forty|Fifty';
const NUM = `(?:[IVXLC]+|\\d+|(?:${NUM_WORDS})(?:-(?:One|Two|Three|Four|Five|Six|Seven|Eight|Nine))?)`;

/** Çocuklar için hecelenmiş kelimeleri birleştirir: "to-geth-er" → "together"; "good-by" gibi bileşikler kalır. */
function dehyphen(text: string): string {
  const known = (w: string) => !!findLemma(w, glossary) || !!cefr[w.toLowerCase()];
  return text.replace(/\b[A-Za-z]+(?:-[A-Za-z]+)+\b/g, (m) => {
    const parts = m.split('-');
    if (known(parts.join(''))) return parts.join('');
    if (parts.every((p) => p.length > 1 && known(p))) return m;
    return parts.join('');
  });
}
/** "Chapter II." → "Chapter II", "Conclusion." → "Conclusion" (Mr./Dr. gibi kısaltmalara dokunmaz) */
const tidyHeading = (h: string) =>
  h.replace(/\b((?:Chapter|Stave|Part|Book) [IVXLC]+)\.(?=\s|$|:)/g, '$1').replace(/(?<!\b(?:Mr|Mrs|Dr|St))\.$/, '');

function splitLong(text: string, max = 170): string[] {
  if (wordCount(text) <= max) return [text];
  const sentences = text.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) ?? [text];
  const parts: string[] = [];
  let cur = '';
  for (const s of sentences) {
    if (cur && wordCount(cur) + wordCount(s) > max) { parts.push(cur.trim()); cur = ''; }
    cur += s;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

/** Kapağı (kitabın orijinal kapağı ya da assets/kapak'taki tasarım) 00.jpg olarak kaydeder. */
async function makeCover(spec: Spec, file: string): Promise<Img> {
  const name = '00.jpg';
  const { data, info } = await sharp(readFileSync(file))
    .flatten({ background: '#ffffff' })
    .resize({ width: 600, height: 800, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 72, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  writeFileSync(join(IMG_DIR, spec.slug, name), data);
  allImages.push(`klasik/${spec.slug}/${name}`);
  return { s: `klasik/${spec.slug}/${name}`, w: info.width, h: info.height };
}

async function build(spec: Spec, blocks: Block[], htmlDir: string, titles: Record<string, string>) {
  const [start, end] = range(blocks, spec);
  let body = blocks.slice(start, end);
  // ilk blok kitabın kendi başlığıysa (ya da başlık resmi) sayfaya eklenmez
  if (body[0]?.k === 'h' && !spec.chapter) body = body.slice(1);

  // resimleri ölç, süs/küçük resimleri ele
  const imgs: { b: Extract<Block, { k: 'img' }>; file: string; w: number; h: number }[] = [];
  // aynı resim (küçük resim + "Full Size" bağlantısı) bir kez alınır
  const seenSrc = new Set<string>();
  for (const b of spec.noImg ? [] : body) {
    if (b.k !== 'img' || b.deco || seenSrc.has(b.src)) continue;
    seenSrc.add(b.src);
    const file = join(htmlDir, decodeURIComponent(b.src));
    if (!existsSync(file)) continue;
    // dosyayı kendimiz okuyoruz: libvips Windows'ta çok sayıda dosyayı açık bırakabiliyor
    const meta = await sharp(readFileSync(file)).metadata();
    if ((meta.width ?? 0) < 180 || (meta.height ?? 0) < 140) continue;
    if (spec.chapter?.imgAlt?.test(b.alt) || /-title\./.test(b.src)) continue; // bölüm/başlık süsleri
    imgs.push({ b, file, w: meta.width!, h: meta.height! });
  }
  const cap = spec.cap ?? 40;
  const keep = new Set(
    imgs.length <= cap ? imgs.map((x) => x.b) : Array.from({ length: cap }, (_, i) => imgs[Math.round((i * (imgs.length - 1)) / (cap - 1))].b),
  );

  const pages: Page[] = [];
  let cur: { h?: string; paras: string[]; img?: Img; imgFile?: string } = { paras: [] };
  const curWords = () => wordCount(cur.paras.join(' '));
  const flush = () => {
    if (cur.paras.length || cur.img) pages.push({ ...(cur.h ? { h: cur.h } : {}), t: cur.paras.join('\n\n'), ...(cur.img ? { img: cur.img } : {}) });
    cur = { paras: [] };
  };
  let n = 0;
  // cümle bitmeden gelen resim, cümle tamamlanınca yerleştirilir
  let pending: Img | undefined;
  const unfinished = () => {
    const last = cur.paras.at(-1);
    return !!last && !/[.!?:;”"’)—]$/.test(last) && !last.includes('\n');
  };
  const placeImg = (img: Img) => {
    if (cur.img || curWords() >= 25) flush();
    cur.img = img;
  };

  for (let i = 0; i < body.length; i++) {
    const b = body[i];
    const isChapter = spec.chapter && matches(b, spec.chapter);
    if (isChapter || (b.k === 'h' && !spec.chapter)) {
      let heading = titleCase(b.k === 'img' ? b.alt : b.text);
      // yalnızca numaradan oluşan bölüm başlıkları: "2" / "Iii" → "Chapter 2" / "Chapter III"
      if (/^(\d+|[IVXLC]+)\.?$/i.test(heading)) heading = `Chapter ${heading.replace(/\.$/, '').toUpperCase()}`;
      // içindekilerden bölüm adı: "Chapter I" → "Chapter I — The Cyclone"
      const roman = heading.match(/^Chapter ([IVXL]+)$/)?.[1];
      const byTitle = Object.entries(titles).find(([, t]) => t.toLowerCase() === heading.toLowerCase());
      if (roman && titles[roman]) heading = `Chapter ${roman} — ${titles[roman]}`;
      else if (byTitle) heading = `Chapter ${byTitle[0]} — ${byTitle[1]}`;
      // "CHAPTER I" + kısa başlık satırı → tek başlık. Başlık etiketindeki alt başlık uzun olabilir;
      // paragraf olarak yazılmışsa noktalama işaretiyle bitmiyorsa alt başlıktır.
      const next = body[i + 1];
      const subMax =
        next?.k === 'h' ? 40 : next?.k === 'p' ? (upperShare(next.text) >= 0.6 ? 16 : /[^\p{L}\p{N}]$/u.test(next.text) ? 9 : 25) : 0;
      if (
        /^(CHAPTER|STAVE|PART|BOOK)\b|^[IVXL]+\.?$/i.test(heading) &&
        !heading.includes('—') &&
        next && (next.k === 'h' || next.k === 'p') &&
        !(spec.chapter && matches(next, spec.chapter)) &&
        wordCount(next.text) <= subMax &&
        !/[,;:]$/.test(next.text) &&
        (next.k === 'h' || !(/\.["”’]*$/.test(next.text) && wordCount(next.text) > 6))
      ) {
        // "A — B — C" biçimindeki uzun alt başlıkların yalnızca ilk parçası
        heading = `${heading} — ${titleCase(next.text.split(' — ')[0].replace(/\.$/, ''))}`;
        i++;
      }
      heading = tidyHeading(heading);
      if (pending) placeImg(pending);
      pending = undefined;
      // içeriksiz kalan başlık (ör. "Part I — A Voyage to Lilliput") sonraki bölüm başlığına eklenir
      if (cur.h && !cur.paras.length && !cur.img) heading = `${cur.h}: ${heading}`;
      flush();
      cur.h = heading;
      continue;
    }
    if (b.k === 'h') continue; // alt başlıklar (ör. bölüm içi süs başlıkları)
    if (b.k === 'img') {
      if (!keep.has(b)) continue;
      const meta = imgs.find((x) => x.b === b)!;
      n++;
      const name = `${String(n).padStart(2, '0')}.jpg`;
      const { data, info } = await sharp(readFileSync(meta.file))
        .flatten({ background: '#ffffff' })
        .resize({ width: 720, height: 900, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 68, mozjpeg: true })
        .toBuffer({ resolveWithObject: true });
      writeFileSync(join(IMG_DIR, spec.slug, name), data);
      allImages.push(`klasik/${spec.slug}/${name}`);
      const img: Img = { s: `klasik/${spec.slug}/${name}`, w: info.width, h: info.height, ...(b.cap ? { c: clean(b.cap) } : {}) };
      if (pending) placeImg(pending);
      pending = undefined;
      if (unfinished()) pending = img;
      else placeImg(img);
      continue;
    }
    if (/^(the end|finis)\.?$/i.test(b.text)) continue;
    let text = b.text;
    for (const [re, to] of spec.fixes ?? []) text = text.replace(re, to);
    if (spec.dehyphen) text = dehyphen(text);
    if (unfinished()) {
      // resimli kitaplarda cümleler kelime kelime ayrı paragraflara bölünmüş olabilir: birleştir
      cur.paras[cur.paras.length - 1] += ` ${text}`;
    } else {
      for (const part of splitLong(text)) {
        if (curWords() >= 60 && curWords() + wordCount(part) > 170) flush();
        cur.paras.push(part);
      }
    }
    if (pending && !unfinished()) {
      placeImg(pending);
      pending = undefined;
    }
  }
  if (pending) placeImg(pending);
  flush();
  return pages.filter((p) => p.t || p.img);
}

// ---------- Kelime bilgisi ----------
const glossary: Record<string, string> = JSON.parse(readFileSync(join(root, 'src/data/glossary.json'), 'utf8'));
const cefr: Record<string, string> = JSON.parse(readFileSync(join(root, 'src/data/cefr.json'), 'utf8'));
const RANK: Record<string, number> = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
const missing = new Map<string, { n: number; cap: number; books: Set<string> }>();
const five = new Map<string, number>();
function countFive(text: string) {
  for (const m of text.toLowerCase().matchAll(/[a-z]+/g)) if (m[0].length === 5) five.set(m[0], (five.get(m[0]) ?? 0) + 1);
}

function wordStats(spec: Spec, pages: Page[]) {
  const counts = new Map<string, number>();
  let tokens = 0, hit = 0;
  for (const p of pages) {
    for (const part of splitWords(`${p.t}`)) {
      if (!part.isWord) continue;
      tokens++;
      const lemma = findLemma(part.text, glossary);
      if (lemma) { hit++; counts.set(lemma, (counts.get(lemma) ?? 0) + 1); continue; }
      const cands = lemmaCandidates(part.text);
      const key = cands.find((c) => cefr[c]) ?? cands[0] ?? part.text.toLowerCase();
      const m = missing.get(key) ?? { n: 0, cap: 0, books: new Set<string>() };
      m.n++; if (/^[A-Z]/.test(part.text)) m.cap++; m.books.add(spec.slug);
      missing.set(key, m);
    }
  }
  const pre = [...counts.entries()]
    .filter(([l, n]) => n >= 2 && !!cefr[l] && RANK[cefr[l]] > RANK[spec.lvl] && l.length > 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([l]) => l);
  return { tokens, coverage: tokens ? hit / tokens : 0, pre };
}

// ---------- Ana akış ----------
// --dump <pg> [n]: kitabın ilk n bloğunu yazar (başlangıç işaretlerini bulmak için)
const dumpAt = process.argv.indexOf('--dump');
if (dumpAt > 0) {
  const dir = ensureRaw(Number(process.argv[dumpAt + 1]));
  const f = (readdirSync(dir, { recursive: true }) as string[]).find((x) => /\.html?$/.test(x))!;
  const blocks = extract(readFileSync(join(dir, f), 'utf8')).slice(0, Number(process.argv[dumpAt + 2] ?? 60));
  blocks.forEach((b, i) =>
    console.log(
      i,
      b.k === 'img'
        ? `img ${b.src} alt=${b.alt} cap=${b.cap ?? ''}${b.deco ? ' (süs)' : ''}`
        : `${b.k === 'h' ? `h${b.lvl}` : 'p'} ${b.text.slice(0, 90).replace(/\n/g, ' / ')}`,
    ),
  );
  process.exit(0);
}
// --heads <pg>...: kitapların başlıklarını ve resim sayısını yazar (bölüm işaretlerini bulmak için)
const headsAt = process.argv.indexOf('--heads');
if (headsAt > 0) {
  for (const pg of process.argv.slice(headsAt + 1).map(Number)) {
    const dir = ensureRaw(pg);
    const f = (readdirSync(dir, { recursive: true }) as string[]).find((x) => /\.html?$/.test(x))!;
    const blocks = extract(readFileSync(join(dir, f), 'utf8'));
    const heads = blocks.map((b, i) => [b, i] as const).filter(([b]) => b.k === 'h');
    const imgs = blocks.filter((b) => b.k === 'img' && !b.deco).length;
    console.log(`=== ${pg}: ${blocks.length} blok, ${heads.length} başlık, ${imgs} resim`);
    for (const [b, i] of heads.slice(0, 14)) {
      const next = blocks[i + 1];
      console.log(`  ${i} h${(b as { lvl: number }).lvl} ${(b as { text: string }).text.slice(0, 70)}  →  ${next?.k === 'p' ? next.text.slice(0, 50).replace(/\n/g, ' / ') : next?.k}`);
    }
    if (heads.length > 14) console.log(`  … son: ${heads.slice(-3).map(([b, i]) => `${i} h${(b as { lvl: number }).lvl} ${(b as { text: string }).text.slice(0, 40)}`).join(' | ')}`);
  }
  process.exit(0);
}
rmSync(IMG_DIR, { recursive: true, force: true });
rmSync(DATA_DIR, { recursive: true, force: true });
mkdirSync(DATA_DIR, { recursive: true });

const cache = new Map<number, { html: string; blocks: Block[]; htmlDir: string }>();
const meta: Record<string, unknown>[] = [];
for (const spec of SPECS) {
  if (!cache.has(spec.pg)) {
    const dir = ensureRaw(spec.pg);
    const htmlFile = (readdirSync(dir, { recursive: true }) as string[]).find((f) => /\.html?$/.test(f))!;
    const html = readFileSync(join(dir, htmlFile), 'utf8');
    cache.set(spec.pg, { html, blocks: extract(html, spec.drops), htmlDir: dirname(join(dir, htmlFile)) });
  }
  const { html, blocks, htmlDir } = cache.get(spec.pg)!;
  const titles = Object.fromEntries([...(spec.toc ? html.matchAll(spec.toc) : [])].map((m) => [m[1], titleCase(m[2].trim())]));
  mkdirSync(join(IMG_DIR, spec.slug), { recursive: true });
  const pages = await build(spec, blocks, htmlDir, titles);
  const stats = wordStats(spec, pages);
  pages.forEach((p) => countFive(p.t));
  const designed = join(COVER_DIR, `${spec.slug}.jpg`);
  const cover =
    (spec.coverSrc && (await makeCover(spec, join(htmlDir, spec.coverSrc)))) ||
    (existsSync(designed) && (await makeCover(spec, designed))) ||
    pages.find((p) => p.img)?.img;
  writeFileSync(join(DATA_DIR, `${spec.slug}.book`), JSON.stringify(pages));
  const work = workOf(spec.slug);
  meta.push({
    id: `k-${spec.slug}`, t: spec.title, lvl: spec.lvl, src: 'gutenberg', w: stats.tokens, p: pages.length,
    by: spec.by, ...(spec.il ? { il: spec.il } : {}), ...(spec.tr ? { tr: spec.tr } : {}), lic: 'Kamu malı',
    url: `https://www.gutenberg.org/ebooks/${spec.pg}`, pre: stats.pre, cls: 1, grp: grpOf(spec),
    ...(spec.col ? { col: spec.col } : {}), ...(cover ? { cover: { s: cover.s, w: cover.w, h: cover.h } } : {}),
    ...(work ? { work } : {}),
  });
  console.log(`${spec.slug.padEnd(26)} ${spec.lvl} ${String(pages.length).padStart(4)} sayfa ${String(stats.tokens).padStart(6)} kelime ${String(pages.filter((p) => p.img).length).padStart(3)} resim  sözlük %${(stats.coverage * 100).toFixed(1)}`);
}

writeFileSync(join(root, 'src/data/classics.json'), JSON.stringify(meta));

// Kelime Tahmini oyununun kabul ettiği 5 harfli kelimeler: kitaplarda en az iki kez geçenler ve sözlüktekiler
const stories: Record<string, string[]> = JSON.parse(readFileSync(join(root, 'src/data/stories.json'), 'utf8'));
Object.values(stories).forEach((pages) => pages.forEach(countFive));
const validFive = new Set([...five.entries()].filter(([, n]) => n >= 2).map(([w]) => w));
for (const w of [...Object.keys(glossary), ...Object.keys(cefr)]) if (/^[a-z]{5}$/.test(w)) validFive.add(w);
writeFileSync(join(root, 'src/data/words5.json'), JSON.stringify([...validFive].sort()));
console.log(`Kelime Tahmini için ${validFive.size} geçerli 5 harfli kelime`);

writeFileSync(
  join(root, 'src/data/classics-pages.ts'),
  `// Otomatik üretildi (scripts/build-classics.mts). Elle değiştirmeyin.\n` +
    `// Sayfalar ayrı dosyalardır (assets/kitap/*.book): JS paketine girmez, kitap açılınca yüklenir.\n` +
    `// Resimler uygulamayla birlikte paketlenir.\n/* eslint-disable */\n\n` +
    `export const CLASSIC_PAGES: Record<string, number> = {\n` +
    SPECS.map((s) => `  'k-${s.slug}': require('../../assets/kitap/${s.slug}.book'),`).join('\n') +
    `\n};\n\n` +
    `export const CLASSIC_IMAGES: Record<string, number> = {\n` +
    allImages.map((s) => `  '${s}': require('@/assets/${s}'),`).join('\n') +
    `\n};\n`,
);
const miss = [...missing.entries()]
  .filter(([, m]) => m.cap / m.n < 0.5)
  .sort((a, b) => b[1].n - a[1].n)
  .map(([w, m]) => `${w}\t${m.n}\t${m.books.size}`);
writeFileSync(join(root, 'scripts/out/classics-missing.tsv'), miss.join('\n'));
console.log(`${meta.length} kitap yazıldı; sözlükte olmayan ${miss.length} kelime → scripts/out/classics-missing.tsv`);
