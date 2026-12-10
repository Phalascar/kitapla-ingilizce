// Bir kattaki bütün kelimeler ve durumları.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackLink, Chip, LevelBadge, Row, Title } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { TIER_WORDS, TIERS, tierStats, type TierId, type VWord } from '@/lib/vocab';

type Filter = 'all' | 'new' | 'learning' | 'done';

export default function VocabListScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ tier: string }>();
  const { state } = useStore();
  const tier = (TIERS.find((t) => t.id === params.tier)?.id ?? 'A1') as TierId;
  const info = TIERS.find((t) => t.id === tier) ?? TIERS[0];
  const [filter, setFilter] = useState<Filter>('all');
  const stats = tierStats(tier, state.vocab);

  const status = (v: VWord): Filter => {
    const p = state.vocab[v.w];
    if (!p) return 'new';
    return p.s === 'l' ? 'learning' : 'done';
  };
  const words = TIER_WORDS[tier].filter((v) => filter === 'all' || status(v) === filter);
  const ICON: Record<Filter, string> = { all: '', new: '⚪', learning: '🟡', done: '🟢' };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.background }}>
      <FlatList
        data={words}
        keyExtractor={(v) => v.w}
        contentContainerStyle={styles.list}
        initialNumToRender={30}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 8 }}>
            <BackLink />
            <Title sub={`${stats.total} kelime · ${stats.seen} öğrenildi · ${stats.mastered} tam oturdu`}>
              {info.emoji} {info.name} ({tier})
            </Title>
            <Row style={{ flexWrap: 'wrap' }}>
              <Chip label="Hepsi" active={filter === 'all'} onPress={() => setFilter('all')} />
              <Chip label="⚪ Yeni" active={filter === 'new'} onPress={() => setFilter('new')} />
              <Chip label="🟡 Öğreniliyor" active={filter === 'learning'} onPress={() => setFilter('learning')} />
              <Chip label="🟢 Öğrenildi" active={filter === 'done'} onPress={() => setFilter('done')} />
            </Row>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/word/[w]', params: { w: item.w } })}
            style={({ pressed }) => [styles.row, { borderBottomColor: theme.border, opacity: pressed ? 0.6 : 1 }]}>
            <Text style={{ width: 22 }}>{ICON[status(item)]}</Text>
            <Pressable onPress={() => speak(item.w)} hitSlop={8} accessibilityLabel={`${item.w} dinle`}>
              <Text style={{ fontSize: 18 }}>🔊</Text>
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={[styles.word, { color: theme.text }]}>{item.w}</Text>
              <Text style={{ color: theme.textSecondary }} numberOfLines={1}>
                {item.more}
              </Text>
            </View>
            <LevelBadge level={item.lvl} />
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  list: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.three, paddingBottom: 40 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  word: { fontSize: 17, fontWeight: '800' },
});
