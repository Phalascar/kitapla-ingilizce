// Sözlük (assets/sozluk/*.dict) ve kitap sayfaları (assets/kitap/*.book) JS paketine girmesin,
// ayrı dosya olarak yüklensin.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('dict', 'book');

module.exports = config;
