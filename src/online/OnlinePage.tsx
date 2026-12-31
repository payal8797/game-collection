import { Button } from '@mui/material';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import GameShell from '../components/GameShell';
import { PLAYER_2, YOU } from '../games/players';
import type { AnyGame, GameDefinition, Player, Setup } from '../games/types';
import GroupRoom from './GroupRoom';
import Invite from './Invite';
import JoinForm from './JoinForm';
import Message from './Message';
import styles from './OnlinePage.module.css';
import { getTurns, joinRoom, sendTurn, startNextRound, trackPresence, type Room, type RoomPlayer } from './room';
import { useRoom } from './useRoom';

interface OnlinePageProps {
  game: AnyGame;
  code: string;
}

const OnlinePage = ({ game, code }: OnlinePageProps) => {
  const state = useRoom(code);

  if (state.status === 'loading') {
    return (
      <GameShell game={game}>
        <p>Connecting…</p>
      </GameShell>
    );
  }
  if (state.status === 'error') {
    return (
      <Message game={game} title="Couldn’t connect">
        Check your internet connection, then reload the page.
      </Message>
    );
  }
  if (state.status !== 'ready' || state.room.game !== game.slug) {
    return (
      <Message game={game} title="We can’t find that game">
        The link may be incomplete. Ask your friend to send it again.
      </Message>
    );
  }

  const { room, uid } = state;
  if (game.seats) return <GroupRoom game={game} code={code} room={room} uid={uid} />;
  const [host, guest] = [room.players[0], room.players[1]];

  if (host.uid === uid) {
    return guest ? (
      <Match game={game} code={code} room={room} seat={0} friend={guest} />
    ) : (
      <GameShell game={game}>
        <Invite game={game} />
      </GameShell>
    );
  }
  if (guest?.uid === uid) return <Match game={game} code={code} room={room} seat={1} friend={host} />;
  if (guest) {
    return (
      <Message game={game} title="This game is full">
        Two people are already playing. You can start a game of your own.
      </Message>
    );
  }
  return (
    <GameShell game={game}>
      <JoinForm host={host.name} title={game.title} onJoin={(name) => joinRoom(code, uid, name || PLAYER_2)} />
    </GameShell>
  );
};

interface MatchProps {
  game: GameDefinition;
  code: string;
  room: Room;
  seat: Player;
  friend: RoomPlayer;
}

const Match = ({ game, code, room, seat, friend }: MatchProps) => {
  const { Play } = game;
  const [over, setOver] = useState(false);
  const [failed, setFailed] = useState(false);
  const [optionsAtStart] = useState(room.options ?? {});

  useEffect(() => trackPresence(code, seat), [code, seat]);

  // "You" would read as this player, so rename a friend who calls themselves that.
  const friendName = friend.name === YOU ? 'Friend' : friend.name;
  const first = ((room.first + room.round) % 2) as Player;
  const setup = useMemo<Setup>(
    () => ({
      mode: 'online',
      players: seat === 0 ? [YOU, friendName] : [friendName, YOU],
      first,
      difficulty: 'Medium',
      options: optionsAtStart,
    }),
    [seat, friendName, first, optionsAtStart],
  );
  const turns = useMemo(() => getTurns(room), [room]);
  const onOverChange = useCallback((next: boolean) => setOver(next), []);

  const send = (action: Promise<void>) => {
    setFailed(false);
    action.catch(() => setFailed(true));
  };

  return (
    <GameShell game={game}>
      <Suspense fallback={<p>Setting up the table…</p>}>
        <Play
          key={room.round}
          setup={setup}
          online={{ id: `${code}-${room.round}`, seat, turns, onOverChange, send: (turn) => send(sendTurn(code, room, turn)) }}
        />
      </Suspense>
      <div className={styles.footer}>
        {over && (
          <Button
            variant="contained"
            color="secondary"
            size="large"
            // If both players press this together, the second request is turned down. That's fine.
            onClick={() => startNextRound(code, room).catch(() => undefined)}
          >
            Play again
          </Button>
        )}
        <p role="status">
          {failed
            ? 'That move didn’t go through. Try again.'
            : friend.online
              ? `${friendName} is here`
              : `${friendName} is offline. They can rejoin with the same link.`}
        </p>
      </div>
    </GameShell>
  );
};

export default OnlinePage;
