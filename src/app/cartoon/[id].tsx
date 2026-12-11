// Çizgi Ders: sahne sahne animasyonlu kelime anlatımı, sonunda resimli mini sınav.
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  BounceIn,
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';

import { cartoonStars } from '@/components/cartoon-strip';
import { closeGame, GameScreen, ScorePill } from '@/components/game-ui';
import { Body, Button, MASCOT, ProgressBar } from '@/components/ui';
import { type Cartoon, cartoonKey, getCartoon, type Say, type Scene } from '@/data/cartoons';
import { PICTURES } from '@/data/pictures';
import { useTheme } from '@/hooks/use-theme';
import { shuffle } from '@/lib/games/pool';
import { sfx } from '@/lib/sfx';
import { speak, stopSpeaking } from '@/lib/speech';
import { useStore } from '@/lib/store';

const QUESTIONS = 4;
const sceneEmoji = (s: Scene) => s.pic ?? PICTURES[s.w] ?? '❓';
const CONFETTI = [
  { e: '🎉', top: 10, left: 20 },
  { e: '⭐', top: 30, right: 20 },
  { e: '🎈', top: 150, left: 0 },
  { e: '✨', top: 190, right: 0 },
  { e: '🌟', top: 70, left: 50 },
  { e: '🎊', top: 170, right: 50 },
];
const XP = 10;

/** Sürekli hafifçe zıplayan sarmalayıcı */
function Bob({ children, height = 14, ms = 750 }: { children: ReactNode; height?: number; ms?: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    const ease = Easing.inOut(Easing.quad);
    y.set(withRepeat(withSequence(withTiming(-height, { duration: ms, easing: ease }), withTiming(0, { duration: ms, easing: ease })), -1));
  }, [y, height, ms]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Arka planda yavaşça büyüyüp küçülen renkli daire */
function Glow({ color }: { color: string }) {
  const s = useSharedValue(1);
  useEffect(() => {
    s.set(withRepeat(withTiming(1.08, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [s]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  return <Animated.View style={[styles.glow, { backgroundColor: `${color}2E` }, style]} />;
}

/** Kıpır'ın konuşma balonu: İngilizce cümle + Türkçesi */
function SpeechBubble({ line, color }: { line: Say; color: string }) {
  const theme = useTheme();
  return (
    <Animated.View entering={FadeInUp.delay(450).duration(400)} style={styles.speechRow}>
      <Bob height={5} ms={500}>
        <Text style={{ fontSize: 40 }}>{MASCOT}</Text>
      </Bob>
      <Pressable
        onPress={() => speak(line[0], 0.85)}
        accessibilityRole="button"
        accessibilityLabel={`Tekrar dinle: ${line[0]}`}
        style={[styles.bubble, { backgroundColor: theme.backgroundElement, borderColor: color }]}>
        <Text style={[styles.say, { color: theme.text }]}>🔊 {line[0]}</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 14, fontWeight: '600' }}>{line[1]}</Text>
      </Pressable>
    </Animated.View>
  );
}

/** Sahnenin resmi: büyük emoji, sayılarda tek tek beliren emojiler */
function Picture({ scene, size = 150 }: { scene: Scene; size?: number }) {
  const pic = sceneEmoji(scene);
  if (scene.count) {
    const fs = scene.count <= 2 ? 90 : scene.count <= 4 ? 70 : 56;
    return (
      <View style={styles.countWrap}>
        {Array.from({ length: scene.count }, (_, i) => (
          <Animated.Text key={i} entering={ZoomIn.delay(250 + i * 320).springify()} style={{ fontSize: fs, lineHeight: fs * 1.2 }}>
            {pic}
          </Animated.Text>
        ))}
      </View>
    );
  }
  return (
    <View>
      <Animated.View entering={ZoomIn.springify().damping(9)}>
        <Bob>
          <Text style={{ fontSize: size, lineHeight: size * 1.2, textAlign: 'center' }}>{pic}</Text>
        </Bob>
      </Animated.View>
      {scene.side ? (
        <Animated.Text entering={BounceIn.delay(600)} style={styles.side}>
          {scene.side}
        </Animated.Text>
      ) : null}
    </View>
  );
}

function Stage({ color, children }: { color: string; children: ReactNode }) {
  return (
    <View style={styles.stage}>
      <Glow color={color} />
      {children}
    </View>
  );
}

function QuizTile({ scene, state, onPress }: { scene: Scene; state: 'idle' | 'ok' | 'bad'; onPress: () => void }) {
  const theme = useTheme();
  const pic = sceneEmoji(scene);
  const n = scene.count ?? 1;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={scene.w}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: state === 'ok' ? theme.successSoft : state === 'bad' ? theme.dangerSoft : theme.backgroundElement,
          borderColor: state === 'ok' ? theme.success : state === 'bad' ? theme.danger : theme.border,
        },
        pressed && { transform: [{ scale: 0.95 }] },
      ]}>
      <Text style={{ fontSize: n > 1 ? 26 : 64, textAlign: 'center' }}>{Array.from({ length: n }, () => pic).join('')}</Text>
      {state !== 'idle' ? <Text style={{ color: theme.text, fontWeight: '800' }}>{scene.w}</Text> : null}
    </Pressable>
  );
}

