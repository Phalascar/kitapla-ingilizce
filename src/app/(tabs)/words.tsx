import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, Row, Screen, Title } from '@/components/ui';
import { isDue, strength, type Strength } from '@/lib/srs';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

const STRENGTH_LABEL: Record<Strength, string> = { yeni: 'Yeni', öğreniliyor: 'Öğreniliyor', öğrenildi: 'Öğrenildi' };

export default function WordsScreen() {
  const theme = useTheme();
  const { state, removeWord } = useStore();
  const cards = Object.values(state.words).sort((a, b) => b.addedAt - a.addedAt);
  const due = cards.filter((c) => isDue(c)).length;
  const count = (s: Strength) => cards.filter((c) => strength(c) === s).length;
  const strengthColor: Record<Strength, string> = { yeni: theme.tint, öğreniliyor: theme.warning, öğrenildi: theme.success };

  return (
    <Screen>
      <Title sub="Okurken eklediğin kelimeler burada. Unutmadan tekrar ettiriyoruz.">Kelime Defterim</Title>

      <Row style={{ gap: 12 }}>
        {(['yeni', 'öğreniliyor', 'öğrenildi'] as Strength[]).map((s) => (
          <Card key={s} style={styles.stat}>
            <Text style={[styles.statBig, { color: strengthColor[s] }]}>{count(s)}</Text>
            <Body muted style={{ fontSize: 13, textAlign: "center" }}>{STRENGTH_LABEL[s]}</Body>
          </Card>
        ))}
      </Row>

      {cards.length > 0 ? (
        <Button
          label={due > 0 ? `🧠 Tekrar et (${due} kelime)` : '🧠 Pratik yap'}
          variant={due > 0 ? 'primary' : 'secondary'}
          onPress={() => router.push('/review')}
        />
      ) : (
        <Card>
          <Body>Defterin henüz boş.</Body>
          <Body muted>Kütüphaneden bir kitap aç, bilmediğin kelimeye dokun ve “Deftere ekle”ye bas.</Body>
          <Button label="Kütüphaneye git" onPress={() => router.navigate('/library')} />
        </Card>
      )}

      <View style={{ gap: 8 }}>
        {cards.map((c) => {
          const s = strength(c);
          return (
            <Card key={c.lemma} style={{ paddingVertical: 12 }}>
              <Row>
                <Pressable onPress={() => speak(c.lemma)} hitSlop={8}>
                  <Text style={{ fontSize: 20 }}>🔊</Text>
                </Pressable>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.word, { color: theme.text }]}>{c.lemma}</Text>
                  <Text style={{ color: theme.textSecondary }} numberOfLines={2}>
                    {c.meaning}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Text style={{ color: strengthColor[s], fontWeight: '700', fontSize: 12 }}>{STRENGTH_LABEL[s]}</Text>
                  <Pressable onPress={() => removeWord(c.lemma)} hitSlop={8} accessibilityLabel={`${c.lemma} sil`}>
                    <Text style={{ color: theme.textSecondary, fontSize: 13 }}>Sil</Text>
                  </Pressable>
                </View>
              </Row>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stat: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 14 },
  statBig: { fontSize: 26, fontWeight: '800' },
  word: { fontSize: 18, fontWeight: '700' },
});
