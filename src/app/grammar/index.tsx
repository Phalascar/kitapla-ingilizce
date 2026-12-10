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
      <BackLink fallback="/study" />
      <Title sub={`${done}/${LESSONS.length} ders · her ders kısa bilgi kartları ve sorulardan oluşur`}>Gramer Yolu ✍️</Title>
      <GrammarLane />
    </Screen>
  );
}
