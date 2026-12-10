// Öğrenme haritası: Kelime Yolu ve Gramer Yolu ayrı kulvarlarda.
import { useLocalSearchParams } from 'expo-router';

import { LearningMap, type Lane } from '@/components/learning-map';
import { BackLink, Screen, Title } from '@/components/ui';

export default function PathScreen() {
  const { lane } = useLocalSearchParams<{ lane?: string }>();
  return (
    <Screen tabBar={false}>
      <BackLink fallback="/" />
      <Title sub="Kelimeler ve gramer ayrı yollarda: ikisinde de adım adım ilerle.">Öğrenme haritası 🗺️</Title>
      <LearningMap initialLane={(lane === 'grammar' ? 'grammar' : 'vocab') as Lane} />
    </Screen>
  );
}