type Question = { answer: Scene; options: Scene[] };

function makeQuiz(c: Cartoon): Question[] {
  return shuffle(c.scenes)
    .slice(0, QUESTIONS)
    .map((answer) => ({ answer, options: shuffle([answer, ...shuffle(c.scenes.filter((s) => s.w !== answer.w)).slice(0, 3)]) }));
}

function Player({ c }: { c: Cartoon }) {
  const theme = useTheme();
  const { state, recordGame } = useStore();
  const n = c.scenes.length;
  // 0: selam, 1..n: sahneler, n+1..n+QUESTIONS: sınav, sonrası: bitti
  const [step, setStep] = useState(0);
  const [quiz, setQuiz] = useState(() => makeQuiz(c));
  const [picked, setPicked] = useState<Record<string, 'ok' | 'bad'>>({});
  const [score, setScore] = useState(0);
  const recorded = useRef(false);
  const [best, setBest] = useState(() => state.games[cartoonKey(c.id)]?.best ?? 0);

  const qi = step - n - 1;
  const done = step > n + QUESTIONS;
  const scene = step >= 1 && step <= n ? c.scenes[step - 1] : null;
  const question = qi >= 0 && qi < QUESTIONS ? quiz[qi] : null;

  // her adımda anlatımı oku
  useEffect(() => {
    if (step === 0) speak(c.hello[0], 0.85);
    else if (scene) speak(scene.say[0], 0.85);
    else if (question) speak(question.answer.w, 0.8);
    else if (done) speak(c.bye[0], 0.85);
  }, [step, c, scene, question, done]);

  useEffect(() => () => stopSpeaking(), []);

  const next = () => {
    sfx('tap');
    setStep(step + 1);
  };

  const answer = (s: Scene) => {
    if (!question || picked[question.answer.w] === 'ok') return;
    const firstTry = !Object.keys(picked).length;
    if (s.w === question.answer.w) {
      sfx('correct');
      speak(s.say[0], 0.85);
      const total = score + (firstTry ? 1 : 0);
      setScore(total);
      setPicked({ ...picked, [s.w]: 'ok' });
      setTimeout(() => {
        setPicked({});
        if (qi + 1 >= QUESTIONS && !recorded.current) {
          recorded.current = true;
          recordGame(cartoonKey(c.id), total * 25, XP);
          sfx('complete');
        }
        setStep((v) => v + 1);
      }, 1400);
    } else {
      sfx('wrong');
      setPicked({ ...picked, [s.w]: 'bad' });
    }
  };

  const again = () => {
    recorded.current = false;
    setBest(Math.max(best, score * 25));
    setQuiz(makeQuiz(c));
    setPicked({});
    setScore(0);
    setStep(0);
  };

  const total = n + QUESTIONS + 1;
  const right = <ScorePill label={done ? '🎉' : question ? `❓ ${qi + 1}/${QUESTIONS}` : `${Math.min(step, n)}/${n}`} />;

  return (
    <GameScreen title={`${c.emoji} ${c.title}`} right={right} scroll>
      <ProgressBar value={Math.min(step, total) / total} color={c.color} />

      {step === 0 ? (
        <View key="hello" style={{ gap: 14 }}>
          <Stage color={c.color}>
            <Animated.View entering={ZoomIn.springify().damping(8)}>
              <Bob height={18}>
                <Text style={{ fontSize: 150, lineHeight: 180 }}>{c.emoji}</Text>
              </Bob>
            </Animated.View>
          </Stage>
          <SpeechBubble line={c.hello} color={c.color} />
          <Button label="Başla ▶" onPress={next} />
        </View>
      ) : null}

      {scene ? (
        <View key={`scene-${step}`} style={{ gap: 14 }}>
          <Stage color={c.color}>
            <Picture scene={scene} />
          </Stage>
          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={{ alignItems: 'center' }}>
            <Text style={[styles.word, { color: c.color }]}>{scene.w}</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 17, fontWeight: '700' }}>{scene.tr}</Text>
          </Animated.View>
          <SpeechBubble line={scene.say} color={c.color} />
          <Button label={step === n ? 'Haydi oynayalım! 🎮' : 'Sonraki ▶'} onPress={next} />
        </View>
      ) : null}

      {question ? (
        <View key={`q-${qi}`} style={{ gap: 14 }}>
          <Animated.View entering={FadeIn} style={{ alignItems: 'center', gap: 8 }}>
            <Body muted>Dinle ve doğru resme dokun!</Body>
            <Pressable
              onPress={() => speak(question.answer.w, 0.8)}
              accessibilityRole="button"
              accessibilityLabel="Kelimeyi tekrar dinle"
              style={({ pressed }) => [styles.listen, { backgroundColor: c.color }, pressed && { opacity: 0.8 }]}>
              <Text style={styles.listenText}>🔊 {question.answer.w}</Text>
            </Pressable>
          </Animated.View>
          <View style={styles.grid}>
            {question.options.map((s) => (
              <QuizTile key={s.w} scene={s} state={picked[s.w] ?? 'idle'} onPress={() => answer(s)} />
            ))}
          </View>
        </View>
      ) : null}

      {done ? (
        <View key="done" style={{ gap: 14 }}>
          <Stage color={c.color}>
            {CONFETTI.map(({ e, ...pos }, i) => (
              <Animated.Text key={e} entering={BounceIn.delay(150 * i)} style={[styles.confetti, pos]}>
                {e}
              </Animated.Text>
            ))}
            <Animated.View entering={ZoomIn.springify().damping(8)}>
              <Bob height={16}>
                <Text style={{ fontSize: 120, lineHeight: 150 }}>{c.emoji}</Text>
              </Bob>
            </Animated.View>
          </Stage>
          <Animated.View entering={FadeInDown.delay(300)} style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 34, letterSpacing: 4 }}>
              {[0, 1, 2].map((i) => (i < cartoonStars(score * 25) ? '⭐' : '☆')).join('')}
            </Text>
            <Text style={[styles.word, { color: theme.text, fontSize: 26 }]}>
              {score}/{QUESTIONS} doğru · +{XP} XP
            </Text>
            {score * 25 > best && best > 0 ? <Body muted>🏆 Yeni rekor!</Body> : null}
          </Animated.View>
          <SpeechBubble line={c.bye} color={c.color} />
          <Button label="🔁 Baştan izle" variant="secondary" onPress={again} />
          <Button label="Bitir" variant="success" onPress={closeGame} />
        </View>
      ) : null}
    </GameScreen>
  );
}

