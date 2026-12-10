import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import { BackLink, Body, Button, Card, Row, Screen } from '@/components/ui';
import { WordHeader, WordRelations, WordSenses } from '@/components/word-details';
import { getBook } from '@/lib/data';
import { entryMeaning, useDictEntry } from '@/lib/dictionary';
import { strength } from '@/lib/srs';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

const STRENGTH: Record<string, string> = { yeni: '🆕 Yeni', öğreniliyor: '🌱 Öğreniliyor', öğrenildi: '🌳 Öğrenildi' };

export default function WordScreen() {
  const theme = useTheme();
  const { w } = useLocalSearchParams<{ w: string }>();
  const word = decodeURIComponent(w ?? '');
  const { entry, loading, error } = useDictEntry(word);
  const { state, addWord, removeWord } = useStore();
  const lemma = entry?.w ?? word.toLowerCase();
  const card = state.words[lemma];
  const book = card?.bookId ? getBook(card.bookId) : undefined;

  return (
    <Screen tabBar={false}>
      <BackLink />
      <WordHeader entry={entry} word={word} />

      {loading ? (
        <ActivityIndicator color={theme.tint} style={{ marginTop: 24 }} />
      ) : !entry ? (
        <Card>
          <Body>{error ? 'Sözlük yüklenemedi. Bağlantını kontrol edip tekrar dene.' : 'Bu kelime sözlükte yok.'}</Body>
          {card ? <Body muted>Defterindeki anlamı: {card.meaning}</Body> : null}
        </Card>
      ) : (
        <>
          <Card>
            <WordSenses entry={entry} />
          </Card>

          <Card style={card ? { borderColor: theme.success } : undefined}>
            {card ? (
              <>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={[styles.deckTitle, { color: theme.text }]}>📒 Defterinde</Text>
                  <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>{STRENGTH[strength(card)]}</Text>
                </Row>
                <Body>{card.meaning}</Body>
                {card.example ? <Body muted style={{ fontStyle: 'italic' }}>“{card.example}”</Body> : null}
                {book ? <Body muted style={{ fontSize: 13 }}>📖 {book.t}</Body> : null}
                <Button label="Defterden çıkar" variant="ghost" small onPress={() => removeWord(lemma)} />
              </>
            ) : (
              <>
                <Body muted>Bu kelimeyi defterine ekle, unutmadan önce sana tekrar ettirelim.</Body>
                <Button label="➕ Deftere ekle" variant="success" onPress={() => addWord(lemma, entryMeaning(entry))} />
              </>
            )}
          </Card>

          <WordRelations entry={entry} onOpen={(x) => router.push({ pathname: '/word/[w]', params: { w: x } })} />

          <Text style={{ color: theme.textSecondary, fontSize: 12, lineHeight: 17 }}>
            Sözlük: Vikisözlük (CC BY-SA 4.0) ve Open English WordNet (CC BY 4.0) verilerinden derlendi.
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  deckTitle: { fontSize: 17, fontWeight: '700' },
});
