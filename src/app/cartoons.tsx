// Çizgi Dersler: her ders büyük, resimli bir kutu; kazanılan yıldızlar altında.
import { router } from 'expo-router';

import { cartoonStars } from '@/components/cartoon-strip';
import { BackLink, PicTile, Screen, TileGrid, Title } from '@/components/ui';
import { CARTOONS, cartoonKey } from '@/data/cartoons';
import { useStore } from '@/lib/store';

export default function CartoonsScreen() {
  const { state } = useStore();
  return (
    <Screen tabBar={false}>
      <BackLink />
      <Title sub="Kıpır resimlerle anlatıyor, sonunda küçük bir oyun var.">Çizgi Dersler 🎬</Title>
      <TileGrid>
        {CARTOONS.map((c) => {
          const stars = cartoonStars(state.games[cartoonKey(c.id)]?.best);
          return (
            <PicTile
              key={c.id}
              emoji={c.emoji}
              title={c.title}
              color={c.color}
              sub={stars ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : 'İzle ▶'}
              onPress={() => router.push({ pathname: '/cartoon/[id]', params: { id: c.id } })}
            />
          );
        })}
      </TileGrid>
    </Screen>
  );
}
