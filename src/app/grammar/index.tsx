// Gramer Yolu: dersler harita üzerinde, yıldızlarla.
import { BackLink, Screen, Title } from '@/components/ui';
import { GrammarLane } from '@/components/learning-map';
import { LESSONS } from '@/lib/grammar';
import { useStore } from '@/lib/store';

export default function GrammarScreen() {
  const { state } = useStore();
  const done = LESSONS.filter((l) => state.grammar[l.id]?.done).length;
  return (
    <Screen tabBar={false}>
      <BackLink fallback="/" />
      <Title sub={`${done}/${LESSONS.length} ders · önce story video, sonra kısa bilgi kartları ve sorular`}>Gramer Yolu ✍️</Title>
      <GrammarLane />
    </Screen>
  );
}
