// Gramer videolarının sahneleri: başlık, liste, kalıp, tablo, baloncuklar, örnek, dönüşüm,
// sık hata, soru. Hepsi reanimated giriş animasyonlarıyla "motion graphics" gibi akar.
// Seslendirme oynatıcıda (video/[id]); dönüşüm sahnesi sesle eşzamanlı döner.
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  BounceIn,
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOut,
  LinearTransition,
  SlideInLeft,
  SlideInRight,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';

import { MASCOT } from '@/components/ui';
import { sentence, type VScene } from '@/data/grammar-videos';
import { sfx } from '@/lib/sfx';
import { speak } from '@/lib/speech';

/** Video sahnesi: açık, gökyüzü mavisi zemin (çocuklar için koyu ekran yok) */
export const STAGE = {
  bg: '#EEF6FF',
  panel: '#FFFFFF',
  text: '#3B2E5A',
  soft: '#7F749C',
  line: '#D9D0EE',
  ok: '#22C55E',
  bad: '#EF4444',
};

const PUNCT = /^[.?!,]$/;
const clean = (w: string) => w.replace(/^\*/, '');

/** Kelimelere kalıcı anahtar ver: aynı kelime iki cümlede aynı anahtarı alır, böylece yer değiştirirken kayar */
function keyed(words: string[]) {
  const seen: Record<string, number> = {};
  return words.map((w) => {
    const base = clean(w).toLowerCase();
    const n = (seen[base] = (seen[base] ?? -1) + 1);
    return { key: `${base}#${n}`, text: clean(w), hi: w.startsWith('*'), punct: PUNCT.test(clean(w)) };
  });
}

/** Arka planda yavaşça dolaşan renkli daireler */
export function Backdrop({ color }: { color: string }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Drift color={color} size={220} x={-60} y={-40} dx={40} dy={30} ms={7000} />
      <Drift color={color} size={160} x={220} y={260} dx={-50} dy={-40} ms={9000} />
      <Drift color={color} size={110} x={40} y={440} dx={60} dy={-20} ms={8000} />
    </View>
  );
}

function Drift({ color, size, x, y, dx, dy, ms }: { color: string; size: number; x: number; y: number; dx: number; dy: number; ms: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration: ms, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [t, ms]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: t.get() * dx }, { translateY: t.get() * dy }] }));
  return (
    <Animated.View
      style={[{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size / 2, backgroundColor: `${color}26` }, style]}
    />
  );
}

