import { TabList, TabSlot, TabTrigger, Tabs, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Web: telefon uygulaması gibi görünen alt sekme çubuğu
export default function AppTabs() {
  return (
    <Tabs style={{ flex: 1 }}>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <BottomBar>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon="☀️">Bugün</TabButton>
          </TabTrigger>
          <TabTrigger name="library" href="/library" asChild>
            <TabButton icon="📚">Kütüphane</TabButton>
          </TabTrigger>
          <TabTrigger name="words" href="/words" asChild>
            <TabButton icon="🗂️">Kelimeler</TabButton>
          </TabTrigger>
          <TabTrigger name="study" href="/study" asChild>
            <TabButton icon="🎓">Çalış</TabButton>
          </TabTrigger>
          <TabTrigger name="games" href="/games" asChild>
            <TabButton icon="🎮">Oyunlar</TabButton>
          </TabTrigger>
        </BottomBar>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { icon: string };

function TabButton({ children, isFocused, icon, ...props }: TabButtonProps) {
  const theme = useTheme();
  return (
    <Pressable {...props} style={({ pressed }) => [styles.tab, pressed && { opacity: 0.7 }]}>
      <Text style={[styles.icon, !isFocused && { opacity: 0.55 }]}>{icon}</Text>
      <Text style={[styles.label, { color: isFocused ? theme.tint : theme.textSecondary }]}>{children}</Text>
    </Pressable>
  );
}

function BottomBar(props: TabListProps) {
  const theme = useTheme();
  return (
    <View style={[styles.bar, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
      <View {...props} style={styles.inner} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { borderTopWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  inner: { flexDirection: 'row', width: '100%', maxWidth: MaxContentWidth, paddingVertical: 6 },
  tab: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 4 },
  icon: { fontSize: 22 },
  label: { fontSize: 12, fontWeight: '700' },
});
