# Kitapla İngilizce 📚

Türkçe konuşanlar için, seviyeli kitaplar okuyarak İngilizce öğreten mobil uygulama (Expo / React Native, iOS, Android ve web). Okuma, sözlük, kelime defteri, gramer, oyunlar, öğrenme haritası ve TOEFL hazırlığı tek uygulamada.

## Neler var

- **Seviye testi:** Kısa ve uyarlanabilir bir kelime testi, A1–B2 arasında okuyucunun seviyesini bulur.
- **Kütüphane:** 97 telifsiz klasik ve 702 kısa hikâye.
  - **Resimli çocuk kitapları:** Peter Rabbit ve diğer Beatrix Potter kitapları, Üç Küçük Domuz, Aesop masalları, Kadife Tavşan, The Nursery "Alice" (A1).
  - **Masallar:** Grimm (Walter Crane), Andersen (W. Heath Robinson), Oscar Wilde, Kipling'in "Just So" hikâyeleri, Binbir Gece, James Baldwin'in Fifty Famous Stories ve Old Greek Stories.
  - **Çocuk klasikleri:** Oz Büyücüsü, Alice, Siyah İnci, Orman Kitabı, Tom Sawyer, Define Adası, Peter Pan, Gizli Bahçe, Anne of Green Gables, Little Women, A Little Princess, The Railway Children, Pollyanna, The Wind in the Willows…
  - **Dünya klasikleri:** Don Kişot (Gustave Doré), Gulliver, Robin Hood, Kral Arthur, Odysseia, Sherlock Holmes, Baskerville'lerin Köpeği, Jane Eyre, Büyük Umutlar, Oliver Twist, Dracula, Dorian Gray'in Portresi, Dünyalar Savaşı, Beyaz Diş, O. Henry hikâyeleri…
  - **Aynı kitap, farklı seviyeler:** Bazı eserlerin kolaylaştırılmış ve orijinal baskıları ayrı kitaplar olarak var ve kitap sayfasında birbirine bağlı. Örnekler: Robinson Crusoe (A2 tek heceli → B1 çocuklar için → C1 orijinal), Alice (A1 → B2), Don Kişot (B2 Judge Parry → C1 Ormsby çevirisi), Odysseia (B2 Charles Lamb → C1 Butler çevirisi), Black Beauty, Gulliver, Robin Hood, Kral Arthur, İsviçreli Robinson Ailesi.
  - Kitap sayfaları ayrı dosyalardır (`assets/kitap/*.book`): uygulamanın JS paketine girmez, kitap açılınca yüklenir.
- **Okuyucu:**
  - Resimler metnin içinde, romanlarda bölüm başlıkları ve bölüm listesi var.
  - Herhangi bir kelimeye dokununca anlamı, seviyesi ve sözlükteki hali (looking → look) gösterilir, kelime sesli okunur.
  - Sayfa tamamen sesli dinlenebilir. Kitap açılmadan önce hikâyedeki zor kelimeler gösterilir.
- **📖 Sözlük:** Çevrimdışı İngilizce–Türkçe sözlük; yapay zekâ ya da internet gerekmez.
  - İngilizce ve Türkçe arama, okunuş (IPA), kelime türleri, Türkçe anlamlar, İngilizce tanımlar ve örnek cümleler.
  - Eş anlamlılar, zıt anlamlılar, çekimler (fiil halleri, çoğul, karşılaştırma) ve kelime ailesi (isim, fiil, sıfat halleri).
