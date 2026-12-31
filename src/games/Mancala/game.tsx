import { lazy } from 'react';
import type { GameDefinition } from '../types';

const SEEDS: [number, number, string][] = [
  [58, 60, '#ffc531'], [70, 72, '#6fd9ff'], [58, 80, '#ff9cc2'], [120, 60, '#9df0bf'], [120, 78, '#ffc531'],
  [176, 62, '#6fd9ff'], [188, 72, '#ff9cc2'], [174, 80, '#ffc531'], [186, 88, '#9df0bf'], [64, 124, '#9df0bf'],
  [114, 120, '#ff9cc2'], [128, 128, '#6fd9ff'], [182, 124, '#ffc531'],
];

const Cover = () => (
  <svg viewBox="0 0 240 170" aria-hidden="true">
    <rect x="14" y="26" width="212" height="122" rx="36" fill="#c98042" />
    <g fill="#7a4517">
      {[64, 120, 182].map((x) => (
        <g key={x}>
          <circle cx={x} cy="72" r="24" />
          <circle cx={x} cy="124" r="20" />
        </g>
      ))}
    </g>
    {SEEDS.map(([x, y, fill]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="6.5" fill={fill} />
    ))}
  </svg>
);

export const mancala: GameDefinition = {
  slug: 'mancala',
  title: 'Mancala',
  blurb: 'Scoop, sow, steal the seeds.',
  color: '#ffd98a',
  Cover,
  modes: ['bot', 'online', 'local'],
  rules: {
    goal: 'Collect more seeds in your store than your opponent.',
    steps: [
      'Your six pits are the row next to your name. Your store is the big pit at the end your arrow points to.',
      'Pick one of your pits. Its seeds are dropped one by one into the next pits, counterclockwise, including your store but not your opponent’s.',
      'If the last seed lands in your store, you go again.',
      'If it lands in an empty pit on your side, you capture it and all the seeds opposite.',
      'When one side is empty, the other player keeps the seeds left on theirs. The most seeds wins.',
    ],
    tips: ['A pit whose seeds exactly reach your store gives you a free turn.'],
  },
  Play: lazy(() => import('./Mancala')),
};
