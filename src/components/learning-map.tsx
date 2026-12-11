// Ayrı ilerleme haritaları: Kelime Yolu (Kelime Kulesi setleri), Gramer Yolu
// (gramer dersleri) ve Kalıplar Yolu (phrasal verb'ler, deyimler). Duraklar yılan gibi sağa sola kıvrılır; araya ödül sandıkları girer.
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { Body, Button, Card, LevelBadge, ProgressBar, Row } from '@/components/ui';
import { LevelColors } from '@/constants/theme';
import { getVideo } from '@/data/grammar-videos';
import { useTheme } from '@/hooks/use-theme';
import { sfx } from '@/lib/sfx';
import { currentNode, lessonStars, NODE_ICON, nodeState, openNode, PATH, type PathNode } from '@/lib/path';
import { useStore, XP } from '@/lib/store';
import {
  currentSet,
  dueCount,
  setCount,
  SET_SIZE,
  setStats,
  SETS_PER_UNIT,
  PHRASE_TIERS,
  tierForLevel,
  TIERS,
  tierStats,
  type TierId,
  type TierInfo,
} from '@/lib/vocab';
import type { Lane } from '@/lib/next';

export type { Lane };

// duraklar yılan gibi sağa sola kıvrılarak dizilir
const OFFSETS = [0, 46, 72, 46, 0, -46, -72, -46];

/** #RRGGBB rengini koyulaştırır (düğmelerin 3B alt kenarı için) */
export function shade(hex: string, amount = 0.25): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 - amount))));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function notify(title: string, msg: string) {
  sfx('chest');
  if (Platform.OS === 'web') window.alert(`${title}\n\n${msg}`);
  else Alert.alert(title, msg);
}

