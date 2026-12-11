// Gramer Yolu: dersler harita üzerinde, yıldızlarla.
import { View } from 'react-native';

import { BackLink, Body, Screen, SectionTitle, Title } from '@/components/ui';
import { VideoStrip } from '@/components/video-strip';
import { GrammarLane } from '@/components/learning-map';
import { LESSONS } from '@/lib/grammar';
import { useStore } from '@/lib/store';

export default function GrammarScreen() {
  const { state } = useStore();
  const done = LESSONS.filter((l) => state.grammar[l.id]?.done).length;
  return (
    <Screen tabBar={false}>
      <BackLink fallback="/" />
      <Title sub={`${done}/${LESSONS.length} ders · her ders kısa bilgi kartları ve sorulardan oluşur`}>Gramer Yolu ✍️</Title>
      <View style={{ gap: 6 }}>
        <SectionTitle>🎬 Gramer videoları</SectionTitle>
        <Body muted>Seslendirmesiz, 1 dakikalık hareketli anlatımlar. Sonunda iki hızlı soru var.</Body>
        <VideoStrip />
      </View>
      <GrammarLane />
    </Screen>
  );
}
