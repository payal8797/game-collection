import { useEffect, useMemo, useRef, useState } from 'react';
import type { Difficulty, Online, Player, Setup, Turn } from './types';
import { useTurnAlert } from '../useTurnAlert';
import { useBotTurn } from './useBotTurn';

/** A two-player game as plain functions. Every move is a single number, such as a square or column. */
export interface Engine<State> {
  start: (setup: Setup) => State;
  /** Whose turn it is, or null when the game is over. */
  turn: (state: State) => Player | null;
  /** The state after this move, or null if the move isn't allowed. */
  play: (state: State, move: number) => State | null;
  chooseMove: (state: State, difficulty: Difficulty) => number;
}

/** Plays every turn in order, skipping any made out of turn or against the rules. */
export const replay = <State>(engine: Engine<State>, setup: Setup, turns: Turn[]): State =>
  turns.reduce(
    (state, { player, move }) => (engine.turn(state) === player ? (engine.play(state, move) ?? state) : state),
    engine.start(setup),
  );

/** Runs a two-player game against the bot, on one device or online. */
export const useTurnGame = <State>(engine: Engine<State>, setup: Setup, online?: Online) => {
  const [localTurns, setLocalTurns] = useState<Turn[]>([]);
  const turns = online ? online.turns : localTurns;
  const state = useMemo(() => replay(engine, setup, turns), [engine, setup, turns]);

  const turn = engine.turn(state);
  const over = turn === null;
  const vsBot = setup.mode === 'bot';
  const canPlay = !over && (online ? turn === online.seat : !(vsBot && turn === 1));

  const add = (next: Turn) => (online ? online.send(next) : setLocalTurns([...localTurns, next]));

  const play = (move: number) => {
    if (canPlay && engine.play(state, move)) add({ player: turn, move });
  };

  useBotTurn(
    vsBot && turn === 1,
    () => add({ player: 1, move: engine.chooseMove(state, setup.difficulty) }),
    turns.length,
  );

  useTurnAlert(online !== undefined && turn === online.seat);

  /** Which player this device belongs to, or null when two people share it. */
  const seat = online ? online.seat : vsBot ? 0 : null;

  return { state, turn, canPlay, play, seat, turnCount: turns.length };
};

/** Makes a move without asking the player, such as answering a shot. Pass null when there's nothing to do. */
export const useAutoPlay = (move: number | null, turnCount: number, play: (move: number) => void) => {
  const played = useRef(-1);
  useEffect(() => {
    if (move === null || played.current === turnCount) return;
    played.current = turnCount;
    play(move);
  });
};
