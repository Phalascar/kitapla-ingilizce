// Gramer videolarının seslendirmesi: bir sahnenin kayıtlı kliplerini sırayla çalar.
// Kayıtlar npm run voice ile üretilir (ses paketleri, src/data/voice.ts). Bir sahnenin bütün
// klipleri kayıtlıysa sahne sesli oynar; değilse oynatıcı sessiz, süreye göre ilerler.
import type { AudioPlayer } from 'expo-audio';

import { type Clip, type GrammarVideo, narration, sceneMs, type VScene } from '@/data/grammar-videos';
import { VOICE_MS } from '@/data/voice';
import { voiceKey } from '@/lib/voice-key';
import { hasVoice, prepareVoices, voiceUri } from '@/lib/voice-source';

/** ilk klipten önce bekleme (sahne girişi görünsün) */
const LEAD = 500;
/** iki klip arası */
const GAP = 280;
/** son klipten sonra, sahne geçmeden önce */
const TAIL = 700;

const voiced = (c: Clip) => hasVoice(voiceKey(c.text));
const clipMs = (c: Clip) => VOICE_MS[voiceKey(c.text)] ?? Math.max(900, c.text.length * 70);

/** Sahnenin bütün klipleri kayıtlı mı */
export function sceneVoiced(s: VScene): boolean {
  const clips = narration(s);
  return clips.length > 0 && clips.every(voiced);
}

/** Videoda en az bir sesli sahne var mı */
export const videoVoiced = (v: GrammarVideo) => v.scenes.some(sceneVoiced);

/** Sahnenin süresi (ms): sesliyse kliplerin toplamı, değilse okuma süresi */
export function sceneLength(s: VScene, voiced = sceneVoiced(s)): number {
  if (!voiced || s.t === 'quiz') return sceneMs(s);
  const clips = narration(s);
  const audio = LEAD + clips.reduce((n, c) => n + clipMs(c), 0) + GAP * (clips.length - 1) + TAIL;
  return Math.max(2500, audio);
}

/** Videonun yaklaşık süresi, ör. "2:05" */
export function videoLength(v: GrammarVideo): string {
  const s = Math.round(v.scenes.reduce((n, sc) => n + sceneLength(sc), 0) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Videonun bütün kliplerini önceden paketten çıkarır, sahneler beklemeden başlasın. */
export function prepareVideo(v: GrammarVideo): Promise<void> {
  return prepareVoices(v.scenes.flatMap(narration).map((c) => voiceKey(c.text)));
}

export type Narrator = { pause: () => void; resume: () => void; stop: () => void };

/**
 * Klipleri sırayla çalar. beat(i): i. klip başladı; end(): hepsi bitti.
 * Duraklatılınca çalan klip durur, devam edince kaldığı yerden sürer.
 */
export function narrate(clips: Clip[], on: { beat: (i: number) => void; end: () => void }): Narrator {
  let index = -1;
  let player: AudioPlayer | null = null;
  let sub: { remove: () => void } | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let watchdog: ReturnType<typeof setTimeout> | null = null;
  let pending: (() => void) | null = null;
  let paused = false;
  let stopped = false;

  const later = (fn: () => void, ms: number) => {
    pending = fn;
    timer = setTimeout(() => {
      timer = null;
      pending = null;
      fn();
    }, ms);
  };
  const clearWatchdog = () => {
    if (watchdog) clearTimeout(watchdog);
    watchdog = null;
  };
  // bitiş olayı gelmezse (ör. ses yüklenemedi) takılıp kalmasın
  const armWatchdog = (ms: number) => {
    clearWatchdog();
    watchdog = setTimeout(() => finish(), ms + 2500);
  };
  const release = () => {
    clearWatchdog();
    sub?.remove();
    sub = null;
    try {
      player?.remove();
    } catch {
      // çalar zaten kapanmış olabilir
    }
    player = null;
  };
  const finish = () => {
    release();
    if (!stopped) later(next, GAP);
  };
  const next = () => {
    release();
    index++;
    if (index >= clips.length) {
      later(on.end, TAIL);
      return;
    }
    const clip = clips[index];
    const at = index;
    on.beat(index);
    if (!voiced(clip) || typeof window === 'undefined') {
      later(next, clipMs(clip));
      return;
    }
    // klip paketten çıkarılırken (çoğunlukla önceden hazırdır) çizelge beklemede kalır
    void voiceUri(voiceKey(clip.text)).then((uri) => {
      if (stopped || index !== at) return;
      if (!uri) {
        if (paused) pending = next;
        else later(next, clipMs(clip));
        return;
      }
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports -- SSR'da yüklenmesin diye geç yükleme
        const { createAudioPlayer } = require('expo-audio') as typeof import('expo-audio');
        const p = createAudioPlayer({ uri });
        player = p;
        sub = p.addListener('playbackStatusUpdate', (st) => {
          if (st.didJustFinish && player === p) finish();
        });
        if (paused) return;
        p.play();
        armWatchdog(clipMs(clip));
      } catch {
        if (paused) pending = next;
        else later(next, clipMs(clip));
      }
    });
  };

  later(next, LEAD);

  return {
    pause() {
      if (paused || stopped) return;
      paused = true;
      if (timer) clearTimeout(timer);
      timer = null;
      clearWatchdog();
      try {
        player?.pause();
      } catch {
        // yok say
      }
    },
    resume() {
      if (!paused || stopped) return;
      paused = false;
      if (pending) {
        later(pending, GAP);
      } else if (player) {
        try {
          player.play();
          armWatchdog(clipMs(clips[index]));
        } catch {
          finish();
        }
      }
    },
    stop() {
      stopped = true;
      if (timer) clearTimeout(timer);
      timer = null;
      pending = null;
      release();
    },
  };
}
