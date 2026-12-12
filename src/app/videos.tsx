// Videolar: kısa, sesli gramer videoları; her biri büyük, resimli bir kutu.
import { BackLink, PicTile, Screen, TileGrid, Title } from '@/components/ui';
import { openVideo } from '@/components/video-strip';
import { VIDEOS, videoKey } from '@/data/grammar-videos';
import { videoLength } from '@/lib/narrator';
import { useStore } from '@/lib/store';

export default function VideosScreen() {
  const { state } = useStore();
  return (
    <Screen tabBar={false}>
      <BackLink />
      <Title sub="Kıpır kısa videolarla anlatıyor, sonunda iki soru soruyor.">Videolar 📺</Title>
      <TileGrid>
        {VIDEOS.map((v) => {
          const watched = !!state.games[videoKey(v.id)];
          return (
            <PicTile
              key={v.id}
              emoji={v.emoji}
              title={v.title}
              sub={v.en}
              color={v.color}
              badge={watched ? '✓ İzlendi' : `▶ ${videoLength(v)}`}
              onPress={() => openVideo(v.id)}
            />
          );
        })}
      </TileGrid>
    </Screen>
  );
}
