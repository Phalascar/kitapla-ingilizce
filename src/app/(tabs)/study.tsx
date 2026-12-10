// "Yol" sekmesi: iki ayrı ilerleme haritası (kelime ve gramer) ve TOEFL hazırlık.
import { router, useLocalSearchParams } from 'expo-router';

import { LearningMap } from '@/components/learning-map';
import { Body, Button, Card, Screen, SectionTitle, Title } from '@/components/ui';
import { ROUTES } from '@/lib/routes';
import { useStore } from '@/lib/store';

export default function StudyScreen() {
  const { lane } = useLocalSearchParams<{ lane?: string }>();
  const { state } = useStore();
  const toeflPlays = Object.entries(state.games)
    .filter(([k]) => k.startsWith('toefl-'))
    .reduce((n, [, g]) => n + g.plays, 0);

  return (
    <Screen>
      <Title sub="Kelimeler ve gramer ayrı yollarda. İkisinde de durak durak ilerle, sandıkları aç!">Yol 🗺️</Title>
      {/* sekme parametresi değişince harita o kulvarla açılsın */}
      <LearningMap key={lane ?? 'vocab'} initialLane={lane === 'grammar' ? 'grammar' : 'vocab'} />

      <Card>
        <SectionTitle>🎓 TOEFL hazırlık</SectionTitle>
        <Body>
          Yeni TOEFL iBT görev tiplerine göre alıştırmalar: kelime tamamlama, okuma, dinleme, cümle kurma, e-posta ve akademik
          tartışma yazma, konuşma pratiği ve akademik kelimeler.
        </Body>
        {toeflPlays > 0 ? <Body muted>{toeflPlays} alıştırma yaptın.</Body> : null}
        <Button label="TOEFL bölümünü aç" variant="secondary" onPress={() => router.push(ROUTES.toefl)} />
      </Card>
    </Screen>
  );
}
