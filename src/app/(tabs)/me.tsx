// "Ben" sekmesi: istatistiklerim, kelime defterim, sözlük, kelime listeleri ve ayarlar.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Body, Button, Card, Chip, LevelBadge, Pill, Row, Screen, SectionTitle } from '@/components/ui';
import { preloadDictionary, searchDictionary, type SearchHit } from '@/lib/dictionary';
import { isDue, strength, type Strength } from '@/lib/srs';
import { speak } from '@/lib/speech';
import { ROUTES } from '@/lib/routes';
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

function Header() {
  const theme = useTheme();
  const { state } = useStore();
  const kid = state.settings.kid;
  const learned = ALL_TIERS.reduce((n, t) => n + tierStats(t.id, state.vocab).seen, 0);
  const books = Object.values(state.books).filter((b) => b.finished).length;
  return (
    <View style={{ gap: 14 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row style={{ gap: 12 }}>
          <View style={[styles.avatar, { backgroundColor: theme.tintSoft, borderColor: theme.tint }]}>
            <Text style={{ fontSize: 34 }}>{kid ? '🧸' : '🙂'}</Text>
          </View>
          <View style={{ gap: 4 }}>
            <Text style={[styles.name, { color: theme.text }]}>Ben</Text>
            {state.level ? <LevelBadge level={state.level} /> : null}
          </View>
        </Row>
        <Pressable
          onPress={() => router.push('/profile')}
          accessibilityRole="button"
          accessibilityLabel="Ayarlar"
          style={({ pressed }) => [styles.gear, { backgroundColor: theme.backgroundElement, borderColor: theme.border }, pressed && { opacity: 0.6 }]}>
          <Text style={{ fontSize: 18 }}>⚙️</Text>
          <Text style={{ color: theme.text, fontWeight: '900' }}>Ayarlar</Text>
        </Pressable>
      </Row>
      <Row style={{ gap: 8, flexWrap: 'wrap' }}>
        <Pill icon="🔥" label={`${currentStreak(state)} gün`} color={theme.fire} />
        <Pill icon="⭐" label={`${state.xp} XP`} color={theme.gold} />
        <Pill icon="🔤" label={`${learned} kelime`} color={theme.tint} />
        <Pill icon="📚" label={`${books} kitap`} color={theme.success} />
      </Row>
    </View>
  );
}

export default function MeScreen() {
  const theme = useTheme();
  const { state, removeWord } = useStore();
  const kid = state.settings.kid;
  const [filter, setFilter] = useState<Strength | 'all'>('all');
  const cards = Object.values(state.words).sort((a, b) => b.addedAt - a.addedAt);
  const due = cards.filter((c) => isDue(c)).length;
  const count = (s: Strength) => cards.filter((c) => strength(c) === s).length;
  const strengthColor: Record<Strength, string> = { yeni: theme.tint, öğreniliyor: theme.warning, öğrenildi: theme.success };
  const shown = filter === 'all' ? cards : cards.filter((c) => strength(c) === filter);

  return (
    <Screen>
      <Header />

      <SectionTitle>📖 Sözlük</SectionTitle>
      <Body muted>25 bin kelime: anlamlar, telaffuz, fiil halleri, eş ve zıt anlamlılar. İnternetsiz çalışır.</Body>
      <DictionarySearch />

      <SectionTitle>📒 Kelime Defterim</SectionTitle>
      <Row style={{ gap: 12 }}>
        {(['yeni', 'öğreniliyor', 'öğrenildi'] as Strength[]).map((s) => (
          <Card key={s} style={styles.stat} onPress={() => setFilter(filter === s ? 'all' : s)}>
            <Text style={[styles.statBig, { color: strengthColor[s] }]}>{count(s)}</Text>
            <Body muted style={{ fontSize: 13, textAlign: 'center' }}>{STRENGTH_LABEL[s]}</Body>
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
          <Body muted>Kitap okurken ya da sözlükte bir kelimeye dokun ve “Deftere ekle”ye bas.</Body>
          <Button label="Kütüphaneye git" onPress={() => router.navigate('/library')} />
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

      <SectionTitle>📋 Kelime listeleri</SectionTitle>
      <Body muted>Her seviyenin bütün kelimeleri; öğrendiklerin işaretli.</Body>
      <Row style={{ flexWrap: 'wrap' }}>
        {ALL_TIERS.map((t) => (
          <Chip
            key={t.id}
            label={`${t.emoji} ${t.id === 'PV' || t.id === 'ID' ? t.name : t.id}`}
            onPress={() => router.push({ pathname: '/vocab/list', params: { tier: t.id } })}
          />
        ))}
      </Row>

      {kid ? null : (
        <Card>
          <SectionTitle>🎓 TOEFL hazırlık</SectionTitle>
          <Body>
            Yeni TOEFL iBT görev tiplerine göre alıştırmalar: kelime tamamlama, okuma, dinleme, cümle kurma, e-posta ve akademik
            tartışma yazma, konuşma pratiği ve akademik kelimeler.
          </Body>
          <Button label="TOEFL bölümünü aç" variant="secondary" onPress={() => router.push(ROUTES.toefl)} />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stat: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 14 },
  avatar: { width: 64, height: 64, borderRadius: 32, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 26, fontWeight: '900' },
  gear: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 2, borderBottomWidth: 4, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  statBig: { fontSize: 26, fontWeight: '800' },
  word: { fontSize: 18, fontWeight: '700' },
  search: { borderWidth: 2, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17 },
  hit: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  hitWord: { fontSize: 18, fontWeight: '700' },
  groupLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 0.6, marginTop: 8 },
});
