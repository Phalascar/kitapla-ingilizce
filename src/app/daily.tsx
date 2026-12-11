// Günün dersi: uygulama açılınca seni karşılar; kelime öğrenme, tekrar, cümle kurma,
// dinleme ve konuşmayı tek bir derste yaptırır. Bitince günün serisi uzar.
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { LessonRunner } from '@/components/lesson-runner';
import { Body, Button, Card, Mascot, Pill, Row, Screen } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { nextLesson } from '@/lib/grammar';
import { dailySession } from '@/lib/lesson';
import { currentStreak, useStore, XP } from '@/lib/store';
import { TIERS, tierForLevel, tierStats } from '@/lib/vocab';

export default function DailyScreen() {
  const theme = useTheme();
  const { state, answerGrammar } = useStore();
  // aynı gün ikinci derste başka cümleler gelsin
  const [plan] = useState(() => dailySession(state, state.today.daily));
  const [running, setRunning] = useState(false);
  const done = state.today.completed;
  const streak = currentStreak(state);
  const tier = TIERS.find((t) => t.id === tierForLevel(state.level)) ?? TIERS[0];
  const ts = tierStats(tier.id, state.vocab);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (running) {
    return (
      <LessonRunner
        steps={plan.steps}
        daily
        onQuiz={(step, ok) => {
          // öğrenilmiş bir dersin hatırlatma sorusuysa dersin tekrar kutusunu güncelle
          if (step.lesson && step.tag?.startsWith('Gramer') && state.grammar[step.lesson]?.done) answerGrammar(step.lesson, ok);
        }}
        onExit={() => setRunning(false)}
        onDone={() => router.replace('/')}
        finishLabel="Harika, devam!"
      />
    );
  }

  const kid = state.settings.kid;
  // çocuk modunda gramer önerisi gösterilmez
  const grammarLesson = kid ? undefined : nextLesson(state.grammar, state.level);

  return (
    <Screen tabBar={false}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Button label="✕" variant="ghost" small onPress={close} />
        <Row style={{ gap: 8 }}>
          <Pill icon="🔥" label={streak} color={theme.fire} />
          <Pill icon="⭐" label={state.xp} color={theme.gold} />
        </Row>
      </Row>

      <Animated.View entering={FadeInDown.duration(350)}>
        <Mascot
          size={64}
          text={
            done
              ? 'Bugünkü dersi bitirdin, serin güvende! 🔥 İstersen bir ders daha yapabiliriz.'
              : streak > 0
                ? `Hoş geldin! ${streak} günlük serin var, bugün de koruyalım. Hazır mısın?`
                : kid
                  ? 'Merhaba! Ben Kıpır. 🐛 Kelimeyi dinle, doğru resmi bul. Hazır mısın?'
                  : 'Merhaba! Ben Kıpır. Bugün birlikte kelime öğrenip cümle kuracağız ve biraz konuşacağız!'
          }
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).duration(350)}>
        <Card style={[styles.hero, { backgroundColor: theme.hero, borderColor: theme.heroDark }]}>
          <Text style={styles.heroTitle}>{done ? 'Bir ders daha 💪' : 'Günün dersi ☀️'}</Text>
          <Text style={styles.heroSub}>
            Yaklaşık {kid ? 3 : 5} dakika · {plan.steps.length} adım · +{XP.day} XP seri ödülü
          </Text>
          <View style={styles.parts}>
            {plan.parts.map((p) => (
              <View key={p.label} style={styles.part}>
                <Text style={{ fontSize: 22 }}>{p.icon}</Text>
                <Text style={styles.partText}>
                  {p.count} {p.label}
                </Text>
              </View>
            ))}
          </View>
          <Button label={done ? 'Bir ders daha yap' : 'Başla!'} variant="gold" onPress={() => setRunning(true)} />
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(240).duration(350)} style={{ gap: 12 }}>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              {tier.emoji} Kelime Kulesi · {tier.name}
            </Text>
            <Text style={{ color: theme.textSecondary, fontWeight: '800' }}>
              {ts.seen}/{ts.total}
            </Text>
          </Row>
          <Body muted>Derste yeni kelimeler bu listeden gelir. Bilmediğin kelimede “Bilmiyorum, öğret” de, sana öğreteyim.</Body>
        </Card>
        {grammarLesson ? (
          <Card onPress={() => router.push({ pathname: '/grammar/[id]', params: { id: grammarLesson.id } })}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>✍️ Gramer Yolu’nda sıradaki</Text>
            <Body>
              {grammarLesson.title} <Text style={{ color: theme.textSecondary }}>({grammarLesson.en})</Text>
            </Body>
            <Text style={{ color: theme.tint, fontWeight: '800' }}>Derse git ›</Text>
          </Card>
        ) : null}
      </Animated.View>

      {!done ? <Button label="Şimdi değil" variant="ghost" onPress={close} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 12, paddingVertical: 20 },
  heroTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: '900' },
  heroSub: { color: '#FFFFFFD9', fontSize: 15, fontWeight: '700' },
  parts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  part: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  partText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  cardTitle: { fontSize: 17, fontWeight: '900' },
});