- **🗂️ Kelime defteri:** Aralıklı tekrar sistemi (SM-2'nin sadeleştirilmiş hali). Her kelimenin Türkçe karşılıkları, eş/zıt anlamlıları ve diğer halleri istenince açılır.
- **🗺️ Öğrenme haritası:** A1'den C1'e üniteler; kelime paketleri, gramer dersleri, kitap okuma durakları ve ünite sonu seviye kontrolleri.
- **📘 Gramer:** A1–C1 arası 66 konu.
  - Her derste Türkçe anlatım, örnekler, Türkçe konuşanlar için ipuçları, kütüphanedeki kitaplardan gerçek örnek cümleler ve yaklaşık 8 soru var.
  - Haftada bir gün "gramer günü" (gün ayarlardan seçilir). Öğrenilen konular aralıklı tekrar ile hatırlatma sorularında, Bugün ekranında ve haritada tekrar karşına çıkar.
  - Konu sırası bilinen gramer kitaplarının konu düzenine benzer; anlatımlar ve sorular bu uygulama için özgün olarak yazıldı.
- **🎓 TOEFL hazırlık:** Ocak 2026'da değişen TOEFL iBT görev tiplerine göre alıştırmalar:
  - Okuma: Complete the Words, günlük ve akademik metinler.
  - Dinleme: cihazın sesiyle okunan konuşma ve dersler.
  - Yazma: Build a Sentence, e-posta ve akademik tartışma (süre ve kelime sayacı).
  - Konuşma: Listen and Repeat ve sanal mülakat.
  - Akademik kelime grupları ve sınav bilgileri.
- **🎮 Oyunlar:** On oyun ve her gün yenilenen üç günlük oyun.
  - **Oyunlar:** Çapraz Bulmaca, Kelime Avı, Beş Harf, Hafıza Kartları, Harf Karıştır, Zamana Karşı, Eş mi Zıt mı?, Adam Asmaca, Cümle Kur (kitap cümleleriyle), Dinle Yaz.
  - **Günlük oyunlar (herkes için aynı):** Günün Beş Harfi, Günün Cümleleri, Günün Eş-Zıt Turu.
- **Günlük görevler ve bildirim:**
  - Görevler her gün değişir: okuma, kelime, tekrar, oyun, gramer, harita, TOEFL. Görevler XP ve günlük seri kazandırır.
  - Telefonda seçilen saatte "Hadi gel, günlük görevlerini yap" bildirimi gelir. Bildirim telefonun kendi yerel bildirimidir; sunucu gerekmez.
- **✨ Yapay zekâ (Claude, isteğe bağlı):** "Bu cümlede ne demek?" düğmesi kelimenin o cümledeki anlamını ve cümlenin çevirisini getirir. Sözlük ve diğer her şey yapay zekâ olmadan çalışır.

## Çalıştırma

```bash
npm install
npm run web          # tarayıcıda
npx expo start       # telefonda: QR kodunu Expo Go ile okut
```

Bildirimler web'de çalışmaz; telefonda denenmeli.

### Telefona APK olarak kurma

Hazır APK, GitHub'daki [Releases](https://github.com/Phalascar/kitapla-ingilizce/releases) sayfasındadır. Telefonda `KitaplaIngilizce.apk` dosyasını indir ve aç. Telefon "bilinmeyen kaynaklardan yükleme" izni isterse, yalnızca indirdiğin tarayıcı ya da dosya uygulaması için izin ver. APK, ARM işlemcili telefonlarda çalışır (neredeyse bütün Android telefonlar).

APK'yı bu bilgisayarda yeniden derlemek için Expo hesabı gerekmez:

```bash
npm run apk          # → dist/KitaplaIngilizce.apk
```

- Gerekenler: JDK 17 ve Android SDK/NDK. Unity'nin Android modülü kuruluysa betik onları kendisi bulur; değilse `JAVA_HOME` ve `ANDROID_HOME` ortam değişkenlerini ver.
- Proje yolu uzunsa (Windows'taki 260 karakter sınırı), betik projeyi `C:\kb` klasörüne kopyalayıp orada derler. Başka bir klasör için `KITAPLA_BUILD_DIR` değişkenini ver.
- APK hata ayıklama anahtarıyla imzalanır. Bu, telefona elle kurmak için yeterlidir ama Play Store için değildir.
- APK'da sunucu yoktur, bu yüzden "Bu cümlede ne demek?" yapay zekâ düğmesi APK'da görünmez. Sözlük ve diğer her şey çevrimdışı çalışır.

### Yapay zekâ kurulumu (isteğe bağlı)

Kelime açıklamaları sunucu tarafında Claude API ile yapılır ([src/server/explain.ts](src/server/explain.ts)). Anahtar uygulamanın içine konmaz.

1. [Claude Console](https://platform.claude.com) hesabı aç ve kredi yükle. Bu hesap claude.ai aboneliğinden ayrıdır.
2. Kimlik bilgisini şu yollardan biriyle ver:
   - `ant auth login` ile giriş yap;
   - ya da `.env.example` dosyasının bir kopyasını `.env` adıyla kaydet ve `ANTHROPIC_API_KEY` değerini yaz.
3. Sunucuyu yeniden başlat.

Anahtar yoksa uygulama çalışmaya devam eder. Bu durumda yapay zekâ düğmesi "henüz ayarlanmadı" mesajı verir.

## Proje yapısı

| Yol | İçerik |
|---|---|
| `src/app/` | Ekranlar (Expo Router): sekmeler (Bugün, Kütüphane, Kelimeler, Çalış, Oyunlar), `book/[id]`, `word/[w]`, `grammar/`, `path/`, `toefl/`, `games/[game]`, `profile` |
| `src/lib/` | Veri erişimi, sözlük, kelime kökü bulma, aralıklı tekrar, kayıt (store), görevler, harita, gramer, bildirimler |
| `src/lib/games/` | Oyunların kelime ve cümle havuzu, bulmaca ve kelime avı üreticileri |
| `src/components/` | Ortak bileşenler; `games/` oyun ekranları, `quiz-runner` soru çözücü, `toefl-tasks` TOEFL alıştırmaları |
| `src/data/` | Üretilmiş veri: kitap listeleri, hikâyeler, gramer dersleri (`grammar/`), TOEFL içeriği, CEFR seviyeleri, oyun kelimeleri |
| `assets/kitap/` | Klasiklerin sayfaları (açılınca yüklenir) |
| `assets/klasik/` | Klasiklerin küçültülmüş resimleri ve kapakları |
| `assets/kapak/` | Resimsiz 29 baskı için Adobe Firefly ile üretilen kapaklar (derlemede kullanılır) |
| `assets/sozluk/` | Çevrimdışı sözlük dosyaları (açılınca yüklenir) |
| `icerik/` | Ham içerik: hikâye metinleri, katalog, kelime listeleri, elle yazılmış Türkçe anlamlar |
| `scripts/build-data.mts` | `icerik/` → `src/data/` (`npm run data`) |
| `scripts/build-classics.mts` | Gutenberg baskılarını indirir, sayfalara böler, resimleri küçültür (`npm run classics`); `--heads <pg>` başlık yapısını gösterir |
| `scripts/build-dictionary.mts` | Sözlüğü Vikisözlük ve WordNet verilerinden üretir |
| `scripts/build-apk.mjs` | Telefona kurulabilen APK'yı bu bilgisayarda derler (`npm run apk`) |
| `scripts/build-grammar-examples.mts`, `build-path-words.mts`, `build-syn-ant.mts` | Gramer örnek cümleleri, harita kelime paketleri, eş/zıt anlam oyunu verisi |

## İçerik ve lisanslar

- **Hikâyeler:** [StoryWeaver](https://storyweaver.org.in) (Pratham Books, CC BY 4.0) ve [African Storybook](https://africanstorybook.org) (CC BY 3.0/4.0). Ticari olmayan kullanıma izin veren (NC) hikâyeler alınmadı.
- **Klasikler:** [Project Gutenberg](https://www.gutenberg.org) baskıları (ABD'de kamu malı). Yazar, çizer ve çevirmenlerin hepsi 1956'dan önce öldü; çizerinin ölüm tarihi bilinmeyen baskıların yalnızca metni alındı. Ayrıntılar ve kaynak bağlantıları [icerik/kitaplar/KAYNAKLAR.md](icerik/kitaplar/KAYNAKLAR.md) dosyasında. Gutenberg'in logolu kapakları kullanılmadı. İç resmi alınmayan 29 baskının kapakları Adobe Firefly ile üretildi.
- **Sözlük:** Türkçe ve İngilizce Vikisözlük verileri ([kaikki.org](https://kaikki.org) / wiktextract, CC BY-SA 4.0) ve Open English WordNet 2025 (CC BY 4.0). Türetilen sözlük CC BY-SA 4.0'dır. Elle yazılmış kısa anlamlar `icerik/sozluk/` klasöründe.
- **Kelime seviyeleri:**
  - The CEFR-J Wordlist Version 1.5, Yukio Tono, Tokyo University of Foreign Studies;
  - Octanove Vocabulary Profile C1/C2 (CC BY-SA 4.0).
- **Gramer ve TOEFL:** Bütün anlatımlar, örnekler ve sorular bu uygulama için yazıldı; hiçbir kitaptan metin ya da soru kopyalanmadı. TOEFL, ETS'nin tescilli markasıdır; bu uygulama ETS ile bağlantılı değildir.

Uygulama kodunun lisansı henüz seçilmedi.

## Yol haritası

- Sayfanın tamamını çevirme ve okunan kitap hakkında İngilizce sohbet
- Dinleme için LibriVox sesli kitapları
- Telefonda konuşma alıştırmalarını kaydedip dinleme
- Sunucuyu yayına alma (EAS Hosting), hesap ve cihazlar arası senkronizasyon
