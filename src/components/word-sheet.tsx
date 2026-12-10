import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type LayoutChangeEvent } from 'react-native';

import { Button, LevelBadge, Row } from '@/components/ui';
import { WordSenses } from '@/components/word-details';
import { MaxContentWidth } from '@/constants/theme';
import { AI_AVAILABLE, AiError, explainWord, type Explanation } from '@/lib/ai';
import type { Level, WordInfo } from '@/lib/data';
import { entryMeaning, useDictEntry } from '@/lib/dictionary';
import { speak } from '@/lib/speech';
import { useTheme } from '@/hooks/use-theme';

type AiState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; result: Explanation }
  | { status: 'error'; message: string };

/** Okurken dokunulan kelimenin anlamını gösteren alt panel. */
export function WordSheet({
  info,
  raw,
  sentence,
  level,
  inDeck,
  onAdd,
  onRemove,
  onClose,
  onLayout,
}: {
  info: WordInfo;
  /** metindeki yazılışı (büyük/küçük harf korunmuş) */
  raw: string;
  sentence: string;
  /** okuyucunun seviyesi: yapay zekâ açıklamayı buna göre sadeleştirir */
  level?: Level;
  inDeck: boolean;
  onAdd: (meaning: string) => void;
  onRemove: () => void;
  onClose: () => void;
  onLayout?: (e: LayoutChangeEvent) => void;
}) {
  const theme = useTheme();
  const [custom, setCustom] = useState('');
  const [ai, setAi] = useState<AiState>({ status: 'idle' });
  // ayrıntılı sözlük maddesi (çekimler, türler) arkadan yüklenir
  const { entry } = useDictEntry(info.meaning ? info.lemma : raw);
  const isName = !info.meaning && !entry && /^[A-Z]/.test(raw);
  const aiResult = ai.status === 'done' ? ai.result : null;

  // panel açılınca kelimeyi sesli oku (her kelime için panel yeniden oluşturulur: key)
  useEffect(() => {
    speak(raw);
  }, [raw]);

  async function askAi() {
    setAi({ status: 'loading' });
    try {
      const result = await explainWord({ word: raw, sentence, level });
      setAi({ status: 'done', result });
    } catch (e) {
      setAi({ status: 'error', message: e instanceof AiError ? e.message : 'Bir şeyler ters gitti. Tekrar dene.' });
    }
  }

  // deftere: elle yazılan > yapay zekânın bu cümledeki anlamı > sözlük anlamı
  const meaningToSave = custom.trim() || aiResult?.meaning || (entry ? entryMeaning(entry) : '') || info.meaning || '';
  const wordLevel = entry?.l ?? info.level;

  return (
    <View
      onLayout={onLayout}
      style={[styles.sheet, { backgroundColor: theme.background, borderColor: theme.border }]}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row style={{ flex: 1, flexWrap: 'wrap' }}>
            <Text style={[styles.word, { color: theme.text }]}>{isName ? raw : info.word}</Text>
            {wordLevel ? <LevelBadge level={wordLevel} /> : null}
          </Row>
          <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Kapat">
            <Text style={{ fontSize: 22, color: theme.textSecondary }}>✕</Text>
          </Pressable>
        </Row>

        {entry && entry.w !== info.word ? (
          <Text style={{ color: theme.textSecondary }}>
            Sözlükteki hali: <Text style={{ fontWeight: '700', color: theme.text }}>{entry.w}</Text>
          </Text>
        ) : !entry && info.lemma !== info.word && info.meaning ? (
          <Text style={{ color: theme.textSecondary }}>
            Sözlükteki hali: <Text style={{ fontWeight: '700', color: theme.text }}>{info.lemma}</Text>
          </Text>
        ) : null}

        {entry ? (
          <WordSenses entry={entry} compact />
        ) : info.meaning ? (
          <Text style={[styles.meaning, { color: theme.text }]}>{info.meaning}</Text>
        ) : (
          <View style={{ gap: 6 }}>
            <Text style={{ color: theme.textSecondary }}>
              {isName
                ? 'Bu büyük ihtimalle bir özel isim (kişi ya da yer adı).'
                : 'Bu kelime henüz sözlüğümüzde yok. Yapay zekâya sorabilir ya da anlamını kendin yazabilirsin.'}
            </Text>
            {!aiResult ? (
              <TextInput
                value={custom}
                onChangeText={setCustom}
                placeholder="Türkçe anlamı…"
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement },
                ]}
              />
            ) : null}
          </View>
        )}

        <Text style={[styles.sentence, { color: theme.textSecondary }]} numberOfLines={aiResult ? undefined : 3}>
          {sentence}
        </Text>

        <Row style={{ flexWrap: 'wrap' }}>
          {entry ? (
            <Button
              label="📖 Sözlükte aç"
              variant="secondary"
              small
              onPress={() => router.push({ pathname: '/word/[w]', params: { w: entry.w } })}
            />
          ) : null}
          {AI_AVAILABLE && ai.status === 'idle' ? (
            <Button label="✨ Bu cümlede ne demek?" variant="secondary" small onPress={askAi} />
          ) : null}
        </Row>

        {ai.status === 'loading' ? (
          <Row style={[styles.aiBox, { backgroundColor: theme.tintSoft }]}>
            <ActivityIndicator color={theme.tint} />
            <Text style={{ color: theme.text }}>Yapay zekâ cümleye bakıyor…</Text>
          </Row>
        ) : null}

        {ai.status === 'error' ? (
          <View style={[styles.aiBox, { backgroundColor: theme.tintSoft }]}>
            <Text style={{ color: theme.danger }}>{ai.message}</Text>
            <Button label="Tekrar dene" variant="ghost" small onPress={askAi} />
          </View>
        ) : null}

        {aiResult ? (
          <View style={[styles.aiBox, { backgroundColor: theme.tintSoft }]}>
            <Text style={[styles.aiLabel, { color: theme.tint }]}>✨ BU CÜMLEDE</Text>
            <Text style={[styles.aiMeaning, { color: theme.text }]}>
              {aiResult.meaning}
              <Text style={[styles.aiPos, { color: theme.textSecondary }]}>
                {'  '}
                {aiResult.partOfSpeech}
                {aiResult.lemma.toLowerCase() !== raw.toLowerCase() ? ` · ${aiResult.lemma}` : ''}
              </Text>
            </Text>
            {aiResult.note ? <Text style={[styles.aiNote, { color: theme.text }]}>{aiResult.note}</Text> : null}
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <Text style={[styles.aiLabel, { color: theme.tint }]}>CÜMLENİN ÇEVİRİSİ</Text>
            <Text style={[styles.aiNote, { color: theme.text }]}>{aiResult.sentenceTr}</Text>
          </View>
        ) : null}
      </ScrollView>

      <Row style={styles.actions}>
        <Button label="🔊 Dinle" variant="secondary" small onPress={() => speak(raw)} />
        <Button label="🐢 Yavaş" variant="secondary" small onPress={() => speak(raw, 0.5)} />
        <View style={{ flex: 1 }} />
        {inDeck ? (
          <Button label="✓ Defterde (çıkar)" variant="ghost" small onPress={onRemove} />
        ) : (
          <Button
            label="➕ Deftere ekle"
            variant="success"
            small
            disabled={!meaningToSave}
            onPress={() => onAdd(meaningToSave)}
          />
        )}
      </Row>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    maxHeight: '85%',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    paddingBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  content: { padding: 18, paddingBottom: 8, gap: 10 },
  actions: { paddingHorizontal: 18 },
  word: { fontSize: 28, fontWeight: '800' },
  meaning: { fontSize: 20, fontWeight: '600', lineHeight: 28 },
  sentence: { fontSize: 15, fontStyle: 'italic', lineHeight: 21 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },
  aiBox: { borderRadius: 14, padding: 14, gap: 8 },
  aiLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 0.6 },
  aiMeaning: { fontSize: 19, fontWeight: '700', lineHeight: 26 },
  aiPos: { fontSize: 14, fontWeight: '500' },
  aiNote: { fontSize: 15, lineHeight: 22 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 2 },
});
