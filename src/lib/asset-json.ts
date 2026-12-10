// Uygulamayla gelen ama JS paketine girmeyen JSON dosyaları (sözlük, kitap sayfaları)
// gerektiğinde okunur.
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';

export async function loadJsonAsset<T>(mod: number): Promise<T> {
  const asset = Asset.fromModule(mod);
  let text: string;
  if (Platform.OS === 'web') {
    text = await (await fetch(asset.uri)).text();
  } else {
    if (!asset.localUri) await asset.downloadAsync();
    text = await new File(asset.localUri ?? asset.uri).text();
  }
  return JSON.parse(text) as T;
}
