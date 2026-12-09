# Kitapla İngilizce 📚

Türkçe konuşanlar için, seviyeli hikâyeler okuyarak İngilizce öğreten mobil uygulama (Expo / React Native, iOS, Android ve web).

## Neler var

- **Seviye testi:** Kısa ve uyarlanabilir bir kelime testi, A1–B2 arasında okuyucunun seviyesini bulur.
- **Kütüphane:** Ücretsiz ve açık lisanslı 702 hikâye seviyelere göre listelenir. 57 Project Gutenberg klasiği "Yakında" olarak bekliyor.
- **Okuyucu:**
  - Herhangi bir kelimeye dokununca anlamı, seviyesi ve sözlükteki hali (looking → look) gösterilir, kelime sesli okunur.
  - Sayfa tamamen sesli dinlenebilir.
  - Kitap açılmadan önce hikâyedeki zor kelimeler gösterilir.
- **✨ Yapay zekâ (Claude):** "Bu cümlede ne demek?" düğmesi şunları getirir:
  - kelimenin o cümledeki anlamı;
  - kısa bir açıklama notu;
  - cümlenin Türkçe çevirisi.
- **Kelime defteri:** Aralıklı tekrar sistemiyle (SM-2'nin sadeleştirilmiş hali) çalışır.
- **Günlük görevler:** 5 sayfa oku, 3 kelime ekle, 5 kelime tekrar et. Görevler XP ve günlük seri kazandırır.

## Çalıştırma

```bash
npm install
npm run web          # tarayıcıda
npx expo start       # telefonda: QR kodunu Expo Go ile okut
```

### Yapay zekâ kurulumu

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
| `src/app/` | Ekranlar (Expo Router): sekmeler, `book/[id]` okuyucu, `review`, `test`, `api/explain+api.ts` |
| `src/lib/` | Veri erişimi, kelime kökü bulma, aralıklı tekrar, kayıt (store), seviye testi, yapay zekâ istemcisi |
| `src/server/` | Yalnızca sunucuda çalışan Claude çağrısı |
| `src/data/` | Üretilmiş veri: kitaplar, hikâye sayfaları, sözlük, CEFR seviyeleri |
| `icerik/` | Ham içerik: hikâye metinleri, katalog, kelime listeleri, Türkçe sözlük |
| `scripts/build-data.mts` | `icerik/` → `src/data/` dönüştürücü (`npm run data`) |

## İçerik ve lisanslar

- **Hikâyeler:** [StoryWeaver](https://storyweaver.org.in) (Pratham Books, CC BY 4.0) ve [African Storybook](https://africanstorybook.org) (CC BY 3.0/4.0). Her kitabın yazar, çizer, çevirmen ve lisans bilgisi kitabın giriş ekranında ve [icerik/kitaplar/KAYNAKLAR.md](icerik/kitaplar/KAYNAKLAR.md) dosyasında yer alır. Ticari olmayan kullanıma izin veren (NC) hikâyeler alınmadı.
- **Klasikler:** [Project Gutenberg](https://www.gutenberg.org) (kamu malı).
- **Kelime seviyeleri:**
  - The CEFR-J Wordlist Version 1.5, Yukio Tono, Tokyo University of Foreign Studies;
  - Octanove Vocabulary Profile C1/C2 (CC BY-SA 4.0).
- **Türkçe sözlük** (`icerik/sozluk/`): bu proje için hazırlandı.

Uygulama kodunun lisansı henüz seçilmedi.

## Yol haritası

- Sayfanın tamamını çevirme ve okunan kitap hakkında İngilizce sohbet
- Gutenberg klasiklerini seviyeye göre sadeleştirme
- Kelime oyunları ve hikâye resimleri
- Sunucuyu yayına alma (EAS Hosting), istek sınırı ve hesap/senkronizasyon