/** Sürekli hafifçe zıplayan emoji */
function Bouncy({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    const ease = Easing.inOut(Easing.quad);
    y.set(withDelay(delay, withRepeat(withSequence(withTiming(-10, { duration: 650, easing: ease }), withTiming(0, { duration: 650, easing: ease })), -1)));
  }, [y, delay]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

function Caption({ text, delay }: { text: string; delay: number }) {
  return (
    <Animated.Text entering={FadeInUp.delay(delay).duration(500)} style={styles.caption}>
      {text}
    </Animated.Text>
  );
}

function Chip({ text, hi, color, big }: { text: string; hi?: boolean; color: string; big?: boolean }) {
  return (
    <View style={[styles.chip, big && styles.chipBig, { backgroundColor: hi ? color : STAGE.panel, borderColor: hi ? color : STAGE.line }]}>
      <Text style={[styles.chipText, big && { fontSize: 24 }, hi && { color: '#FFFFFF' }]}>{text}</Text>
    </View>
  );
}

function TitleScene({ s, color }: { s: Extract<VScene, { t: 'title' }>; color: string }) {
  return (
    <View style={styles.center}>
      <Animated.View entering={ZoomIn.springify().damping(9)}>
        <Bouncy>
          <View style={[styles.titleBadge, { backgroundColor: `${color}40`, borderColor: color }]}>
            <Text style={{ fontSize: 72 }}>{s.emoji}</Text>
          </View>
        </Bouncy>
      </Animated.View>
      <Animated.Text entering={FadeInDown.delay(350).duration(500)} style={styles.big}>
        {s.big}
      </Animated.Text>
      <Animated.View entering={FadeIn.delay(700).duration(400)} style={[styles.underline, { backgroundColor: color }]} />
      <Caption text={s.sub} delay={900} />
    </View>
  );
}

function ListScene({ s, color }: { s: Extract<VScene, { t: 'list' }>; color: string }) {
  return (
    <View style={styles.center}>
      <Animated.Text entering={FadeInDown.duration(450)} style={styles.listHead}>
        {s.head}
      </Animated.Text>
      <Animated.View entering={FadeIn.delay(250).duration(400)} style={[styles.underline, { backgroundColor: color }]} />
      <View style={{ gap: 10, width: '100%' }}>
        {s.items.map(([emoji, text], i) => (
          <Animated.View key={text} entering={SlideInLeft.delay(500 + i * 900).springify().damping(14)} style={styles.listItem}>
            <View style={[styles.listBadge, { backgroundColor: `${color}40`, borderColor: color }]}>
              <Text style={{ fontSize: 22 }}>{emoji}</Text>
            </View>
            <Text style={styles.listText}>{text}</Text>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

function ChipsScene({ s, color }: { s: Extract<VScene, { t: 'chips' }>; color: string }) {
  return (
    <View style={styles.center}>
      <Animated.Text entering={FadeIn.duration(300)} style={styles.kicker}>
        {s.head.toLocaleUpperCase('tr')}
      </Animated.Text>
      <View style={styles.wrapRow}>
        {s.chips.map((c, i) => (
          <Animated.View key={c} entering={ZoomIn.delay(300 + i * 320).springify().damping(9)}>
            <Bouncy delay={i * 180}>
              <Chip text={c} hi={i % 3 === 0} color={color} />
            </Bouncy>
          </Animated.View>
        ))}
      </View>
      <Caption text={s.tr} delay={500 + s.chips.length * 320} />
    </View>
  );
}

function RuleScene({ s, color }: { s: Extract<VScene, { t: 'rule' }>; color: string }) {
  return (
    <View style={styles.center}>
      <Animated.Text entering={FadeIn.duration(300)} style={styles.kicker}>
        KALIP
      </Animated.Text>
      <View style={styles.wrapRow}>
        {s.parts.map((p, i) =>
          p === '+' ? (
            <Animated.Text key={i} entering={ZoomIn.delay(250 + i * 420)} style={[styles.plus, { color }]}>
              +
            </Animated.Text>
          ) : (
            <Animated.View key={i} entering={ZoomIn.delay(250 + i * 420).springify().damping(10)}>
              <Chip text={clean(p)} hi={p.startsWith('*')} color={color} big />
            </Animated.View>
          ),
        )}
      </View>
      <Caption text={s.tr} delay={400 + s.parts.length * 420} />
    </View>
  );
}

function TableScene({ s, color }: { s: Extract<VScene, { t: 'table' }>; color: string }) {
  return (
    <View style={styles.center}>
      <View style={{ gap: 10, width: '100%' }}>
        {s.head ? (
          <Animated.View entering={FadeIn.duration(300)} style={styles.tableRow}>
            <Text style={[styles.cell, styles.headCell]}>{s.head[0]}</Text>
            <Text style={styles.arrowGhost}> </Text>
            <Text style={[styles.cell, styles.headCell]}>{s.head[1]}</Text>
          </Animated.View>
        ) : null}
        {s.rows.map(([a, b], i) => (
          <Animated.View key={a} entering={SlideInLeft.delay(200 + i * 800).duration(450)} style={styles.tableRow}>
            <View style={[styles.cellBox, { backgroundColor: STAGE.panel }]}>
              <Text style={styles.cell}>{a}</Text>
            </View>
            <Animated.Text entering={FadeIn.delay(450 + i * 800)} style={[styles.arrow, { color }]}>
              →
            </Animated.Text>
            <Animated.View entering={ZoomIn.delay(550 + i * 800).springify()} style={[styles.cellBox, { backgroundColor: color }]}>
              <Text style={[styles.cell, { fontWeight: '900', color: '#FFFFFF' }]}>{b}</Text>
            </Animated.View>
          </Animated.View>
        ))}
      </View>
      <Caption text={s.tr} delay={500 + s.rows.length * 800} />
    </View>
  );
}

function Words({ words, color, delay = 0 }: { words: string[]; color: string; delay?: number }) {
  return (
    <View style={styles.wrapRow}>
      {keyed(words).map((w, i) =>
        w.punct ? (
          <Animated.Text key={w.key} entering={FadeIn.delay(delay + i * 220)} style={styles.punct}>
            {w.text}
          </Animated.Text>
        ) : (
          <Animated.View key={w.key} entering={FadeInDown.delay(delay + i * 220).springify().damping(12)}>
            <Chip text={w.text} hi={w.hi} color={color} />
          </Animated.View>
        ),
      )}
    </View>
  );
}

function ExampleScene({ s, color, voiced }: { s: Extract<VScene, { t: 'example' }>; color: string; voiced: boolean }) {
  return (
    <View style={styles.center}>
      {s.emoji ? (
        <Animated.View entering={BounceIn.duration(700)}>
          <Bouncy delay={700}>
            <Text style={{ fontSize: 76 }}>{s.emoji}</Text>
          </Bouncy>
        </Animated.View>
      ) : null}
      <Words words={s.words} color={color} delay={300} />
      {voiced ? null : (
        <Animated.View entering={FadeIn.delay(500 + s.words.length * 220)}>
          <Pressable onPress={() => speak(sentence(s.words), 0.85)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Cümleyi dinle">
            <Text style={styles.listen}>🔊 dinle</Text>
          </Pressable>
        </Animated.View>
      )}
      <Caption text={s.tr} delay={600 + s.words.length * 220} />
    </View>
  );
}

function MorphScene({
  s,
  color,
  paused,
  flip,
}: {
  s: Extract<VScene, { t: 'morph' }>;
  color: string;
  paused: boolean;
  /** seslendirmede dışarıdan: ilk cümle okununca döner */
  flip?: boolean;
}) {
  const [timed, setTimed] = useState(false);
  useEffect(() => {
    if (flip !== undefined || timed || paused) return;
    const t = setTimeout(() => setTimed(true), 1900);
    return () => clearTimeout(t);
  }, [flip, timed, paused]);
  const changed = flip ?? timed;
  const words = keyed(changed ? s.to : s.from);
  return (
    <View style={styles.center}>
      <Animated.Text entering={FadeIn.duration(300)} style={styles.kicker}>
        {changed ? 'SONRA' : 'ÖNCE'}
      </Animated.Text>
      <View style={styles.wrapRow}>
        {words.map((w) =>
          w.punct ? (
            <Animated.Text key={w.key} layout={LinearTransition.springify().damping(14)} entering={ZoomIn} exiting={FadeOut.duration(150)} style={styles.punct}>
              {w.text}
            </Animated.Text>
          ) : (
            <Animated.View
              key={w.key}
              layout={LinearTransition.springify().damping(14)}
              entering={changed ? ZoomIn.delay(250).springify() : FadeInDown.duration(400)}
              exiting={FadeOut.duration(200)}>
              <Chip text={w.text} hi={w.hi} color={color} big />
            </Animated.View>
          ),
        )}
      </View>
      {changed ? (
        <>
          <Animated.View entering={SlideInRight.delay(300).duration(400)} style={[styles.label, { borderColor: color }]}>
            <Text style={[styles.labelText, { color }]}>✨ {s.label}</Text>
          </Animated.View>
          <Caption text={s.tr} delay={700} />
        </>
      ) : null}
    </View>
  );
}

function TipScene({ s, color }: { s: Extract<VScene, { t: 'tip' }>; color: string }) {
  const strike = useSharedValue(0);
  useEffect(() => {
    strike.set(withDelay(900, withTiming(1, { duration: 450 })));
  }, [strike]);
  const line = useAnimatedStyle(() => ({ width: `${strike.get() * 100}%` }));
  return (
    <View style={styles.center}>
      <Animated.Text entering={FadeIn.duration(300)} style={styles.kicker}>
        SIK HATA
      </Animated.Text>
      <Animated.View entering={SlideInLeft.duration(450)} style={[styles.tipCard, { borderColor: STAGE.bad }]}>
        <Text style={styles.tipMark}>❌</Text>
        <View>
          <Text style={[styles.tipText, { color: '#D93A4A' }]}>{s.wrong}</Text>
          <Animated.View style={[styles.strike, line]} />
        </View>
      </Animated.View>
      <Animated.View entering={SlideInRight.delay(1500).duration(450)} style={[styles.tipCard, { borderColor: STAGE.ok }]}>
        <Text style={styles.tipMark}>✅</Text>
        <Text style={[styles.tipText, { color: '#1E9A60' }]}>{s.right}</Text>
      </Animated.View>
      <Animated.View entering={FadeInUp.delay(2000)} style={styles.mascotRow}>
        <Text style={{ fontSize: 34 }}>{MASCOT}</Text>
        <View style={[styles.bubble, { borderColor: color }]}>
          <Text style={styles.bubbleText}>{s.tr}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

function QuizScene({ s, color, onDone }: { s: Extract<VScene, { t: 'quiz' }>; color: string; onDone: (ok: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = i === s.answer;
    sfx(ok ? 'correct' : 'wrong');
    setTimeout(() => onDone(ok), ok ? 1100 : 1900);
  };
  const parts = s.q.split('___');
  const fill = picked === null ? '___' : s.options[s.answer];
  return (
    <View style={styles.center}>
      <Animated.Text entering={FadeIn.duration(300)} style={styles.kicker}>
        SIRA SENDE
      </Animated.Text>
      <Animated.Text entering={ZoomIn.springify()} style={styles.question}>
        {parts[0]}
        <Text style={{ color: picked === null ? STAGE.soft : picked === s.answer ? STAGE.ok : color }}>{fill}</Text>
        {parts[1] ?? ''}
      </Animated.Text>
      <View style={{ gap: 10, width: '100%' }}>
        {s.options.map((o, i) => {
          const state = picked === null ? 'idle' : i === s.answer ? 'ok' : i === picked ? 'bad' : 'idle';
          return (
            <Animated.View key={o} entering={FadeInDown.delay(250 + i * 150)}>
              <Pressable
                onPress={() => choose(i)}
                accessibilityRole="button"
                accessibilityLabel={o}
                style={({ pressed }) => [
                  styles.option,
                  {
                    backgroundColor: state === 'ok' ? STAGE.ok : state === 'bad' ? STAGE.bad : STAGE.panel,
                    borderColor: state === 'idle' ? STAGE.line : 'transparent',
                  },
                  pressed && { transform: [{ scale: 0.97 }] },
                ]}>
                <Text style={[styles.optionText, state !== 'idle' && { color: '#FFFFFF' }]}>{o}</Text>
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

export function SceneView({
  scene,
  color,
  paused,
  voiced,
  beat,
  onQuizDone,
}: {
  scene: VScene;
  color: string;
  paused: boolean;
  /** sahne kayıtlı sesle oynuyor */
  voiced: boolean;
  /** okunan klibin sırası (sesliyken), yoksa -1 */
  beat: number;
  onQuizDone: (ok: boolean) => void;
}) {
  switch (scene.t) {
    case 'title':
      return <TitleScene s={scene} color={color} />;
    case 'list':
      return <ListScene s={scene} color={color} />;
    case 'chips':
      return <ChipsScene s={scene} color={color} />;
    case 'rule':
      return <RuleScene s={scene} color={color} />;
    case 'table':
      return <TableScene s={scene} color={color} />;
    case 'example':
      return <ExampleScene s={scene} color={color} voiced={voiced} />;
    case 'morph':
      return <MorphScene s={scene} color={color} paused={paused} flip={voiced ? beat >= 1 : undefined} />;
    case 'tip':
      return <TipScene s={scene} color={color} />;
    case 'quiz':
      return <QuizScene s={scene} color={color} onDone={onQuizDone} />;
  }
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, paddingHorizontal: 20, width: '100%' },
  big: { color: STAGE.text, fontSize: 38, fontWeight: '900', textAlign: 'center' },
  underline: { width: 90, height: 6, borderRadius: 3 },
  caption: { color: STAGE.soft, fontSize: 18, fontWeight: '700', textAlign: 'center', lineHeight: 26 },
  listHead: { color: STAGE.text, fontSize: 30, fontWeight: '900', textAlign: 'center' },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: STAGE.panel, borderRadius: 18, padding: 10, paddingRight: 14 },
  listBadge: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  listText: { flex: 1, color: STAGE.text, fontSize: 18, fontWeight: '800', lineHeight: 24 },
  kicker: { color: STAGE.soft, fontSize: 13, fontWeight: '900', letterSpacing: 2 },
  titleBadge: { width: 130, height: 130, borderRadius: 65, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 8 },
  chip: { borderRadius: 14, borderWidth: 2, paddingHorizontal: 12, paddingVertical: 8 },
  chipBig: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 18 },
  chipText: { color: STAGE.text, fontSize: 20, fontWeight: '800' },
  plus: { fontSize: 30, fontWeight: '900' },
  punct: { color: STAGE.text, fontSize: 26, fontWeight: '900', marginLeft: -4 },
  tableRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  cellBox: { flex: 1, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 10, alignItems: 'center' },
  cell: { color: STAGE.text, fontSize: 19, fontWeight: '700', textAlign: 'center' },
  headCell: { flex: 1, color: STAGE.soft, fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  arrow: { fontSize: 26, fontWeight: '900' },
  arrowGhost: { width: 26 },
  listen: { color: STAGE.soft, fontSize: 15, fontWeight: '800' },
  label: { borderWidth: 2, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  labelText: { fontSize: 16, fontWeight: '900' },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    borderWidth: 2,
    borderRadius: 18,
    padding: 14,
    backgroundColor: STAGE.panel,
  },
  tipMark: { fontSize: 26 },
  tipText: { fontSize: 21, fontWeight: '800' },
  strike: { position: 'absolute', left: 0, top: '50%', height: 3, backgroundColor: STAGE.bad, borderRadius: 2 },
  mascotRow: { flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%' },
  bubble: { flex: 1, borderWidth: 2, borderRadius: 16, padding: 12, backgroundColor: STAGE.panel },
  bubbleText: { color: STAGE.text, fontSize: 16, fontWeight: '700', lineHeight: 22 },
  question: { color: STAGE.text, fontSize: 28, fontWeight: '900', textAlign: 'center' },
  option: { borderWidth: 2, borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  optionText: { color: STAGE.text, fontSize: 20, fontWeight: '800' },
});
