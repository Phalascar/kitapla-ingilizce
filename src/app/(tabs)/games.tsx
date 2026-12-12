// Oyunlar: çocuklara uygun oyunlar büyük, resimli kutular halinde. Seviye ve günlük oyun
// seçenekleri yok; oyunlar çocuğun kelimelerinden (A1) sorulur.
import { router } from 'expo-router';

import { PicTile, Screen, TileGrid, Title } from '@/components/ui';
import { GAMES, type GameInfo } from '@/lib/games/list';
import { useStore } from '@/lib/store';

/** Okuma ya da ileri kelime bilgisi isteyen oyunlar (dedektif, eş-zıt, cümle kurma) burada yok. */
const KID_GAMES = ['where', 'memory', 'wordsearch', 'anagram', 'hangman', 'speed', 'guess', 'dictation', 'crossword'];

/** Kutunun altındaki kısa yazı */
const SHORT: Record<string, string> = {
  where: 'Saklanan eşyayı bul',
  memory: 'Kartları eşleştir',
  wordsearch: 'Kelimeleri yakala',
  anagram: 'Harfleri diz',
  hangman: 'Harf harf bul',
  speed: '60 saniye yarış',
  guess: 'Gizli kelime',
  dictation: 'Dinle ve yaz',
  crossword: 'Kareleri doldur',
};

const open = (g: GameInfo) => router.push({ pathname: '/games/[game]', params: { game: g.id } });

export default function GamesScreen() {
  const { state } = useStore();
  const games = KID_GAMES.map((id) => GAMES.find((g) => g.id === id)).filter((g): g is GameInfo => !!g);
  const [first, ...rest] = games;
  const badge = (g: GameInfo) => (state.games[g.id] ? `🏆 ${state.games[g.id].best}` : 'Yeni!');

  return (
    <Screen>
      <Title sub="Oyna, kelimeleri eğlenerek öğren!">Oyunlar 🎮</Title>
      <TileGrid>
        {first ? (
          <PicTile
            wide
            emoji={first.emoji}
            title={first.name}
            sub={SHORT[first.id]}
            color={first.color}
            badge={badge(first)}
            onPress={() => open(first)}
          />
        ) : null}
        {rest.map((g) => (
          <PicTile
            key={g.id}
            emoji={g.emoji}
            title={g.name}
            sub={SHORT[g.id]}
            color={g.color}
            badge={badge(g)}
            onPress={() => open(g)}
          />
        ))}
      </TileGrid>
    </Screen>
  );
}
