// Kelime Kulesi oturumu: bir setin yeni kelimeleri ya da tekrarı.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { LessonRunner } from '@/components/lesson-runner';
import { BackLink, Body, Button, Mascot, Screen, Title } from '@/components/ui';
import { vocabSession } from '@/lib/lesson';
import { useStore } from '@/lib/store';
import { ALL_TIERS, type TierId } from '@/lib/vocab';

export default function VocabSessionScreen() {
  const params = useLocalSearchParams<{ tier: string; set?: string; review?: string }>();
  const { state } = useStore();
  const tier = (ALL_TIERS.find((t) => t.id === params.tier)?.id ?? 'A1') as TierId;
  const set = params.set !== undefined && params.set !== '' ? Number(params.set) : undefined;
  const review = params.review === '1';
  // oturum açılınca bir kez kurulur (cevaplar ilerlemeyi değiştirse de liste sabit kalır)
  const [steps] = useState(() => vocabSession(tier, state.vocab, { set, review, kid: state.settings.kid, n: review ? 12 : state.settings.kid ? 6 : 8 }));
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!steps.length) {
    return (
      <Screen tabBar={false}>
        <BackLink />
        <Title>{review ? 'Tekrar edilecek kelime yok' : 'Bu set bitti!'}</Title>
        <Mascot
          text={
            review
              ? 'Şu an tekrar zamanı gelmiş kelimen yok. Yeni kelimeler öğrenmeye devam edelim!'
              : 'Bu setin bütün kelimelerini gördün. Haritada sıradaki sete geçebilirsin.'
          }
        />
        <Body muted>Tekrar zamanı gelen kelimeler günün dersinde de karşına çıkar.</Body>
        <Button label="Haritaya dön" onPress={close} />
      </Screen>
    );
  }

  return <LessonRunner steps={steps} onExit={close} onDone={close} />;
}
