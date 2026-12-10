import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BackLink, Body, LevelBadge, ProgressBar, Row, Screen, Title } from '@/components/ui';
import { LevelColors } from '@/constants/theme';
import { currentNode, isNodeDone, NODE_ICON, nodeState, openNode, PATH } from '@/lib/path';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

// duraklar yılan gibi sağa sola kıvrılarak dizilir
const OFFSETS = [0, 52, 78, 52, 0, -52, -78, -52];

export default function PathScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const current = currentNode(state);

  return (
    <Screen tabBar={false}>
      <BackLink fallback="/" />
      <Title sub="Kelimeler, gramer, okuma ve seviye sınavları: adım adım ilerle.">Öğrenme haritası 🗺️</Title>

      {PATH.map((unit) => {
        const done = unit.nodes.filter((n) => isNodeDone(n, state)).length;
        const color = LevelColors[unit.lvl];
        return (
          <View key={unit.lvl} style={{ gap: 14 }}>
            <View style={[styles.unitHeader, { backgroundColor: color }]}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={styles.unitTitle}>
                  {unit.lvl} · {unit.title}
                </Text>
                <Text style={styles.unitCount}>
                  {done}/{unit.nodes.length}
                </Text>
              </Row>
              <ProgressBar value={done / unit.nodes.length} color="#FFFFFF" />
            </View>
            <View style={{ alignItems: 'center', gap: 14, paddingVertical: 6 }}>
              {unit.nodes.map((node, i) => {
                const st = nodeState(node, state, current);
                const locked = st === 'locked';
                return (
                  <View key={node.id} style={{ alignItems: 'center', transform: [{ translateX: OFFSETS[i % OFFSETS.length] }] }}>
                    <Pressable
                      disabled={locked}
                      onPress={() => openNode(node)}
                      accessibilityRole="button"
                      accessibilityLabel={`${node.title}${locked ? ' (kilitli)' : ''}`}
                      style={({ pressed }) => [
                        styles.node,
                        node.kind === 'check' && styles.nodeBig,
                        {
                          backgroundColor: st === 'done' ? color : locked ? theme.backgroundSelected : theme.backgroundElement,
                          borderColor: st === 'current' ? color : st === 'done' ? color : theme.border,
                          borderWidth: st === 'current' ? 5 : 2,
                          opacity: locked ? 0.55 : pressed ? 0.75 : 1,
                        },
                      ]}>
                      <Text style={{ fontSize: node.kind === 'check' ? 34 : 28 }}>
                        {st === 'done' ? '✓' : locked ? '🔒' : NODE_ICON[node.kind]}
                      </Text>
                    </Pressable>
                    <Text
                      numberOfLines={2}
                      style={[styles.nodeLabel, { color: locked ? theme.textSecondary : theme.text, fontWeight: st === 'current' ? '900' : '600' }]}>
                      {st === 'current' ? '▶ ' : ''}
                      {node.title}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}
      <Row style={{ gap: 8, justifyContent: 'center' }}>
        <LevelBadge level={state.level ?? 'A1'} />
        <Body muted>Seviyenin altındaki bölümler hep açık; istediğin durağa dönebilirsin.</Body>
      </Row>
    </Screen>
  );
}

const styles = StyleSheet.create({
  unitHeader: { borderRadius: 18, padding: 16, gap: 10, marginTop: 8 },
  unitTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
  unitCount: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  node: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  nodeBig: { width: 88, height: 88, borderRadius: 44 },
  nodeLabel: { fontSize: 13, maxWidth: 150, textAlign: 'center', marginTop: 4 },
});
