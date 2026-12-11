import { useLocalSearchParams } from 'expo-router';

import { closeGame, GameScreen } from '@/components/game-ui';
import { AnagramGame } from '@/components/games/anagram-game';
import { CrosswordGame } from '@/components/games/crossword-game';
import { DetectiveGame } from '@/components/games/detective-game';
import { DictationGame } from '@/components/games/dictation-game';
import { GuessGame } from '@/components/games/guess-game';
import { HangmanGame } from '@/components/games/hangman-game';
import { MemoryGame } from '@/components/games/memory-game';
import { ScrambleGame } from '@/components/games/scramble-game';
import { SpeedGame } from '@/components/games/speed-game';
import { SynAntGame } from '@/components/games/synant-game';
import { WhereGame } from '@/components/games/where-game';
import { WordSearchGame } from '@/components/games/wordsearch-game';
import { Body, Button } from '@/components/ui';
import type { DailyId, GameId } from '@/lib/games/list';

const SCREENS: Record<GameId | DailyId, () => React.JSX.Element> = {
  where: WhereGame,
  detective: DetectiveGame,
  crossword: CrosswordGame,
  wordsearch: WordSearchGame,
  guess: () => <GuessGame />,
  memory: MemoryGame,
  anagram: AnagramGame,
  speed: SpeedGame,
  synant: () => <SynAntGame />,
  hangman: HangmanGame,
  scramble: () => <ScrambleGame />,
  dictation: DictationGame,
  'daily-guess': () => <GuessGame daily />,
  'daily-scramble': () => <ScrambleGame daily />,
  'daily-synant': () => <SynAntGame daily />,
};

export default function GameRoute() {
  const { game } = useLocalSearchParams<{ game: string }>();
  const Screen = SCREENS[game as GameId | DailyId];
  if (!Screen) {
    return (
      <GameScreen title="Oyun">
        <Body>Bu oyun bulunamadı.</Body>
        <Button label="Oyunlara dön" onPress={closeGame} />
      </GameScreen>
    );
  }
  // oyun değişince (ör. günlükten serbest moda) baştan kurulsun
  return <Screen key={game} />;
}
