import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, ProgressBar, Row, Screen, Title } from '@/components/ui';
import { isDue, type Grade } from '@/lib/srs';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

const MAX_CARDS = 20;

export default function ReviewScreen() {
  const theme = useTheme();
  const { state, gradeWord } = useStore();

  // oturumun kelime sırası açılışta bir kez belirlenir
  const [queue, setQueue] = useState<string[]>(() => {
    const all = Object.values(state.words);
    const due = all.filter((c) => isDue(c)).sort((a, b) => a.due - b.due);
    const list = due.length > 0 ? due : [...all].sort((a, b) => a.due - b.due); // tekrar zamanı gelen yoksa pratik
    return list.slice(0, MAX_CARDS).map((c) => c.lemma);
  });
  const [practice] = useState(() => !Object.values(state.words).some((c) => isDue(c)));
  const [total] = useState(queue.length);
  const [done, setDone] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const lemma = queue[0];
  const card = lemma ? state.words[lemma] : undefined;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (total === 0) {
    return (
      <Screen tabBar={false}>
        <Title sub="Kitap okurken bilmediğin kelimelere dokunup defterine ekle.">Defterin boş</Title>
        <Button label="Kütüphaneye git" onPress={() => router.replace('/library')} />
      </Screen>
    );
  }

  if (!card) {
    return (
      <Screen tabBar={false}>
        <Title sub={`${done} tekrar yaptın. Kelimeler zamanı gelince yine karşına çıkacak.`}>Süper! 🎉</Title>
        <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
          <Text style={{ fontSize: 56 }}>🧠</Text>
        </Card>
        <Button label="Tamam" onPress={close} />
      </Screen>
    );
  }

  function grade(g: Grade) {
    gradeWord(lemma, g);
    setDone(done + 1);
    setRevealed(false);
    // "Tekrar" denilen kelime bu oturumda sona eklenip yine sorulur
    setQueue(g === 0 ? [...queue.slice(1), lemma] : queue.slice(1));
  }

  const example = card.example?.replace(new RegExp(`\\b(${lemma}\\w*)`, 'i'), '[$1]');

  return (
    <Screen tabBar={false}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Button label="✕ Kapat" variant="ghost" small onPress={close} />
        <Body muted>{practice ? 'Pratik modu' : `${Math.min(done, total)}/${total}`}</Body>
      </Row>
      <ProgressBar value={Math.min(1, done / total)} />

      <Card style={styles.flash}>
        <Text style={[styles.word, { color: theme.text }]}>{card.lemma}</Text>
        <Button label="🔊 Dinle" variant="secondary" small onPress={() => speak(card.lemma)} />
        {example ? (
          <Text style={[styles.example, { color: theme.textSecondary }]} numberOfLines={4}>
            {example}
          </Text>
        ) : null}
        {revealed ? (
          <View style={[styles.answer, { borderTopColor: theme.border }]}>
            <Text style={[styles.meaning, { color: theme.text }]}>{card.meaning}</Text>
          </View>
        ) : null}
      </Card>

      {!revealed ? (
        <Button label="Anlamını göster" onPress={() => setRevealed(true)} />
      ) : (
        <>
          <Body muted style={{ textAlign: 'center' }}>
            Ne kadar iyi hatırladın?
          </Body>
          <Row style={{ gap: 8 }}>
            <Button label="Bilemedim" variant="danger" small style={styles.flex} onPress={() => grade(0)} />
            <Button label="Zor" variant="secondary" small style={styles.flex} onPress={() => grade(1)} />
            <Button label="İyi" variant="primary" small style={styles.flex} onPress={() => grade(2)} />
            <Button label="Kolay" variant="success" small style={styles.flex} onPress={() => grade(3)} />
          </Row>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flash: { alignItems: 'center', paddingVertical: 32, gap: 12 },
  word: { fontSize: 40, fontWeight: '800' },
  example: { fontSize: 16, fontStyle: 'italic', textAlign: 'center', lineHeight: 23 },
  answer: { borderTopWidth: StyleSheet.hairlineWidth, alignSelf: 'stretch', paddingTop: 14, marginTop: 4 },
  meaning: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
});
