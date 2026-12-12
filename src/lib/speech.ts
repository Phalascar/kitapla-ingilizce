// Kelime ve cümleleri okur. Uygulamayla gelen kayıtlı ses varsa (ses paketleri,
// npm run voice ile üretilir) onu çalar; yoksa telefonun (ya da tarayıcının) kendi
// İngilizce sesini kullanır. Bazı telefonlarda okuma motoru ya da İngilizce ses paketi
// yüklü değildir; o zaman hiç ses çıkmaz. Bunu fark edip nasıl düzelteceğini gösteririz.
import type { AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Alert, Linking, Platform } from 'react-native';

import { voiceKey } from '@/lib/voice-key';
import { hasVoice, voiceUri } from '@/lib/voice-source';

let voiceId: string | undefined;
let checking: Promise<VoiceStatus> | null = null;
let generation = 0;
let silentFails = 0;
let warned = false;
let recording: AudioPlayer | null = null;

/** Bu metnin uygulamayla gelen kaydı var mı */
export function hasRecording(text: string): boolean {
  return hasVoice(voiceKey(text));
}

/**
 * Kayıt varsa çalmaya başlar ve true döner. Klip paketten ilk kez çıkarılırken kısa bir an
 * sürebilir; okunamazsa telefonun kendi sesine (fallback) düşer.
 */
function playRecording(text: string, gen: number, fallback: () => void): boolean {
  const key = voiceKey(text);
  // web'de sayfa sunucuda hazırlanırken (SSR) ses çalınmaz
  if (!hasVoice(key) || typeof window === 'undefined') return false;
  void voiceUri(key).then((uri) => {
    if (gen !== generation) return;
    if (!uri) {
      fallback();
      return;
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- SSR'da yüklenmesin diye geç yükleme
      const { createAudioPlayer } = require('expo-audio') as typeof import('expo-audio');
      recording?.remove();
      recording = createAudioPlayer({ uri });
      recording.play();
    } catch {
      recording = null;
      fallback();
    }
  });
  return true;
}

function stopRecording() {
  try {
    recording?.pause();
  } catch {
    // çalar zaten kapanmış olabilir
  }
}

export type VoiceStatus = {
  /** telefondaki bütün sesler */
  total: number;
  /** İngilizce sesler */
  english: number;
  /** seçilen ses */
  voice?: string;
};

const isEnglish = (lang?: string) => !!lang && lang.toLowerCase().replace('_', '-').startsWith('en');

async function loadVoices(): Promise<Speech.Voice[]> {
  // Android'de motor yeni açıldıysa liste ilk seferde boş gelebilir
  for (let i = 0; i < 4; i++) {
    const v = await Speech.getAvailableVoicesAsync().catch(() => [] as Speech.Voice[]);
    if (v.length) return v;
    await new Promise((r) => setTimeout(r, 600));
  }
  return [];
}

/** Telefondaki İngilizce sesleri bulur; mümkünse internetsiz çalışan bir ABD İngilizcesi sesi seçer. */
export function checkVoices(): Promise<VoiceStatus> {
  checking ??= loadVoices().then((all) => {
    const en = all.filter((v) => isEnglish(v.language));
    const us = en.filter((v) => /en[-_]us/i.test(v.language));
    const local = (v: Speech.Voice) => !/network/i.test(v.identifier);
    const pick =
      us.find((v) => local(v) && v.quality === Speech.VoiceQuality.Enhanced) ??
      us.find(local) ??
      us[0] ??
      en.find((v) => /en[-_]gb/i.test(v.language) && local(v)) ??
      en[0];
    voiceId = pick?.identifier;
    return { total: all.length, english: en.length, voice: pick?.name };
  });
  return checking;
}

/** Ses ayarlarını ya da Google'ın ses uygulamasını açar. */
export function openTtsSettings() {
  Linking.sendIntent('com.android.settings.TTS_SETTINGS').catch(() => Linking.openSettings());
}
export function openTtsStore() {
  Linking.openURL('market://details?id=com.google.android.tts').catch(() =>
    Linking.openURL('https://play.google.com/store/apps/details?id=com.google.android.tts'),
  );
}

export const TTS_HELP =
  'Telefonun İngilizce okuma sesini bulamadım. Düzeltmek için:\n\n' +
  '1. Google Play’den “Google Konuşma Hizmetleri” (Speech Services by Google) uygulamasını kur ya da güncelle.\n' +
  '2. Ayarlar › Erişilebilirlik › Metin okuma (Text-to-speech) bölümünde motoru “Google” yap ve İngilizce ses verisini indir.\n' +
  '3. Medya sesinin açık olduğundan emin ol.';

/** Kullanıcıya bir kez, sesin neden çıkmadığını ve nasıl düzelteceğini gösterir. */
export function showTtsHelp() {
  if (Platform.OS === 'web') {
    window.alert(`Sesler çalışmıyor 🔇\n\n${TTS_HELP}`);
    return;
  }
  Alert.alert('Sesler çalışmıyor 🔇', TTS_HELP, [
    { text: 'Tamam', style: 'cancel' },
    { text: 'Google Play', onPress: openTtsStore },
    { text: 'Ayarları aç', onPress: openTtsSettings },
  ]);
}

function noteFailure() {
  silentFails++;
  if (silentFails >= 2 && !warned) {
    warned = true;
    showTtsHelp();
  }
}

/** Kayıtlı sesle, yoksa telefonun/tarayıcının kendi İngilizce sesiyle okur. */
export function speak(text: string, rate = 0.9) {
  if (!text) return;
  const gen = ++generation;
  Speech.stop();
  stopRecording();
  if (playRecording(text, gen, () => speakWithEngine(text, rate, gen))) return;
  speakWithEngine(text, rate, gen);
}

/** Telefonun/tarayıcının kendi İngilizce sesiyle okur. */
function speakWithEngine(text: string, rate: number, gen: number) {
  if (!checking) void checkVoices();
  let started = false;
  Speech.speak(text, {
    language: 'en-US',
    rate,
    // Android'de listede görünüp indirilmemiş bir ses seçilirse hiç ses çıkmayabilir:
    // orada en iyi yüklü sesi telefonun kendi motoru seçsin
    voice: Platform.OS === 'android' ? undefined : voiceId,
    onStart: () => {
      started = true;
      silentFails = 0;
    },
    onError: () => {
      if (gen === generation) noteFailure();
    },
  });
  // Android'de bazı motorlar hata vermeden susar: üç saniyede başlamadıysa say
  if (Platform.OS === 'android') {
    setTimeout(() => {
      if (!started && gen === generation) noteFailure();
    }, 3000);
  }
}

export function stopSpeaking() {
  generation++;
  Speech.stop();
  stopRecording();
}
