// Küçük ses efektleri ve titreşim: doğru cevapta "dın", yanlışta yumuşak "bonk",
// seri, ders sonu ve sandık sesleri. Sesler scripts/build-sounds.mts ile üretilir.
import type { AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const SOURCES = {
  correct: require('@/assets/sounds/correct.wav'),
  wrong: require('@/assets/sounds/wrong.wav'),
  combo: require('@/assets/sounds/combo.wav'),
  complete: require('@/assets/sounds/complete.wav'),
  chest: require('@/assets/sounds/chest.wav'),
  tap: require('@/assets/sounds/tap.wav'),
} as const;

export type Sfx = keyof typeof SOURCES;

const VOLUME: Record<Sfx, number> = { correct: 0.8, wrong: 0.6, combo: 0.7, complete: 0.8, chest: 0.8, tap: 0.4 };

let soundOn = true;
let hapticsOn = true;
let modeSet = false;
const players: Partial<Record<Sfx, AudioPlayer>> = {};

/** Ayarlardan: ses efektleri ve titreşim açık mı */
export function configureFeedback(o: { sound: boolean; haptics: boolean }) {
  soundOn = o.sound;
  hapticsOn = o.haptics;
}

function player(name: Sfx): AudioPlayer {
  // ses modülü ilk çalışta yüklenir: web'de sayfa sunucuda hazırlanırken (SSR) yüklenmesin
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- SSR'da yüklenmesin diye geç yükleme
  const { createAudioPlayer, setAudioModeAsync } = require('expo-audio') as typeof import('expo-audio');
  if (!modeSet) {
    modeSet = true;
    // telefonun başka sesini (müzik, kelime okuma) kesmeden çalsın
    setAudioModeAsync({ interruptionMode: 'mixWithOthers', playsInSilentMode: false }).catch(() => {});
  }
  let p = players[name];
  if (!p) {
    p = createAudioPlayer(SOURCES[name]);
    players[name] = p;
  }
  return p;
}

function vibrate(name: Sfx) {
  if (!hapticsOn || Platform.OS === 'web') return;
  const run =
    name === 'correct' || name === 'complete'
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : name === 'wrong'
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
        : name === 'tap'
          ? Haptics.selectionAsync()
          : Haptics.impactAsync(name === 'chest' ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium);
  run.catch(() => {});
}

/** Efekti çalar (ve uygun titreşimi verir). Hata olursa sessizce geçer. */
export function sfx(name: Sfx) {
  vibrate(name);
  if (!soundOn || typeof window === 'undefined') return;
  try {
    const p = player(name);
    p.volume = VOLUME[name];
    // daha önce çaldıysa başa sar
    p.seekTo(0).then(
      () => p.play(),
      () => p.play(),
    );
  } catch {
    // ses çalınamadı: önemli değil
  }
}
