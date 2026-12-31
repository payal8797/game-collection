import { useEffect, useMemo, useState } from 'react';
import { newSeed } from './random';
import type { Difficulty, GroupOnline, GroupSetup, GroupTurn } from './types';
import { useBotTurn } from './useBotTurn';

/** A turn-based game for two or more, as plain functions. Every move is a single number below 1000. */
export interface GroupEngine<State> {
  /** All luck comes from the seed, so every device sees the same dice and cards. */
  start: (setup: GroupSetup, seed: number) => State;
  /** Whose turn it is, or null when the game is over. */
  turn: (state: State) => number | null;
  /** The state after this move, or null if the move isn't allowed. */
  play: (state: State, move: number) => State | null;
  chooseMove: (state: State, difficulty: Difficulty) => number;
}

/** Long enough for someone who left to reload the page. */
const AWAY_MS = 4000;

/** Plays every turn in order, skipping any made out of turn or against the rules. */
export const replayGroup = <State>(engine: GroupEngine<State>, setup: GroupSetup, seed: number, turns: GroupTurn[]): State =>
  turns.reduce(
    (state, { player, move }) => (engine.turn(state) === player ? (engine.play(state, move) ?? state) : state),
    engine.start(setup, seed),
  );

/** Runs a group game against bots, on one device or online. `botDelay` leaves time to see each move. */
export const useGroupGame = <State>(engine: GroupEngine<State>, setup: GroupSetup, online?: GroupOnline, botDelay = 900) => {
  const [localTurns, setLocalTurns] = useState<GroupTurn[]>([]);
  const [localSeed] = useState(newSeed);
  const turns = online ? online.turns : localTurns;
  const seed = online ? online.seed : localSeed;
  const state = useMemo(() => replayGroup(engine, setup, seed, turns), [engine, setup, seed, turns]);

  const turn = engine.turn(state);
  const over = turn === null;
  /** Which player this device belongs to, or null when people share it. */
  const seat = online ? online.seat : setup.mode === 'bot' ? 0 : null;
  const canPlay = !over && (seat === null || turn === seat);

  const add = (next: GroupTurn) => (online ? online.send(next) : setLocalTurns([...localTurns, next]));

  const play = (move: number) => {
    if (canPlay && engine.play(state, move)) add({ player: turn, move });
  };

  const isBot = setup.mode === 'bot' && !over && turn !== 0;
  // When someone leaves, the first player still here moves for them so the game can go on.
  const standIn = Boolean(online && !over && turn !== seat && online.away[turn] && online.away.indexOf(false) === seat);
  useBotTurn(
    isBot || standIn,
    () => {
      if (turn === null) return;
      const move = engine.chooseMove(state, setup.difficulty);
      add(online ? { player: turn, move, by: online.seat } : { player: turn, move });
    },
    turns.length,
    standIn ? AWAY_MS : botDelay,
  );

  const onOverChange = online?.onOverChange;
  useEffect(() => onOverChange?.(over), [onOverChange, over]);

  return { state, turn, canPlay, play, seat, turnCount: turns.length };
};
