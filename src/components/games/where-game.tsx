// "Anahtar Nerede?": ipucunu dinle/oku, saklanan eşyayı odada bul.
// Yer bildiren edatları (in, on, under, next to) oynayarak öğretir.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { BounceIn, FadeIn, ZoomIn } from 'react-native-reanimated';

import { GameResult, GameScreen, ScorePill } from '@/components/game-ui';
import { Body, Button, Card, Row } from '@/components/ui';
import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { shuffle } from '@/lib/games/pool';
import { sfx } from '@/lib/sfx';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';

type Prep = 'on' | 'under' | 'next to' | 'in';

type Spot = {
  id: string;
  emoji: string;
  name: string;
  /** Türkçe tamlayan: "yatağın" */
  of: string;
  preps: Prep[];
};

const SPOTS: Spot[] = [
  { id: 'bed', emoji: '🛏️', name: 'bed', of: 'yatağın', preps: ['on', 'under', 'next to'] },
  { id: 'sofa', emoji: '🛋️', name: 'sofa', of: 'kanepenin', preps: ['on', 'under', 'next to'] },
  { id: 'chair', emoji: '🪑', name: 'chair', of: 'sandalyenin', preps: ['on', 'under', 'next to'] },
  { id: 'box', emoji: '📦', name: 'box', of: 'kutunun', preps: ['in', 'on', 'next to'] },
  { id: 'car', emoji: '🚗', name: 'car', of: 'arabanın', preps: ['in', 'under', 'next to'] },
  { id: 'bag', emoji: '🎒', name: 'bag', of: 'çantanın', preps: ['in', 'next to'] },
  { id: 'door', emoji: '🚪', name: 'door', of: 'kapının', preps: ['next to'] },
  { id: 'basket', emoji: '🧺', name: 'basket', of: 'sepetin', preps: ['in', 'next to'] },
];

const THINGS = [
  { emoji: '🔑', name: 'key', tr: 'Anahtar' },
  { emoji: '🐱', name: 'cat', tr: 'Kedi' },
  { emoji: '⚽', name: 'ball', tr: 'Top' },
  { emoji: '🧸', name: 'teddy bear', tr: 'Oyuncak ayı' },
  { emoji: '📱', name: 'phone', tr: 'Telefon' },
  { emoji: '🍎', name: 'apple', tr: 'Elma' },
  { emoji: '📖', name: 'book', tr: 'Kitap' },
  { emoji: '👟', name: 'shoe', tr: 'Ayakkabı' },
  { emoji: '🐭', name: 'mouse', tr: 'Fare' },
];

const PREP_TR: Record<Prep, string> = { on: 'üstünde', under: 'altında', 'next to': 'yanında', in: 'içinde' };

const ROUNDS = 6;

type Round = { spots: Spot[]; thing: (typeof THINGS)[number]; spot: Spot; prep: Prep };

/** İlk turlarda yalnızca on/under, sonra in, en son next to da gelir */
function makeRound(i: number, lastThing?: string): Round {
  const allowed: Prep[] = i < 2 ? ['on', 'under'] : i < 4 ? ['on', 'under', 'in'] : ['on', 'under', 'in', 'next to'];
  for (;;) {
    const spots = shuffle(SPOTS).slice(0, 4);
    const choices = spots.flatMap((s) => s.preps.filter((p) => allowed.includes(p)).map((p) => ({ spot: s, prep: p })));
    if (!choices.length) continue;
    const pick = choices[Math.floor(Math.random() * choices.length)];
    const thing = shuffle(THINGS.filter((t) => t.name !== lastThing))[0];
    return { spots, thing, ...pick };
  }
}

const sentence = (r: Pick<Round, 'thing' | 'prep' | 'spot'>) => `The ${r.thing.name} is ${r.prep} the ${r.spot.name}.`;
const trSentence = (r: Pick<Round, 'thing' | 'prep' | 'spot'>) => `${r.thing.tr} ${r.spot.of} ${PREP_TR[r.prep]}.`;

