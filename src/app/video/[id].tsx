// Gramer videosu oynatıcısı: sahneler story gibi kendiliğinden akar. Kayıtlı seslendirme
// varsa sahne sesle birlikte ilerler; yoksa okuma süresine göre. Üstte hikâye çubukları,
// altta geri / oynat-duraklat / ileri. Sahneye dokunmak da duraklatır.
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { closeGame } from '@/components/game-ui';
import { Body, Button, LevelBadge, Screen } from '@/components/ui';
import { Backdrop, SceneView, STAGE } from '@/components/video-scenes';
import { MaxContentWidth } from '@/constants/theme';
import { getVideo, type GrammarVideo, narration, videoKey } from '@/data/grammar-videos';
import { getLesson } from '@/lib/grammar';
import { narrate, type Narrator, prepareVideo, sceneLength, sceneVoiced, videoVoiced } from '@/lib/narrator';
import { sfx } from '@/lib/sfx';
import { stopSpeaking } from '@/lib/speech';
import { useStore } from '@/lib/store';

const XP = 6;

function Segment({ state, progress }: { state: 'done' | 'now' | 'next'; progress: SharedValue<number> }) {
  const fill = useAnimatedStyle(() => ({ width: `${(state === 'done' ? 1 : state === 'now' ? progress.get() : 0) * 100}%` }));
  return (
    <View style={styles.segment}>
      <Animated.View style={[styles.segmentFill, fill]} />
    </View>
  );
}

