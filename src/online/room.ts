import { onDisconnect, onValue, ref, serverTimestamp, set } from 'firebase/database';
import type { Player, Turn } from '../games/types';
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
  first: Player;
  round: number;
  createdAt: number;
  players: { 0: RoomPlayer; 1?: RoomPlayer };
  /** Turns by round, then by number, so nobody can change a turn once it's made. */
  turns?: Record<string, Record<string, Turn>>;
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

export const createRoom = async (details: Pick<Room, 'game' | 'options' | 'first'> & { name: string }) => {
  const { name, ...rest } = details;
  const uid = await signIn();
  const code = newCode();
  await set(ref(db, `rooms/${code}`), {
    ...rest,
    round: 0,
    createdAt: serverTimestamp(),
    players: { 0: { uid, name, online: true } },
  });
  return code;
};

/** Calls back with the room each time it changes, or null if it doesn't exist. */
export const watchRoom = (code: string, onRoom: (room: Room | null) => void, onError: () => void) =>
  onValue(ref(db, `rooms/${code}`), (snapshot) => onRoom(snapshot.val()), onError);

export const joinRoom = (code: string, uid: string, name: string) =>
  set(ref(db, `rooms/${code}/players/1`), { uid, name, online: true });

/** Keeps the "online" flag right, including when the tab closes or the connection drops. */
export const trackPresence = (code: string, seat: Player) => {
  const flag = ref(db, `rooms/${code}/players/${seat}/online`);
  const stop = onValue(ref(db, '.info/connected'), async (snapshot) => {
    if (!snapshot.val()) return;
    await onDisconnect(flag).set(false);
    await set(flag, true);
  });
  return () => {
    stop();
    void onDisconnect(flag).cancel();
    void set(flag, false);
  };
};

export const getTurns = (room: Room): Turn[] =>
  Object.entries(room.turns?.[roundKey(room.round)] ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, turn]) => turn);

export const sendTurn = (code: string, room: Room, turn: Turn) => {
  const number = String(getTurns(room).length).padStart(3, '0');
  return set(ref(db, `rooms/${code}/turns/${roundKey(room.round)}/${number}`), turn);
};

export const startNextRound = (code: string, room: Room) => set(ref(db, `rooms/${code}/round`), room.round + 1);
