// Sözlük (assets/sozluk/*.dict), kitap sayfaları (assets/kitap/*.book) ve ses paketleri
// (assets/voice-packs/*.vpk) JS paketine girmesin, ayrı dosya olarak yüklensin.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('dict', 'book', 'vpk');

module.exports = config;
