import { useEffect, useState } from 'react';
import { signIn } from './firebase';
import { watchRoom, type Room } from './room';

type RoomState = { status: 'loading' | 'missing' | 'error' } | { status: 'ready'; room: Room; uid: string };

export const useRoom = (code: string): RoomState => {
  const [state, setState] = useState<RoomState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    let stopWatching: (() => void) | undefined;
    const fail = () => active && setState({ status: 'error' });

    signIn()
      .then((uid) => {
        if (!active) return;
        stopWatching = watchRoom(
          code,
          (room) => setState(room ? { status: 'ready', room, uid } : { status: 'missing' }),
          fail,
        );
      })
      .catch(fail);

    return () => {
      active = false;
      stopWatching?.();
    };
  }, [code]);

  return state;
};
