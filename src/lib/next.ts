// "Devam" düğmesi: kullanıcının ne yapacağını düşünmesine gerek kalmasın diye
// sıradaki en doğru adımı seçer (günün dersi → tekrar → seçili yoldaki sıradaki durak).
import { router } from 'expo-router';

import { currentNode, NODE_ICON, openNode } from './path';
import type { AppState } from './store';
import { currentSet, dueCount, PHRASE_TIERS, tierForLevel, tierInfo, type TierId } from './vocab';

export type Lane = 'vocab' | 'grammar' | 'phrases';

export type NextAction = {
  icon: string;
  title: string;
  sub: string;
  cta: string;
  go: () => void;
  /** dokununca açılacak sandık (haritadaki gibi) */
  chest?: string;
};

const openSet = (tier: TierId, set: number) =>
  router.push({ pathname: '/vocab/[tier]', params: { tier, set: String(set) } });

/** Seçili yoldaki sıradaki durak */
export function laneAction(s: AppState, lane: Lane): NextAction | null {
  if (lane === 'grammar') {
    const node = currentNode(s);
    if (!node) return null;
    if (node.kind === 'chest') {
      return {
        icon: '🎁',
        title: 'Ödül sandığı seni bekliyor',
        sub: 'Gramer Yolu’nda bir bölümü bitirdin, ödülünü al!',
        cta: 'Sandığı aç',
        go: () => {},
        chest: node.id,
      };
    }
    return {
      icon: NODE_ICON[node.kind],
      title: node.title,
      sub:
        node.kind === 'check'
          ? `${node.lvl} seviye kontrolü · 12 soru`
          : node.kind === 'video'
            ? `Gramer Yolu · ${node.lvl} · story tarzı video`
            : `Gramer Yolu · ${node.lvl} · kısa bilgi + sorular`,
      cta: node.kind === 'video' ? 'Videoyu izle' : 'Derse başla',
      go: () => openNode(node),
    };
  }
  const tiers: TierId[] = lane === 'phrases' ? PHRASE_TIERS.map((t) => t.id) : [tierForLevel(s.level)];
  for (const tier of tiers) {
    const set = currentSet(tier, s.vocab);
    if (set < 0) continue;
    const info = tierInfo(tier);
    return {
      icon: info.emoji,
      title: `${info.name} · Set ${set + 1}`,
      sub: lane === 'phrases' ? 'Kalıplar Yolu · her sette 20 kalıp' : `Kelime Yolu · ${info.id} · her sette 20 kelime`,
      cta: 'Öğrenmeye başla',
      go: () => openSet(tier, set),
    };
  }
  return null;
}

/** Ana ekrandaki büyük "Devam" kartı */
export function nextAction(s: AppState, lane: Lane): NextAction {
  const kid = s.settings.kid;
  if (!s.testDone && !kid) {
    return {
      icon: '🎯',
      title: 'Önce seviyeni bulalım',
      sub: '3 dakikalık kısa bir test; sana uygun kelimelerden başlarız.',
      cta: 'Teste başla',
      go: () => router.push('/test'),
    };
  }
  if (!s.today.completed) {
    return {
      icon: '☀️',
      title: 'Günün dersi',
      sub: kid
        ? `${s.settings.newPerDay} yeni kelime, resimli sorular ve sesli tekrarlar`
        : `${s.settings.newPerDay} yeni kelime · cümle kurma · dinleme · konuşma`,
      cta: 'Başla!',
      go: () => router.push('/daily'),
    };
  }
  const due = dueCount(s.vocab);
  if (due >= 5) {
    return {
      icon: '🔁',
      title: `${due} kelime tekrar bekliyor`,
      sub: 'Unutmadan önce kısa bir tekrar: 2 dakika sürer.',
      cta: 'Tekrar et',
      go: () => router.push({ pathname: '/vocab/[tier]', params: { tier: tierForLevel(s.level), review: '1' } }),
    };
  }
  const step = laneAction(s, lane) ?? laneAction(s, 'vocab');
  if (step) return step;
  return {
    icon: '🏆',
    title: 'Bu yolu bitirdin!',
    sub: 'Kitap okuyarak ya da oyun oynayarak pekiştirebilirsin.',
    cta: 'Bir kitap aç',
    go: () => router.navigate('/library'),
  };
}
