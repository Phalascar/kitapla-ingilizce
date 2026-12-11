// İlk açılış: kim öğreniyor (çocuk / yetişkin), günde ne kadar, ses çalışıyor mu?
// Üç kısa soru; sonra doğrudan ilk derse (ya da seviye testine) gider.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInRight, ZoomIn } from 'react-native-reanimated';

import { Body, Button, Mascot, Row, Screen } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { sfx } from '@/lib/sfx';
import { checkVoices, showTtsHelp, speak } from '@/lib/speech';
import { useStore } from '@/lib/store';

type Who = 'kid' | 'adult';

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
  const { state, finishOnboarding, setSettings, markDailyShown } = useStore();
  const [step, setStep] = useState(0);
  const [who, setWho] = useState<Who | null>(null);
  const [goal, setGoal] = useState(5);
  const [heard, setHeard] = useState<boolean | null>(null);
  const [voices, setVoices] = useState<string | null>(null);
  const kid = who === 'kid';

  const pickWho = (w: Who) => {
    setWho(w);
    // çocuk seçilince tema hemen tatlı renklere döner
    setSettings({ kid: w === 'kid' });
    setGoal(w === 'kid' ? 3 : 5);
    setStep(1);
  };

  const testSound = () => {
    speak(kid ? 'Hello! Let’s play with English!' : 'Hello! Let’s learn English together.', 0.9);
    void checkVoices().then((v) =>
      setVoices(v.english ? `Telefonunda ${v.english} İngilizce ses bulundu.` : 'Telefonunda İngilizce ses bulunamadı.'),
    );
  };

  const finish = (mode: 'start' | 'test') => {
    finishOnboarding({ kid, newPerDay: goal, level: mode === 'start' ? (state.level ?? 'A1') : undefined });
    if (mode === 'test') {
      router.replace('/test');
      return;
    }
    markDailyShown();
    router.replace('/daily');
  };

  return (
    <Screen>
      <Dots step={step} />

      {step === 0 ? (
        <Animated.View key="who" entering={FadeInRight.duration(250)} style={styles.page}>
          <Animated.View entering={ZoomIn.springify()}>
            <Mascot size={70} text="Merhaba! Ben Kıpır, kitap kurdu. 🐛 Seninle İngilizce öğreneceğiz. Önce söyle: kim öğreniyor?" />
          </Animated.View>
          <BigChoice emoji="🧒" title="Çocuk" sub="Resimli sorular, tatlı renkler, kısa dersler" onPress={() => pickWho('kid')} />
          <BigChoice emoji="🧑" title="Genç ya da yetişkin" sub="Kelime, gramer, kitaplar ve TOEFL" onPress={() => pickWho('adult')} />
        </Animated.View>
      ) : null}

      {step === 1 ? (
        <Animated.View key="goal" entering={FadeInRight.duration(250)} style={styles.page}>
          <Mascot text={kid ? 'Her gün biraz oynayalım! Günde kaç kelime?' : 'Günde ne kadar zaman ayırabilirsin? Sonra Ayarlar’dan değiştirebilirsin.'} />
          {(kid ? GOALS.slice(0, 3) : GOALS).map((g) => (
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

          {kid ? (
            <Button label="Hadi başlayalım! 🎈" variant="gold" onPress={() => finish('start')} />
          ) : state.testDone ? (
            <Button label="İlk dersime başla 🚀" variant="gold" onPress={() => finish('start')} />
          ) : (
            <View style={{ gap: 10 }}>
              <Text style={[styles.q, { color: theme.text }]}>İngilizcen ne durumda?</Text>
              <BigChoice emoji="🌱" title="Sıfırdan başlıyorum" sub="A1’den, en temel kelimelerle" onPress={() => finish('start')} />
              <BigChoice emoji="🎯" title="Biraz biliyorum" sub="3 dakikalık testle seviyemi bulalım" onPress={() => finish('test')} />
            </View>
          )}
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
  q: { fontSize: 20, fontWeight: '900', marginTop: 6 },
});
