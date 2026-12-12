// "Ben" sekmesi: yıldızlarım ve serim, kelime defterim, kelime arama ve ayarlar.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Body, Button, Card, Chip, LevelBadge, MASCOT, Row, Screen, SectionTitle } from '@/components/ui';
import { Pastel, type PastelName } from '@/constants/theme';
import { preloadDictionary, searchDictionary, type SearchHit } from '@/lib/dictionary';
import { isDue, strength, type Strength } from '@/lib/srs';
import { speak } from '@/lib/speech';
import { currentStreak, useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';
import { ALL_TIERS, tierStats } from '@/lib/vocab';

const STRENGTH_LABEL: Record<Strength, string> = { yeni: 'Yeni', öğreniliyor: 'Öğreniliyor', öğrenildi: 'Öğrenildi' };
const openWord = (w: string) => router.push({ pathname: '/word/[w]', params: { w } });

type Results = { q: string; en: SearchHit[]; tr: SearchHit[] };

function HitRow({ hit }: { hit: SearchHit }) {
  const theme = useTheme();
  return (
    <Pressable onPress={() => openWord(hit.w)} style={({ pressed }) => [styles.hit, { borderColor: theme.border, opacity: pressed ? 0.7 : 1 }]}>
      <View style={{ flex: 1, gap: 2 }}>
        <Row style={{ gap: 8 }}>
          <Text style={[styles.hitWord, { color: theme.text }]}>{hit.w}</Text>
          {hit.level ? <LevelBadge level={hit.level} /> : null}
        </Row>
        {hit.via ? <Text style={{ color: theme.textSecondary, fontSize: 13 }}>“{hit.via}” bu kelimenin bir hali</Text> : null}
        <Text style={{ color: theme.textSecondary }} numberOfLines={2}>
          {hit.s}
        </Text>
      </View>
      <Text style={{ color: theme.textSecondary, fontSize: 20 }}>›</Text>
    </Pressable>
  );
}

function DictionarySearch() {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Results | null>(null);
  const q = query.trim();

  useEffect(() => preloadDictionary(), []);

  // yazmayı bitirince ara (kısa gecikmeyle)
  useEffect(() => {
    if (!q) return;
    let alive = true;
    const t = setTimeout(() => {
      searchDictionary(q, 30)
        .then((r) => alive && setResults({ q, ...r }))
        .catch(() => alive && setResults({ q, en: [], tr: [] }));
    }, 180);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q]);

  const current = results?.q === q ? results : null;
  return (
    <View style={{ gap: 10 }}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="🔍 İngilizce ya da Türkçe kelime ara…"
        placeholderTextColor={theme.textSecondary}
        autoCapitalize="none"
        autoCorrect={false}
        style={[styles.search, { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement }]}
      />
      {q && !current ? <ActivityIndicator color={theme.tint} /> : null}
      {current ? (
        current.en.length + current.tr.length === 0 ? (
          <Body muted>“{q}” için sonuç bulunamadı.</Body>
        ) : (
          <View style={{ gap: 6 }}>
            {current.en.slice(0, 12).map((h) => (
              <HitRow key={`en-${h.w}`} hit={h} />
            ))}
            {current.tr.length ? (
              <>
                <Text style={[styles.groupLabel, { color: theme.textSecondary }]}>TÜRKÇE ANLAMINDA “{q.toUpperCase()}” GEÇENLER</Text>
                {current.tr.slice(0, 15).map((h) => (
                  <HitRow key={`tr-${h.w}`} hit={h} />
                ))}
              </>
            ) : null}
          </View>
        )
      ) : null}
    </View>
  );
}

function Stat({ emoji, value, label, tone }: { emoji: string; value: number; label: string; tone: PastelName }) {
  const theme = useTheme();
  const p = Pastel[tone];
  return (
    <View style={[styles.stat, { backgroundColor: p.bg, borderColor: p.edge }]}>
      <Text style={{ fontSize: 34 }}>{emoji}</Text>
      <Text style={[styles.statBig, { color: p.ink }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.text }]}>{label}</Text>
    </View>
  );
}

