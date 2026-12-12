// İlk açılış: tanışma, günde kaç kelime, ses çalışıyor mu? Sonra doğrudan ilk derse gider.
// Uygulama çocuklar için: "kim öğreniyor" sorusu ve seviye testi yok.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInRight, ZoomIn } from 'react-native-reanimated';

import { Body, Button, Mascot, Row, Screen } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { sfx } from '@/lib/sfx';
import { checkVoices, showTtsHelp, speak } from '@/lib/speech';
import { useStore } from '@/lib/store';

const GOALS = [
  { n: 3, title: 'Rahat', sub: 'Günde 3 yeni kelime · ~5 dk', emoji: '🐢' },
  { n: 5, title: 'Normal', sub: 'Günde 5 yeni kelime · ~10 dk', emoji: '🚲' },
  { n: 8, title: 'Ciddi', sub: 'Günde 8 yeni kelime · ~15 dk', emoji: '🚀' },
  { n: 10, title: 'Çok ciddi', sub: 'Günde 10 yeni kelime · ~20 dk', emoji: '🔥' },
];

function BigChoice({
  emoji,
  title,
  sub,
  active,
  onPress,
}: {
  emoji: string;
  title: string;
  sub: string;
  active?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={() => {
        sfx('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${sub}`}
      accessibilityState={{ selected: !!active }}
      style={({ pressed }) => [
        styles.choice,
        {
          backgroundColor: active ? theme.tintSoft : theme.backgroundElement,
          borderColor: active ? theme.tint : theme.border,
        },
        pressed && { borderBottomWidth: 2, marginTop: 3 },
      ]}>
      <Text style={{ fontSize: 40 }}>{emoji}</Text>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.choiceTitle, { color: theme.text }]}>{title}</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 15, fontWeight: '600' }}>{sub}</Text>
      </View>
    </Pressable>
  );
}

function Dots({ step }: { step: number }) {
  const theme = useTheme();
  return (
    <Row style={{ gap: 6, justifyContent: 'center' }}>
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={{ width: i === step ? 28 : 10, height: 10, borderRadius: 5, backgroundColor: i <= step ? theme.tint : theme.border }}
        />
      ))}
    </Row>
  );
}

export default function WelcomeScreen() {
  const theme = useTheme();
  const { state, finishOnboarding, markDailyShown } = useStore();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState(3);
  const [heard, setHeard] = useState<boolean | null>(null);
  const [voices, setVoices] = useState<string | null>(null);

  const testSound = () => {
    speak('Hello! Let’s play with English!', 0.9);
    void checkVoices().then((v) =>
      setVoices(v.english ? `Telefonunda ${v.english} İngilizce ses bulundu.` : 'Telefonunda İngilizce ses bulunamadı.'),
    );
  };

  const finish = () => {
    finishOnboarding({ kid: true, newPerDay: goal, level: state.level ?? 'A1' });
    markDailyShown();
    router.replace('/daily');
  };

  return (
    <Screen>
      <Dots step={step} />

      {step === 0 ? (
        <Animated.View key="who" entering={FadeInRight.duration(250)} style={styles.page}>
          <Animated.View entering={ZoomIn.springify()} style={styles.hello}>
            <Text style={{ fontSize: 110 }}>🐛</Text>
          </Animated.View>
          <Text style={[styles.helloTitle, { color: theme.text }]}>Merhaba! Ben Kıpır.</Text>
          <Body muted style={{ textAlign: 'center', fontSize: 18, lineHeight: 26 }}>
            Kitap kurduyum. Seninle resimlerle, oyunlarla ve hikâyelerle İngilizce öğreneceğiz!
          </Body>
          <Button label="Tanışalım  ▶" variant="primary" onPress={() => setStep(1)} />
        </Animated.View>
      ) : null}

      {step === 1 ? (
        <Animated.View key="goal" entering={FadeInRight.duration(250)} style={styles.page}>
          <Mascot text="Her gün biraz oynayalım! Günde kaç yeni kelime?" />
          {GOALS.slice(0, 3).map((g) => (
            <BigChoice key={g.n} emoji={g.emoji} title={g.title} sub={g.sub} active={goal === g.n} onPress={() => setGoal(g.n)} />
          ))}
          <Button label="Devam  ▶" onPress={() => setStep(2)} />
          <Button label="← Geri" variant="ghost" onPress={() => setStep(0)} />
        </Animated.View>
      ) : null}

      {step === 2 ? (
        <Animated.View key="sound" entering={FadeInRight.duration(250)} style={styles.page}>
          <Mascot text="Derslerde kelimeleri sesli okuyacağım. Bir deneyelim: düğmeye bas, ses geliyor mu?" />
          <Pressable
            onPress={testSound}
            accessibilityRole="button"
            accessibilityLabel="Sesi dene"
            style={({ pressed }) => [
              styles.speaker,
              { backgroundColor: theme.sky, borderColor: theme.heroDark },
              pressed && { borderBottomWidth: 3, marginTop: 4 },
            ]}>
            <Text style={{ fontSize: 56 }}>🔊</Text>
            <Text style={styles.speakerText}>Sesi dene</Text>
          </Pressable>
          {voices ? <Body muted style={{ textAlign: 'center' }}>{voices}</Body> : null}
          <Row style={{ gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button label="👍 Duydum" variant={heard === true ? 'success' : 'secondary'} onPress={() => setHeard(true)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="👎 Ses yok"
                variant={heard === false ? 'danger' : 'secondary'}
                onPress={() => {
                  setHeard(false);
                  showTtsHelp();
                }}
              />
            </View>
          </Row>
          {heard === false ? (
            <Body muted>
              Önce telefonun medya sesini aç. Yine olmazsa “Google Konuşma Hizmetleri”ni kurup İngilizce sesi indir. Ses
              olmadan da devam edebilirsin; Ben › Ayarlar’dan tekrar deneyebilirsin.
            </Body>
          ) : null}

          <Button label="Hadi başlayalım! 🎈" variant="gold" onPress={finish} />
          <Button label="← Geri" variant="ghost" onPress={() => setStep(1)} />
        </Animated.View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { gap: 14 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 22,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  choiceTitle: { fontSize: 20, fontWeight: '900' },
  speaker: {
    alignSelf: 'center',
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 2,
    borderBottomWidth: 7,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  speakerText: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
  hello: { alignSelf: 'center', width: 170, height: 170, borderRadius: 85, backgroundColor: '#D9F6E6', alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  helloTitle: { fontSize: 30, fontWeight: '900', textAlign: 'center' },
});
