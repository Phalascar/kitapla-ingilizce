// Kelime Kulesi oturumu: haritadaki bir durağın (setin) 20 kelimesi tek oturumda
// ya da tekrar. Set bitince bir sonraki durak açılır.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { LessonRunner } from '@/components/lesson-runner';
import { BackLink, Body, Button, Mascot, Screen, Title } from '@/components/ui';
import { vocabSession } from '@/lib/lesson';
import { sfx } from '@/lib/sfx';
import { useStore } from '@/lib/store';
import { ALL_TIERS, setCount, SET_SIZE, setStats, TIERS, type TierId } from '@/lib/vocab';

export default function VocabSessionScreen() {
  const params = useLocalSearchParams<{ tier: string; set?: string; review?: string }>();
  const { state } = useStore();
  const tier = (ALL_TIERS.find((t) => t.id === params.tier)?.id ?? 'A1') as TierId;
  const set = params.set !== undefined && params.set !== '' ? Number(params.set) : undefined;
  const review = params.review === '1';
  // haritadan açılan set: setin bütün kelimeleri (20) tek oturumda
  const n = review ? 12 : set !== undefined ? SET_SIZE : state.settings.kid ? 6 : 8;
  // oturum açılınca bir kez kurulur (cevaplar ilerlemeyi değiştirse de liste sabit kalır)
  const [steps] = useState(() => vocabSession(tier, state.vocab, { set, review, kid: state.settings.kid, n }));
  const [finished, setFinished] = useState(false);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const isWord = TIERS.some((t) => t.id === tier);
  const unit = isWord ? 'kelime' : 'kalıp';

  if (finished && set !== undefined) {
    const st = setStats(tier, set, state.vocab);
    const complete = st.seen >= st.total;
    const next = set + 1 < setCount(tier) ? set + 1 : -1;
    return (
      <Screen tabBar={false}>
        <Animated.View entering={ZoomIn.springify()} style={{ alignItems: 'center', gap: 6, paddingTop: 30 }}>
          <Text style={{ fontSize: 84 }}>{complete ? '🏅' : '👍'}</Text>
        </Animated.View>
        <Title sub={`${st.seen}/${st.total} ${unit}`}>{complete ? `Set ${set + 1} tamam!` : `Set ${set + 1}: ${st.seen}/${st.total}`}</Title>
        <Mascot
          text={
            complete
              ? next >= 0
                ? `Harika! ${st.total} ${isWord ? 'kelimenin' : 'kalıbın'} hepsini gördün. Haritada Set ${next + 1} açıldı.`
                : `Harika! Bu katın son setini de bitirdin.`
              : `Bu setin ${st.total - st.seen} ${isWord ? 'kelimesi' : 'kalıbı'} kaldı. Kaldığın yerden devam edebilirsin.`
          }
        />
        {complete && next >= 0 ? (
          <Button
            label={`Sıradaki: Set ${next + 1} ▶`}
            onPress={() => router.replace({ pathname: '/vocab/[tier]', params: { tier, set: String(next) } })}
          />
        ) : null}
        {!complete ? (
          <Button label="Devam et" onPress={() => router.replace({ pathname: '/vocab/[tier]', params: { tier, set: String(set) } })} />
        ) : null}
        <Button label="Haritaya dön" variant="secondary" onPress={close} />
      </Screen>
    );
  }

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

  const done = () => {
    if (set === undefined || review) return close();
    sfx('chest');
    setFinished(true);
  };

  return <LessonRunner steps={steps} onExit={close} onDone={done} />;
}
