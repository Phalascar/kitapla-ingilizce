import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, LevelBadge, Row, WordChips } from '@/components/ui';
import { FORM_LABEL, POS_LABEL, type DictEntry } from '@/lib/dictionary';
import { speak } from '@/lib/speech';
import { useTheme } from '@/hooks/use-theme';

const openWord = (w: string) => router.push({ pathname: '/word/[w]', params: { w } });

/** Sözlük maddesinin başlığı: kelime, telaffuz, seviye, dinle düğmeleri. */
export function WordHeader({ entry, word }: { entry: DictEntry | null; word: string }) {
  const theme = useTheme();
  const w = entry?.w ?? word;
  return (
    <View style={{ gap: 4 }}>
      <Row style={{ flexWrap: 'wrap' }}>
        <Text style={[styles.word, { color: theme.text }]}>{w}</Text>
        {entry?.l ? <LevelBadge level={entry.l} /> : null}
      </Row>
      <Row style={{ flexWrap: 'wrap', gap: 14 }}>
        {entry?.i ? <Text style={[styles.ipa, { color: theme.textSecondary }]}>/{entry.i}/</Text> : null}
        <Pressable onPress={() => speak(w)} hitSlop={8} accessibilityLabel="Dinle">
          <Text style={[styles.link, { color: theme.tint }]}>🔊 Dinle</Text>
        </Pressable>
        <Pressable onPress={() => speak(w, 0.5)} hitSlop={8} accessibilityLabel="Yavaş dinle">
          <Text style={[styles.link, { color: theme.tint }]}>🐢 Yavaş</Text>
        </Pressable>
      </Row>
    </View>
  );
}

/** Türlere göre Türkçe anlamlar, İngilizce tanımlar ve çekimler. */
export function WordSenses({ entry, compact }: { entry: DictEntry; compact?: boolean }) {
  const theme = useTheme();
  const senses = compact ? entry.p.slice(0, 2) : entry.p;
  return (
    <View style={{ gap: 14 }}>
      {senses.map((p) => (
        <View key={p.t} style={{ gap: 6 }}>
          <Text style={[styles.pos, { color: theme.tint }]}>{POS_LABEL[p.t].toLocaleUpperCase('tr')}</Text>
          {p.tr.slice(0, compact ? 3 : 6).map((m, i) => (
            <Text key={m} style={[styles.meaning, { color: theme.text }]}>
              <Text style={{ color: theme.textSecondary }}>{i + 1}. </Text>
              {m}
            </Text>
          ))}
          {!compact && p.en?.length ? (
            <View style={{ gap: 2 }}>
              {p.en.map((d) => (
                <Text key={d} style={[styles.def, { color: theme.textSecondary }]}>
                  “{d}”
                </Text>
              ))}
            </View>
          ) : null}
          {p.f ? (
            <View style={[styles.forms, { backgroundColor: theme.backgroundSelected }]}>
              {Object.entries(p.f).map(([k, v]) => (
                <Pressable key={k} onPress={() => speak(v)} style={styles.formItem}>
                  <Text style={{ color: theme.textSecondary, fontSize: 12 }}>{FORM_LABEL[k] ?? k}</Text>
                  <Text style={{ color: theme.text, fontWeight: '700', fontSize: 15 }}>{v}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

/** Eş/zıt anlamlılar, kelime ailesi ve örnek cümleler. */
export function WordRelations({ entry, onOpen = openWord }: { entry: DictEntry; onOpen?: (w: string) => void }) {
  const theme = useTheme();
  return (
    <>
      {entry.s?.length ? (
        <Card>
          <Text style={[styles.section, { color: theme.text }]}>🟰 Eş anlamlılar</Text>
          <WordChips words={entry.s.map((w) => ({ key: w, label: w }))} onPress={onOpen} />
        </Card>
      ) : null}
      {entry.a?.length ? (
        <Card>
          <Text style={[styles.section, { color: theme.text }]}>↔️ Zıt anlamlılar</Text>
          <WordChips words={entry.a.map((w) => ({ key: w, label: w }))} onPress={onOpen} />
        </Card>
      ) : null}
      {entry.fm?.length ? (
        <Card>
          <Text style={[styles.section, { color: theme.text }]}>🌳 Kelime ailesi</Text>
          <Text style={{ color: theme.textSecondary, fontSize: 14 }}>Aynı kökten gelen isim, fiil, sıfat ve zarf halleri</Text>
          <WordChips words={entry.fm.map(([p, w]) => ({ key: w, label: `${w} · ${POS_LABEL[p]}` }))} onPress={onOpen} />
        </Card>
      ) : null}
      {entry.x?.length ? (
        <Card>
          <Text style={[styles.section, { color: theme.text }]}>💬 Örnek cümleler</Text>
          {entry.x.map((x) => (
            <Pressable key={x} onPress={() => speak(x)}>
              <Text style={[styles.example, { color: theme.text }]}>🔊 {x}</Text>
            </Pressable>
          ))}
        </Card>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  word: { fontSize: 34, fontWeight: '800', letterSpacing: -0.5 },
  ipa: { fontSize: 17 },
  link: { fontSize: 15, fontWeight: '700' },
  pos: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8 },
  meaning: { fontSize: 18, lineHeight: 25, fontWeight: '600' },
  def: { fontSize: 14, lineHeight: 20, fontStyle: 'italic' },
  forms: { flexDirection: 'row', flexWrap: 'wrap', borderRadius: 12, padding: 8, gap: 6 },
  formItem: { paddingHorizontal: 8, paddingVertical: 4, minWidth: 90 },
  section: { fontSize: 17, fontWeight: '700' },
  example: { fontSize: 16, lineHeight: 23 },
});