export default function CartoonRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = getCartoon(id ?? '');
  if (!c) {
    return (
      <GameScreen title="Çizgi Ders">
        <Body>Bu ders bulunamadı.</Body>
        <Button label="Geri dön" onPress={closeGame} />
      </GameScreen>
    );
  }
  return <Player key={c.id} c={c} />;
}

const styles = StyleSheet.create({
  stage: { height: 260, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  glow: { position: 'absolute', width: 240, height: 240, borderRadius: 120 },
  countWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', maxWidth: 300, gap: 4 },
  side: { position: 'absolute', right: -40, bottom: 0, fontSize: 56 },
  word: { fontSize: 42, fontWeight: '900' },
  speechRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bubble: { flex: 1, borderWidth: 2, borderRadius: 18, padding: 12, gap: 4 },
  say: { fontSize: 18, fontWeight: '800', lineHeight: 24 },
  listen: { borderRadius: 999, paddingHorizontal: 28, paddingVertical: 14 },
  listenText: { color: '#FFFFFF', fontSize: 26, fontWeight: '900' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  tile: {
    width: '46%',
    aspectRatio: 1.15,
    borderRadius: 20,
    borderWidth: 2,
    borderBottomWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    gap: 4,
  },
  confetti: { position: 'absolute', fontSize: 34 },
});
