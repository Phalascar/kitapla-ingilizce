// Kayıtlı sesler grup paketlerinde durur (assets/voice-packs/*.vpk, npm run voice üretir):
// her paket MP3'lerin art arda eklenmiş hâlidir, src/data/voice.ts hangi klibin hangi
// pakette, hangi baytta başlayıp kaç bayt sürdüğünü söyler. Bir klip ilk kez gerekince
// paketten okunur; telefonda önbelleğe ayrı bir MP3 olarak yazılır (sonraki seferler hazır),
// web'de bellekte bir blob adresi olur. 1.037 ayrı MP3 APK'da 1.037 ayrı Android kaynağı
// demekti; bu düzenle APK'ya yalnızca dört paket girer.
import { Asset } from 'expo-asset';
import { Directory, File, FileMode, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { VOICE, VOICE_PACKS, VOICE_VERSION } from '@/data/voice';

/** Bu anahtarın kaydı var mı */
export const hasVoice = (key: string) => VOICE[key] !== undefined;

const web = Platform.OS === 'web';
const uris = new Map<string, Promise<string | null>>();
const packFiles = new Map<number, Promise<File>>();
const packBytes = new Map<number, Promise<ArrayBuffer>>();
let folder: Directory | null = null;

async function packAsset(index: number): Promise<Asset> {
  const asset = Asset.fromModule(VOICE_PACKS[index]);
  if (!web && !asset.localUri) await asset.downloadAsync();
  return asset;
}

function packFile(index: number): Promise<File> {
  let p = packFiles.get(index);
  if (!p) {
    p = packAsset(index).then((a) => new File(a.localUri ?? a.uri));
    p.catch(() => packFiles.delete(index));
    packFiles.set(index, p);
  }
  return p;
}

function packBuffer(index: number): Promise<ArrayBuffer> {
  let p = packBytes.get(index);
  if (!p) {
    p = packAsset(index).then(async (a) => (await fetch(a.uri)).arrayBuffer());
    p.catch(() => packBytes.delete(index));
    packBytes.set(index, p);
  }
  return p;
}

function cacheFolder(): Directory {
  if (!folder) {
    folder = new Directory(Paths.cache, `voice-${VOICE_VERSION}`);
    if (!folder.exists) folder.create({ intermediates: true, idempotent: true });
  }
  return folder;
}

async function extract(key: string): Promise<string | null> {
  const loc = VOICE[key];
  if (!loc) return null;
  const [pack, offset, length] = loc;
  if (web) {
    const buf = await packBuffer(pack);
    return URL.createObjectURL(new Blob([buf.slice(offset, offset + length)], { type: 'audio/mpeg' }));
  }
  const out = new File(cacheFolder(), `${pack}-${offset}.mp3`);
  if (out.exists && out.size === length) return out.uri;
  const handle = (await packFile(pack)).open(FileMode.ReadOnly);
  try {
    handle.offset = offset;
    const bytes = handle.readBytesSync(length);
    if (bytes.length !== length) return null;
    out.write(bytes);
  } finally {
    handle.close();
  }
  return out.uri;
}

/** Klibin çalınabilir adresi; kayıt yoksa ya da okunamazsa null. */
export function voiceUri(key: string): Promise<string | null> {
  // web'de sayfa sunucuda hazırlanırken (SSR) ses yok
  if (!hasVoice(key) || typeof window === 'undefined') return Promise.resolve(null);
  let p = uris.get(key);
  if (!p) {
    p = extract(key).catch(() => null);
    void p.then((uri) => {
      if (!uri) uris.delete(key);
    });
    uris.set(key, p);
  }
  return p;
}

/** Bu kliplerin dosyalarını önceden hazırlar (ör. video açılırken), çalarken beklemesin. */
export async function prepareVoices(keys: string[]): Promise<void> {
  for (const key of keys) await voiceUri(key);
}