export function LaneSwitch({ lane, onChange }: { lane: Lane; onChange: (l: Lane) => void }) {
  const theme = useTheme();
  const { state } = useStore();
  const item = (l: Lane, label: string) => {
    const on = lane === l;
    return (
      <Pressable
        onPress={() => onChange(l)}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        style={[
          styles.laneBtn,
          { backgroundColor: on ? theme.tint : 'transparent', borderColor: on ? theme.tintDark : 'transparent' },
        ]}>
        <Text style={[styles.laneText, { color: on ? theme.onTint : theme.textSecondary }]}>{label}</Text>
      </Pressable>
    );
  };
  return (
    <View style={[styles.lanes, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      {item('vocab', '🔤 Kelime')}
      {item('grammar', '✍️ Gramer')}
      {/* deyimler çocuklar için erken: çocuk modunda gizli */}
      {state.settings.kid ? null : item('phrases', '🧩 Kalıplar')}
    </View>
  );
}

/** Haritadaki yuvarlak durak */
function Node({
  icon,
  color,
  state,
  big,
  onPress,
  label,
  sub,
  offset,
  stars,
  story,
}: {
  icon: string;
  color: string;
  state: 'done' | 'current' | 'open' | 'locked';
  big?: boolean;
  onPress: () => void;
  label: string;
  sub?: string;
  offset: number;
  stars?: number;
  /** story halkası (gramer videoları): izlenmemişse renkli */
  story?: boolean;
}) {
  const theme = useTheme();
  const locked = state === 'locked';
  const size = big ? 84 : 72;
  const bg = locked ? theme.backgroundSelected : state === 'open' ? theme.backgroundElement : color;
  return (
    <View style={{ alignItems: 'center', transform: [{ translateX: offset }] }}>
      {state === 'current' ? (
        <Animated.View entering={ZoomIn.springify()} style={[styles.startTag, { backgroundColor: theme.backgroundElement, borderColor: color }]}>
          <Text style={{ color, fontWeight: '900', fontSize: 13 }}>BAŞLA</Text>
        </Animated.View>
      ) : null}
      <View
        style={
          story
            ? [styles.ring, { borderRadius: size, borderColor: locked ? theme.border : state === 'done' ? theme.textSecondary : '#F43F5E' }]
            : undefined
        }>
      <Pressable
        disabled={locked}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${story ? 'Video: ' : ''}${label}${locked ? ' (kilitli)' : ''}`}
        style={({ pressed }) => [
          styles.node,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: bg,
            borderColor: locked ? theme.border : state === 'open' ? color : shade(color),
            borderWidth: state === 'open' ? 3 : 0,
            borderBottomWidth: pressed ? 2 : 7,
            marginTop: pressed ? 5 : 0,
          },
          state === 'current' && !story && { outlineColor: color, outlineWidth: 4, outlineOffset: 4, outlineStyle: 'solid' },
        ]}>
        <Text style={{ fontSize: big ? 36 : 30, opacity: locked ? 0.45 : 1 }}>{locked ? '🔒' : icon}</Text>
      </Pressable>
      </View>
      {stars !== undefined && stars > 0 ? (
        <Text style={styles.stars}>{'★'.repeat(stars)}<Text style={{ opacity: 0.25 }}>{'★'.repeat(3 - stars)}</Text></Text>
      ) : null}
      <Text
        numberOfLines={2}
        style={[styles.nodeLabel, { color: locked ? theme.textSecondary : theme.text, fontWeight: state === 'current' ? '900' : '700' }]}>
        {label}
      </Text>
      {sub ? <Text style={{ color: theme.textSecondary, fontSize: 12, fontWeight: '700' }}>{sub}</Text> : null}
    </View>
  );
}

function UnitBanner({ color, title, sub, value }: { color: string; title: string; sub: string; value: number }) {
  return (
    <View style={[styles.banner, { backgroundColor: color, borderColor: shade(color) }]}>
      <Text style={styles.bannerTitle}>{title}</Text>
      <Text style={styles.bannerSub}>{sub}</Text>
      <ProgressBar value={value} color="#FFFFFF" />
    </View>
  );
}

// ---------- Kelime Yolu ----------

export function VocabLane({
  initialTier,
  tiers = TIERS,
  compact,
}: {
  initialTier?: TierId;
  /** gösterilecek katlar (kelime katları ya da kalıplar) */
  tiers?: TierInfo[];
  /** ana ekranda: üstteki büyük "Devam" kartı zaten var, düğmeler gizlenir */
  compact?: boolean;
}) {
  const theme = useTheme();
  const { state, openChest } = useStore();
  const fallback = tiers.some((t) => t.id === tierForLevel(state.level)) ? tierForLevel(state.level) : tiers[0].id;
  const [tier, setTier] = useState<TierId>(initialTier && tiers.some((t) => t.id === initialTier) ? initialTier : fallback);
  const info = tiers.find((t) => t.id === tier) ?? tiers[0];
  const unitWord = tiers === TIERS ? 'kelime' : 'kalıp';
  const stats = tierStats(tier, state.vocab);
  const cur = currentSet(tier, state.vocab);
  const sets = setCount(tier);
  const units = Math.ceil(sets / SETS_PER_UNIT);
  const due = dueCount(state.vocab);

  const learn = (set?: number) => router.push({ pathname: '/vocab/[tier]', params: { tier, ...(set !== undefined ? { set: String(set) } : {}) } });
  const review = (set?: number) =>
    router.push({ pathname: '/vocab/[tier]', params: { tier, review: '1', ...(set !== undefined ? { set: String(set) } : {}) } });

  return (
    <View style={{ gap: 16 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 2 }}>
        {tiers.map((t) => {
          const on = t.id === tier;
          const st = tierStats(t.id, state.vocab);
          return (
            <Pressable
              key={t.id}
              onPress={() => setTier(t.id)}
              style={[
                styles.tierChip,
                { backgroundColor: on ? t.color : theme.backgroundElement, borderColor: on ? shade(t.color) : theme.border },
              ]}>
              <Text style={{ fontSize: 20 }}>{t.emoji}</Text>
              <View>
                <Text style={{ color: on ? '#FFFFFF' : theme.text, fontWeight: '900' }}>
                  {tiers === TIERS ? `${t.id} · ${t.name}` : t.name}
                </Text>
                <Text style={{ color: on ? '#FFFFFFCC' : theme.textSecondary, fontSize: 12, fontWeight: '700' }}>
                  {st.seen}/{st.total} {unitWord}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <Card style={{ borderColor: info.color, gap: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={[styles.towerTitle, { color: theme.text, flex: 1 }]}>
            {info.emoji} {info.name} <Text style={{ color: theme.textSecondary, fontSize: 15 }}>({info.en})</Text>
          </Text>
          {tiers === TIERS ? <LevelBadge level={tier} /> : null}
        </Row>
        <ProgressBar value={stats.total ? stats.seen / stats.total : 0} color={info.color} />
        <Body muted>
          {stats.seen} / {stats.total} {unitWord} öğrenildi · {stats.mastered} tanesi tam oturdu
        </Body>
        {compact ? null : (
        <Row style={{ gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Button label={cur < 0 ? 'Kat bitti! 🎉' : stats.seen ? 'Devam et' : 'Başla'} disabled={cur < 0} onPress={() => learn(cur)} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label={due ? `Tekrar (${due})` : 'Tekrar'} variant="secondary" disabled={!due} onPress={() => review()} />
          </View>
        </Row>
        )}
        <Pressable onPress={() => router.push({ pathname: '/vocab/list', params: { tier } })} hitSlop={6}>
          <Text style={{ color: theme.tint, fontWeight: '800' }}>📋 Bütün {stats.total} {unitWord === 'kelime' ? 'kelimeyi' : 'kalıbı'} listele ›</Text>
        </Pressable>
      </Card>

      {Array.from({ length: units }, (_, u) => {
        const first = u * SETS_PER_UNIT;
        const unitSets = Array.from({ length: Math.min(SETS_PER_UNIT, sets - first) }, (_, k) => first + k);
        const seen = unitSets.reduce((n, s) => n + setStats(tier, s, state.vocab).seen, 0);
        const total = unitSets.reduce((n, s) => n + setStats(tier, s, state.vocab).total, 0);
        const chestId = `v-${tier}-chest${u}`;
        const chestOpen = !!state.path[chestId];
        const chestReady = seen >= total;
        return (
          <View key={u} style={{ gap: 14 }}>
            <UnitBanner
              color={info.color}
              title={`Bölüm ${u + 1}`}
              sub={`${tiers === TIERS ? 'Kelime' : 'Kalıp'} ${first * SET_SIZE + 1}–${first * SET_SIZE + total} · ${seen}/${total}`}
              value={seen / total}
            />
            <View style={{ alignItems: 'center', gap: 18, paddingVertical: 6 }}>
              {unitSets.map((s, k) => {
                const st = setStats(tier, s, state.vocab);
                const nodeSt = st.seen >= st.total ? 'done' : s === cur ? 'current' : cur >= 0 && s < cur ? 'open' : 'locked';
                return (
                  <Node
                    key={s}
                    icon={nodeSt === 'done' ? '⭐' : '🔤'}
                    color={info.color}
                    state={nodeSt}
                    offset={OFFSETS[(u * (SETS_PER_UNIT + 1) + k) % OFFSETS.length]}
                    label={`Set ${s + 1}`}
                    sub={`${st.seen}/${st.total}`}
                    onPress={() => (nodeSt === 'done' ? review(s) : learn(s))}
                  />
                );
              })}
              <Node
                icon={chestOpen ? '📭' : '🎁'}
                color={theme.gold}
                state={chestOpen ? 'done' : chestReady ? 'current' : 'locked'}
                offset={OFFSETS[(u * (SETS_PER_UNIT + 1) + unitSets.length) % OFFSETS.length]}
                label={chestOpen ? 'Açıldı' : 'Ödül sandığı'}
                onPress={() => {
                  if (chestOpen) return;
                  openChest(chestId);
                  notify('🎁 Sandık açıldı!', `+${XP.chest} XP kazandın. Bölüm ${u + 1} tamam!`);
                }}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ---------- Gramer Yolu ----------

export function GrammarLane({ compact }: { compact?: boolean }) {
  const theme = useTheme();
  const { state, openChest } = useStore();
  const current = currentNode(state);
  const anyDone = Object.values(state.grammar).some((g) => g.done);

  const press = (node: PathNode, st: string) => {
    if (node.kind !== 'chest') return openNode(node);
    if (st === 'done') return;
    openChest(node.id);
    notify('🎁 Sandık açıldı!', `+${XP.chest} XP kazandın. Gramer Yolu’nda böyle devam!`);
  };

  return (
    <View style={{ gap: 16 }}>
      {compact && anyDone ? (
        <Button label="🔁 Gramer tekrarı: öğrendiklerinden karışık sorular" variant="secondary" onPress={() => router.push('/grammar/review')} />
      ) : null}
      {current && !compact ? (
        <Card style={{ borderColor: theme.tint }}>
          <Body muted>Sıradaki durak</Body>
          <Row style={{ gap: 10 }}>
            <Text style={{ fontSize: 30 }}>{NODE_ICON[current.kind]}</Text>
            <Text style={[styles.towerTitle, { color: theme.text, flex: 1 }]}>{current.title}</Text>
            <LevelBadge level={current.lvl} />
          </Row>
          <Button
            label={current.kind === 'chest' ? 'Sandığı aç 🎁' : current.kind === 'video' ? 'Videoyu izle ▶' : 'Başla'}
            onPress={() => press(current, 'current')}
          />
          {anyDone ? (
            <Button label="🔁 Gramer tekrarı" variant="secondary" onPress={() => router.push('/grammar/review')} />
          ) : null}
        </Card>
      ) : null}

      {PATH.map((unit, u) => {
        const color = LevelColors[unit.lvl];
        const lessons = unit.nodes.filter((n) => n.kind === 'lesson');
        const done = lessons.filter((n) => n.lesson && state.grammar[n.lesson]?.done).length;
        return (
          <View key={unit.lvl} style={{ gap: 14 }}>
            <UnitBanner color={color} title={`${unit.lvl} · ${unit.title}`} sub={`${done}/${lessons.length} ders`} value={done / lessons.length} />
            <View style={{ alignItems: 'center', gap: 18, paddingVertical: 6 }}>
              {unit.nodes.map((node, i) => {
                const st = nodeState(node, state, current);
                return (
                  <Node
                    key={node.id}
                    icon={node.kind === 'chest' && st === 'done' ? '📭' : node.kind === 'video' && st === 'done' ? '✅' : NODE_ICON[node.kind]}
                    color={node.kind === 'chest' ? theme.gold : node.kind === 'video' ? (getVideo(node.video ?? '')?.color ?? color) : color}
                    story={node.kind === 'video'}
                    sub={node.kind === 'video' ? (st === 'done' ? 'izlendi' : 'video') : undefined}
                    big={node.kind === 'check'}
                    state={st}
                    offset={OFFSETS[(u * 3 + i) % OFFSETS.length]}
                    label={node.title}
                    stars={node.kind === 'lesson' ? lessonStars(node.lesson ? state.grammar[node.lesson] : undefined) : undefined}
                    onPress={() => press(node, st)}
                  />
                );
              })}
            </View>
          </View>
        );
      })}
      <Row style={{ gap: 8, justifyContent: 'center' }}>
        <LevelBadge level={state.level ?? 'A1'} />
        <Body muted>Seviyenin altındaki dersler hep açık; istediğin derse dönebilirsin.</Body>
      </Row>
    </View>
  );
}

export function LearningMap({
  initialLane,
  initialTier,
  lane: controlled,
  onLane,
  compact,
}: {
  initialLane?: Lane;
  initialTier?: TierId;
  /** dışarıdan yönetilen kulvar (ana ekrandaki Devam kartı için) */
  lane?: Lane;
  onLane?: (l: Lane) => void;
  compact?: boolean;
}) {
  const [own, setOwn] = useState<Lane>(initialLane ?? 'vocab');
  const lane = controlled ?? own;
  const change = (l: Lane) => (onLane ? onLane(l) : setOwn(l));
  return (
    <View style={{ gap: 16 }}>
      <LaneSwitch lane={lane} onChange={change} />
      {lane === 'vocab' ? (
        <VocabLane initialTier={initialTier} compact={compact} />
      ) : lane === 'phrases' ? (
        <VocabLane key="phrases" tiers={PHRASE_TIERS} compact={compact} />
      ) : (
        <GrammarLane compact={compact} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  lanes: { flexDirection: 'row', borderWidth: 2, borderRadius: 18, padding: 4, gap: 4 },
  laneBtn: { flex: 1, borderRadius: 14, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 4 },
  laneText: { fontSize: 15, fontWeight: '900' },
  tierChip: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 2, borderBottomWidth: 4, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 12 },
  towerTitle: { fontSize: 19, fontWeight: '900' },
  node: { alignItems: 'center', justifyContent: 'center' },
  nodeLabel: { fontSize: 13, maxWidth: 150, textAlign: 'center', marginTop: 6 },
  stars: { color: '#FFB800', fontSize: 16, marginTop: 4, letterSpacing: 1 },
  ring: { padding: 4, borderWidth: 3 },
  startTag: { borderWidth: 2, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 8 },
  banner: { borderRadius: 20, padding: 16, gap: 8, marginTop: 8, borderBottomWidth: 5 },
  bannerTitle: { color: '#FFFFFF', fontSize: 21, fontWeight: '900' },
  bannerSub: { color: '#FFFFFFDD', fontSize: 14, fontWeight: '800' },
});