function Header() {
  const theme = useTheme();
  const { state } = useStore();
  const learned = ALL_TIERS.reduce((n, t) => n + tierStats(t.id, state.vocab).seen, 0);
  const books = Object.values(state.books).filter((b) => b.finished).length;
  return (
    <View style={{ gap: 16 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row style={{ gap: 12 }}>
          <View style={[styles.avatar, { backgroundColor: Pastel.mint.bg, borderColor: Pastel.mint.edge }]}>
            <Text style={{ fontSize: 40 }}>{MASCOT}</Text>
          </View>
          <Text style={[styles.name, { color: theme.text }]}>Benim köşem</Text>
        </Row>
        <Pressable
          onPress={() => router.push('/profile')}
          accessibilityRole="button"
          accessibilityLabel="Ayarlar"
          style={({ pressed }) => [styles.gear, { backgroundColor: theme.backgroundElement, borderColor: theme.border }, pressed && { opacity: 0.6 }]}>
          <Text style={{ fontSize: 22 }}>⚙️</Text>
        </Pressable>
      </Row>
      <View style={styles.stats}>
        <Stat emoji="🔥" value={currentStreak(state)} label="gün üst üste" tone="peach" />
        <Stat emoji="⭐" value={state.xp} label="yıldız" tone="sun" />
        <Stat emoji="🍎" value={learned} label="kelime" tone="mint" />
        <Stat emoji="📚" value={books} label="kitap" tone="sky" />
      </View>
    </View>
  );
}

export default function MeScreen() {
  const theme = useTheme();
  const { state, removeWord } = useStore();
  const [filter, setFilter] = useState<Strength | 'all'>('all');
  const cards = Object.values(state.words).sort((a, b) => b.addedAt - a.addedAt);
  const due = cards.filter((c) => isDue(c)).length;
  const count = (s: Strength) => cards.filter((c) => strength(c) === s).length;
  const strengthColor: Record<Strength, string> = { yeni: theme.tint, öğreniliyor: theme.warning, öğrenildi: theme.success };
  const shown = filter === 'all' ? cards : cards.filter((c) => strength(c) === filter);

  return (
    <Screen>
      <Header />

      <SectionTitle>📒 Kelime defterim</SectionTitle>
      {cards.length > 0 ? (
        <Row style={{ gap: 12 }}>
          {(['yeni', 'öğreniliyor', 'öğrenildi'] as Strength[]).map((s) => (
            <Card key={s} style={styles.count} onPress={() => setFilter(filter === s ? 'all' : s)}>
              <Text style={[styles.statBig, { color: strengthColor[s] }]}>{count(s)}</Text>
              <Body muted style={{ fontSize: 13, textAlign: 'center' }}>{STRENGTH_LABEL[s]}</Body>
            </Card>
          ))}
        </Row>
      ) : null}

      {cards.length > 0 ? (
        <Button
          label={due > 0 ? `🧠 Tekrar et (${due} kelime)` : '🧠 Pratik yap'}
          variant={due > 0 ? 'primary' : 'secondary'}
          onPress={() => router.push('/review')}
        />
      ) : (
        <Card>
          <Body>Defterin henüz boş.</Body>
          <Body muted>Kitap okurken bir kelimeye dokun ve “Deftere ekle”ye bas.</Body>
          <Button label="📚 Kitaplara git" onPress={() => router.navigate('/library')} />
        </Card>
      )}

      {cards.length > 0 ? (
        <Row style={{ flexWrap: 'wrap' }}>
          <Chip label={`Hepsi (${cards.length})`} active={filter === 'all'} onPress={() => setFilter('all')} />
          {(['yeni', 'öğreniliyor', 'öğrenildi'] as Strength[]).map((s) => (
            <Chip key={s} label={STRENGTH_LABEL[s]} active={filter === s} onPress={() => setFilter(s)} />
          ))}
        </Row>
      ) : null}

      <View style={{ gap: 8 }}>
        {shown.map((c) => {
          const s = strength(c);
          return (
            <Card key={c.lemma} style={{ paddingVertical: 12 }} onPress={() => openWord(c.lemma)}>
              <Row>
                <Pressable onPress={() => speak(c.lemma)} hitSlop={8} accessibilityLabel={`${c.lemma} dinle`}>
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
              <Text style={{ color: theme.tint, fontSize: 13, fontWeight: '600' }}>
                Ayrıntılar: eş/zıt anlam, fiil halleri, kelime ailesi ›
              </Text>
            </Card>
          );
        })}
      </View>

      <SectionTitle>🔍 Kelime ara</SectionTitle>
      <Body muted>İngilizce ya da Türkçe yaz: anlamını ve okunuşunu göster.</Body>
      <DictionarySearch />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: { flexBasis: '40%', flexGrow: 1, alignItems: 'center', borderWidth: 2, borderBottomWidth: 5, borderRadius: 24, paddingVertical: 14 },
  statLabel: { fontSize: 14, fontWeight: '800' },
  avatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 28, fontWeight: '900' },
  gear: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderBottomWidth: 4, borderRadius: 26 },
  count: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 14 },
  statBig: { fontSize: 28, fontWeight: '900' },
  word: { fontSize: 18, fontWeight: '700' },
  search: { borderWidth: 2, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17 },
  hit: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  hitWord: { fontSize: 18, fontWeight: '700' },
  groupLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 0.6, marginTop: 8 },
});