function Player({ v }: { v: GrammarVideo }) {
  const { recordGame } = useStore();
  const n = v.scenes.length;
  const quizzes = v.scenes.filter((s) => s.t === 'quiz').length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [muted, setMuted] = useState(false);
  // sesliyken okunan klip (hangi sahnenin olduğu da tutulur, sahne değişince eskisi sayılmaz)
  const [beat, setBeat] = useState({ i: -1, b: -1 });
  const progress = useSharedValue(0);
  // geçerli sahnenin kalan süresi (duraklatınca kaldığı yerden sürsün)
  const clock = useRef({ i: -1, left: 0, voiced: false });
  const narrator = useRef<Narrator | null>(null);
  const answered = useRef(new Set<number>());
  const recorded = useRef(false);

  const done = i >= n;
  const scene = done ? null : v.scenes[i];
  const hasVoice = videoVoiced(v);
  const voiced = !muted && !!scene && sceneVoiced(scene);
  const ms = scene ? sceneLength(scene, voiced) : 0;
  const lesson = getLesson(v.lesson);

  // ilerleme çubuğu; sessiz oynarken süre dolunca sıradaki sahneye geçer
  useEffect(() => {
    if (clock.current.i !== i || clock.current.voiced !== voiced) {
      clock.current = { i, left: ms, voiced };
      progress.set(0);
    }
    if (!scene || scene.t === 'quiz' || paused) return;
    const left = clock.current.left;
    const start = Date.now();
    progress.set(withTiming(1, { duration: left, easing: Easing.linear }));
    const t = voiced ? null : setTimeout(() => setI((x) => x + 1), left);
    return () => {
      if (t) clearTimeout(t);
      cancelAnimation(progress);
      if (clock.current.i === i) clock.current.left = Math.max(400, left - (Date.now() - start));
    };
  }, [i, paused, ms, scene, progress, voiced]);

  // seslendirme: klipler bitince sıradaki sahneye geçer (soru sahnesi cevabı bekler)
  useEffect(() => {
    if (!scene || !voiced) return;
    const quiz = scene.t === 'quiz';
    const nar = narrate(narration(scene), {
      beat: (b) => setBeat({ i, b }),
      end: () => {
        if (quiz) return;
        progress.set(withTiming(1, { duration: 150 }));
        setI((x) => (x === i ? x + 1 : x));
      },
    });
    narrator.current = nar;
    return () => {
      nar.stop();
      if (narrator.current === nar) narrator.current = null;
    };
  }, [i, scene, voiced, progress]);

  useEffect(() => {
    if (paused) narrator.current?.pause();
    else narrator.current?.resume();
  }, [paused, i, voiced]);

  // video bitince bir kez kaydet
  useEffect(() => {
    if (!done || recorded.current) return;
    recorded.current = true;
    recordGame(videoKey(v.id), quizzes ? Math.round((score / quizzes) * 100) : 100, XP);
    sfx('complete');
  }, [done, v.id, quizzes, score, recordGame]);

  useEffect(() => () => stopSpeaking(), []);

  // videonun seslerini paketten önceden çıkar, sahneler beklemeden başlasın
  useEffect(() => {
    void prepareVideo(v);
  }, [v]);

  const go = (to: number) => {
    setI(Math.max(0, Math.min(n, to)));
    setPaused(false);
  };

  const quizDone = (idx: number, ok: boolean) => {
    if (answered.current.has(idx)) return;
    answered.current.add(idx);
    if (ok) setScore((x) => x + 1);
    progress.set(withTiming(1, { duration: 200 }));
    setI((x) => (x === idx ? x + 1 : x));
  };

  const restart = () => {
    answered.current = new Set();
    recorded.current = false;
    clock.current = { i: -1, left: 0, voiced: false };
    setScore(0);
    setPaused(false);
    setI(0);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.root}>
      <Backdrop color={v.color} />
      <View style={styles.inner}>
        <View style={styles.segments}>
          {v.scenes.map((_, k) => (
            <Segment key={k} state={k < i ? 'done' : k === i ? 'now' : 'next'} progress={progress} />
          ))}
        </View>
        <View style={styles.header}>
          <Pressable onPress={closeGame} hitSlop={10} accessibilityRole="button" accessibilityLabel="Videoyu kapat">
            <Text style={styles.close}>✕</Text>
          </Pressable>
          <Text style={styles.title} numberOfLines={1}>
            {v.emoji} {v.en}
          </Text>
          {hasVoice ? (
            <Pressable
              onPress={() => setMuted(!muted)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={muted ? 'Sesi aç' : 'Sesi kapat'}>
              <Text style={styles.close}>{muted ? '🔇' : '🔊'}</Text>
            </Pressable>
          ) : null}
          <LevelBadge level={v.lvl} />
        </View>

        {scene ? (
          <Pressable
            style={styles.stage}
            onPress={() => scene.t !== 'quiz' && setPaused(!paused)}
            accessibilityLabel={paused ? 'Devam ettir' : 'Duraklat'}>
            <View key={i} style={styles.stage}>
              <SceneView
                scene={scene}
                color={v.color}
                paused={paused}
                voiced={voiced}
                beat={beat.i === i ? beat.b : -1}
                onQuizDone={(ok) => quizDone(i, ok)}
              />
            </View>
            {paused ? (
              <Animated.View entering={FadeIn.duration(150)} style={styles.pausedOverlay} pointerEvents="none">
                <Text style={styles.pausedIcon}>▶</Text>
              </Animated.View>
            ) : null}
          </Pressable>
        ) : (
          <View style={[styles.stage, { justifyContent: 'center', gap: 14, paddingHorizontal: 20 }]}>
            <Animated.Text entering={ZoomIn.springify()} style={{ fontSize: 80, textAlign: 'center' }}>
              🎉
            </Animated.Text>
            <Text style={styles.endTitle}>Video bitti!</Text>
            {quizzes ? (
              <Text style={styles.endSub}>
                Sorular: {score}/{quizzes} doğru · +{XP} ⭐
              </Text>
            ) : null}
            {lesson ? (
              <Button
                label={`✍️ Alıştırmaya geç: ${lesson.title}`}
                onPress={() => router.replace({ pathname: '/grammar/[id]', params: { id: lesson.id } })}
              />
            ) : null}
            <Button label="🔁 Tekrar izle" variant="secondary" onPress={restart} />
            <Button label="Kapat" variant="ghost" onPress={closeGame} />
          </View>
        )}

        {scene ? (
          <View style={styles.controls}>
            <Control label="⏮" a11y="Önceki sahne" onPress={() => go(i - 1)} disabled={i === 0} />
            <Control
              label={paused ? '▶' : '❚❚'}
              a11y={paused ? 'Oynat' : 'Duraklat'}
              big
              onPress={() => setPaused(!paused)}
              disabled={scene.t === 'quiz'}
            />
            <Control label="⏭" a11y="Sonraki sahne" onPress={() => go(i + 1)} />
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

function Control({ label, a11y, onPress, big, disabled }: { label: string; a11y: string; onPress: () => void; big?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => [styles.control, big && styles.controlBig, { opacity: disabled ? 0.35 : pressed ? 0.7 : 1 }]}>
      <Text style={[styles.controlText, big && { fontSize: 24 }]}>{label}</Text>
    </Pressable>
  );
}

export default function VideoRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const v = getVideo(id ?? '');
  if (!v) {
    return (
      <Screen tabBar={false}>
        <Body>Bu video bulunamadı.</Body>
        <Button label="Geri dön" onPress={closeGame} />
      </Screen>
    );
  }
  return <Player key={v.id} v={v} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: STAGE.bg, overflow: 'hidden' },
  inner: { flex: 1, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: 12 },
  segments: { flexDirection: 'row', gap: 4, paddingTop: 8 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#3B2E5A1F', overflow: 'hidden' },
  segmentFill: { height: '100%', backgroundColor: '#FF5E97' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  close: { color: STAGE.text, fontSize: 22 },
  title: { flex: 1, color: STAGE.text, fontSize: 16, fontWeight: '900' },
  stage: { flex: 1, width: '100%' },
  pausedOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF99' },
  pausedIcon: { color: STAGE.text, fontSize: 64 },
  controls: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 28, paddingVertical: 14 },
  control: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: STAGE.line,
  },
  controlBig: { width: 70, height: 70, borderRadius: 35 },
  controlText: { color: STAGE.text, fontSize: 20, fontWeight: '900' },
  endTitle: { color: STAGE.text, fontSize: 30, fontWeight: '900', textAlign: 'center' },
  endSub: { color: STAGE.soft, fontSize: 17, fontWeight: '700', textAlign: 'center' },
});
