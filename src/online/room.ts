import { onDisconnect, onValue, push, ref, serverTimestamp, set, update } from 'firebase/database';
import type { GroupTurn, Progress, TableEvent, Turn } from '../games/types';
import { db, signIn } from './firebase';

export interface RoomPlayer {
  uid: string;
  name: string;
  online: boolean;
}

export interface Room {
  game: string;
  options?: Record<string, string>;
  /** Who starts the first round. After that, players take turns starting. */
  first: number;
  round: number;
  createdAt: number;
  players: { 0: RoomPlayer; [seat: number]: RoomPlayer | undefined };
  /** How many can join. Only group games have this. */
  seats?: number;
  /** When the current round began. Only group games have this, and only once the host starts. */
  startedAt?: number;
  /** Turns by round, then by number, so nobody can change a turn once it's made. */
  turns?: Record<string, Record<string, GroupTurn>>;
  events?: Record<string, Record<string, TableEvent>>;
  progress?: Record<string, Record<number, Progress>>;
}

// Leaves out characters that are easy to mix up, such as O and 0.
const CODE_CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 5;

const newCode = () =>
  Array.from(
    crypto.getRandomValues(new Uint32Array(CODE_LENGTH)),
    (value) => CODE_CHARACTERS[value % CODE_CHARACTERS.length],
  ).join('');

const roundKey = (round: number) => `r${round}`;

export const createRoom = async (details: Pick<Room, 'game' | 'options' | 'first' | 'seats'> & { name: string }) => {
  const { name, seats, ...rest } = details;
  const uid = await signIn();
  const code = newCode();
  await set(ref(db, `rooms/${code}`), {
    ...rest,
    ...(seats && { seats }),
    round: 0,
    createdAt: serverTimestamp(),
    players: { 0: { uid, name, online: true } },
  });
  return code;
};

/** Calls back with the room each time it changes, or null if it doesn't exist. */
export const watchRoom = (code: string, onRoom: (room: Room | null) => void, onError: () => void) =>
  onValue(ref(db, `rooms/${code}`), (snapshot) => onRoom(snapshot.val()), onError);

const takeSeat = (code: string, seat: number, player: RoomPlayer) => set(ref(db, `rooms/${code}/players/${seat}`), player);

export const joinRoom = (code: string, uid: string, name: string) => takeSeat(code, 1, { uid, name, online: true });

export const seatedPlayers = (room: Room): RoomPlayer[] => Object.values(room.players).filter((player) => player !== undefined);

/** Takes the first free seat. Someone else can grab it at the same moment, so this tries the next one too. */
export const joinGroup = async (code: string, room: Room, uid: string, nameFor: (seat: number) => string) => {
  for (let seat = seatedPlayers(room).length; ; seat++) {
    try {
      return await takeSeat(code, seat, { uid, name: nameFor(seat), online: true });
    } catch (error) {
      if (seat + 1 >= (room.seats ?? 2)) throw error;
    }
  }
};

const RETRY_MS = 1000;
const ignore = () => undefined;

/**
 * Keeps the "online" flag right, including when the tab closes or the
 * connection drops. If it's ever wrong while this page is open, such as after
 * closing a second tab with the same game, it's put right again.
 */
export const trackPresence = (code: string, seat: number) => {
  const flag = ref(db, `rooms/${code}/players/${seat}/online`);
  let connected = false;
  let online: boolean | null = null;
  let retry: ReturnType<typeof setTimeout> | undefined;

  const announce = () => {
    // Can be turned down if two people try to take a seat at the same moment.
    onDisconnect(flag).set(false).catch(ignore);
    set(flag, true).catch(ignore);
  };
  const stopConnection = onValue(ref(db, '.info/connected'), (snapshot) => {
    connected = snapshot.val() === true;
    if (connected) announce();
  });
  const stopFlag = onValue(flag, (snapshot) => {
    online = snapshot.val();
    clearTimeout(retry);
    if (online === false) {
      retry = setTimeout(() => {
        if (connected && online === false) announce();
      }, RETRY_MS);
    }
  });
  return () => {
    stopConnection();
    stopFlag();
    clearTimeout(retry);
    onDisconnect(flag).cancel().catch(ignore);
    set(flag, false).catch(ignore);
  };
};

const listTurns = (room: Room) =>
  Object.entries(room.turns?.[roundKey(room.round)] ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, turn]) => turn);

/** For two-player rooms, where the rules only allow seats 0 and 1. */
export const getTurns = (room: Room) => listTurns(room) as Turn[];
export const getGroupTurns = (room: Room): GroupTurn[] => listTurns(room);

export const sendTurn = (code: string, room: Room, turn: Turn) => {
  const number = String(getTurns(room).length).padStart(3, '0');
  return set(ref(db, `rooms/${code}/turns/${roundKey(room.round)}/${number}`), turn);
};

export const startNextRound = (code: string, room: Room) => set(ref(db, `rooms/${code}/round`), room.round + 1);

// Group games can run past 1,000 turns, so their numbers have four digits.
export const sendGroupTurn = (code: string, room: Room, turn: GroupTurn) => {
  const number = String(listTurns(room).length).padStart(4, '0');
  return set(ref(db, `rooms/${code}/turns/${roundKey(room.round)}/${number}`), turn);
};

/** The host starts the first round once everyone has joined. */
export const startGroup = (code: string) => set(ref(db, `rooms/${code}/startedAt`), serverTimestamp());

export const startNextGroupRound = (code: string, room: Room) =>
  update(ref(db, `rooms/${code}`), { round: room.round + 1, startedAt: serverTimestamp() });

/** Everything that happened this round, oldest first. */
export const getEvents = (room: Room): TableEvent[] =>
  Object.entries(room.events?.[roundKey(room.round)] ?? {})
    .sort(([keyA, a], [keyB, b]) => a.at - b.at || (keyA < keyB ? -1 : 1))
    .map(([, event]) => event);

export const sendEvent = (code: string, round: number, event: Omit<TableEvent, 'at'>): Promise<void> =>
  set(push(ref(db, `rooms/${code}/events/${roundKey(round)}`)), { ...event, at: serverTimestamp() });

export const getProgress = (room: Room): Record<number, Progress | undefined> => room.progress?.[roundKey(room.round)] ?? {};

export const sendProgress = (code: string, round: number, seat: number, typed: number) =>
  set(ref(db, `rooms/${code}/progress/${roundKey(round)}/${seat}`), { typed, at: serverTimestamp() });

let clockOffset = 0;

/** Keeps `serverNow` in step with the server while a game is open. */
export const syncClock = () =>
  onValue(ref(db, '.info/serverTimeOffset'), (snapshot) => {
    clockOffset = snapshot.val() ?? 0;
  });

export const serverNow = () => Date.now() + clockOffset;