/** Bir eşyanın çevresindeki tıklanabilir saklanma yerleri */
function SpotCell({
  spot,
  size,
  round,
  tried,
  found,
  onTry,
}: {
  spot: Spot;
  size: number;
  round: Round;
  tried: string[];
  found: boolean;
  onTry: (spot: Spot, prep: Prep) => void;
}) {
  const theme = useTheme();
  const h = size * 1.05;
  // eşya ortada; delikler üstte, altta, sağda ve (içine konabilenlerde) eşyanın alt yarısında
  const fs = Math.round(size * 0.42);
  const lh = Math.round(fs * 1.25);
  const pos: Record<Prep, object> = {
    on: { top: 3, left: size / 2 - 20 },
    under: { bottom: 5, left: size / 2 - 20 },
    'next to': { top: h / 2 - 20, right: 3 },
    in: { top: h / 2 + fs * 0.05, left: size / 2 - 20 },
  };
  return (
    <View style={[styles.cell, { width: size, height: h, backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <Text style={[styles.furniture, { top: h / 2 - lh / 2, fontSize: fs, lineHeight: lh }]}>{spot.emoji}</Text>
      {spot.preps.map((p) => {
        const key = `${spot.id}-${p}`;
        const isAnswer = spot.id === round.spot.id && p === round.prep;
        const wrong = tried.includes(key) && !isAnswer;
        if (isAnswer && found) {
          return (
            <Animated.Text key={key} entering={BounceIn.duration(600)} style={[styles.found, pos[p]]}>
              {round.thing.emoji}
            </Animated.Text>
          );
        }
        return (
          <Pressable
            key={key}
            disabled={found || wrong}
            onPress={() => onTry(spot, p)}
            accessibilityRole="button"
            accessibilityLabel={`${p} the ${spot.name}`}
            style={({ pressed }) => [
              styles.hole,
              pos[p],
              {
                backgroundColor: wrong ? theme.dangerSoft : p === 'in' ? `${theme.tintSoft}B3` : theme.tintSoft,
                borderColor: wrong ? theme.danger : theme.tint,
              },
              pressed && { transform: [{ scale: 0.9 }] },
            ]}>
            <Text style={{ fontSize: 16, fontWeight: '900', color: wrong ? theme.danger : theme.tint }}>{wrong ? '✕' : '?'}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function WhereGame() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { state, recordGame } = useStore();
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState(() => makeRound(0));
  const [tried, setTried] = useState<string[]>([]);
  const [found, setFound] = useState(false);
  const [score, setScore] = useState(0);
  const [showTr, setShowTr] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [result, setResult] = useState<{ score: number; best: number } | null>(null);

  const cell = Math.min(180, Math.floor((Math.min(width, MaxContentWidth) - 32 - 12) / 2));
  const clue = `It is ${round.prep} the ${round.spot.name}.`;

  useEffect(() => {
    speak(`Find the ${round.thing.name}! ${clue}`, 0.85);
  }, [round, clue]);

  const tryAt = (spot: Spot, prep: Prep) => {
    const key = `${spot.id}-${prep}`;
    if (spot.id === round.spot.id && prep === round.prep) {
      const misses = tried.length;
      const pts = misses === 0 ? 20 : misses === 1 ? 10 : 5;
      setScore(score + pts);
      setFound(true);
      setNote(null);
      sfx('correct');
      speak(`Yes! ${sentence(round)}`, 0.9);
      return;
    }
    const next = [...tried, key];
    setTried(next);
    sfx('wrong');
    const here = `That is ${prep} the ${spot.name}.`;
    setNote(`${here} (Orası: ${spot.of} ${PREP_TR[prep]})`);
    speak(`No. ${here}`, 0.9);
    // üç yanlıştan sonra yeri göster
    if (next.length >= 3) {
      setTimeout(() => {
        setFound(true);
        speak(sentence(round), 0.9);
      }, 900);
    }
  };

  const nextRound = () => {
    if (index + 1 >= ROUNDS) {
      const best = state.games.where?.best ?? 0;
      recordGame('where', score, 8);
      setResult({ score, best });
      return;
    }
    setIndex(index + 1);
    setRound(makeRound(index + 1, round.thing.name));
    setTried([]);
    setFound(false);
    setShowTr(false);
    setNote(null);
  };

  const restart = () => {
    setIndex(0);
    setRound(makeRound(0));
    setTried([]);
    setFound(false);
    setScore(0);
    setShowTr(false);
    setNote(null);
    setResult(null);
  };

  if (result) {
    return (
      <GameScreen title="Anahtar Nerede?" scroll>
        <GameResult emoji="🔑" title="Hepsini buldun!" score={result.score} best={result.best} xp={8} onAgain={restart}>
          <Card>
            <Body>
              <Text style={{ fontWeight: '900' }}>in</Text> = içinde · <Text style={{ fontWeight: '900' }}>on</Text> = üstünde ·{' '}
              <Text style={{ fontWeight: '900' }}>under</Text> = altında · <Text style={{ fontWeight: '900' }}>next to</Text> = yanında
            </Body>
          </Card>
        </GameResult>
      </GameScreen>
    );
  }

  return (
    <GameScreen title="Anahtar Nerede?" right={<ScorePill label={`${index + 1}/${ROUNDS} · ${score}`} />} scroll>
      <Card style={{ gap: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={[styles.find, { color: theme.text }]}>
            🔍 Find the {round.thing.name}! <Text style={{ fontSize: 30 }}>{round.thing.emoji}</Text>
          </Text>
          <Pressable
            onPress={() => speak(clue, 0.8)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="İpucunu dinle"
            style={({ pressed }) => [styles.listen, { backgroundColor: theme.sky }, pressed && { opacity: 0.7 }]}>
            <Text style={{ fontSize: 20 }}>🔊</Text>
          </Pressable>
        </Row>
        <Text style={[styles.clue, { color: theme.tint }]}>{clue}</Text>
        <Pressable onPress={() => setShowTr(!showTr)} hitSlop={6}>
          <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>
            {showTr ? `🇹🇷 ${trSentence(round)}` : 'Türkçesini göster'}
          </Text>
        </Pressable>
      </Card>

      <View style={styles.room}>
        {round.spots.map((s) => (
          <SpotCell key={s.id} spot={s} size={cell} round={round} tried={tried} found={found} onTry={tryAt} />
        ))}
      </View>

      {note && !found ? (
        <Animated.View entering={FadeIn}>
          <Body muted>❌ {note}</Body>
        </Animated.View>
      ) : null}

      {found ? (
        <Animated.View entering={ZoomIn.springify()} style={{ gap: 10 }}>
          <Card style={{ backgroundColor: tried.length < 3 ? theme.successSoft : theme.warningSoft, alignItems: 'center' }}>
            <Text style={{ fontSize: 40 }}>{round.thing.emoji}</Text>
            <Pressable onPress={() => speak(sentence(round), 0.85)}>
              <Text style={[styles.clue, { color: theme.text, textAlign: 'center' }]}>🔊 {sentence(round)}</Text>
            </Pressable>
            <Body muted>{trSentence(round)}</Body>
          </Card>
          <Button label={index + 1 >= ROUNDS ? 'Sonucu gör' : 'Sıradaki ▶'} variant="success" onPress={nextRound} />
        </Animated.View>
      ) : (
        <Body muted>Soru işaretlerine dokun: eşyanın üstü, altı, yanı ya da içi.</Body>
      )}
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  find: { fontSize: 20, fontWeight: '900', flexShrink: 1 },
  clue: { fontSize: 22, fontWeight: '900' },
  listen: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  room: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  cell: { borderRadius: 22, borderWidth: 2, borderBottomWidth: 5 },
  furniture: { position: 'absolute', left: 0, right: 0, textAlign: 'center' },
  hole: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  found: { position: 'absolute', fontSize: 34, width: 40, textAlign: 'center' },
});
