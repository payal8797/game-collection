import { Button, TextField } from '@mui/material';
import { Suspense, useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import GameShell from '../components/GameShell';
import { PLAYER_2, YOU } from '../games/players';
import type { GameDefinition, Player, Setup } from '../games/types';
import Invite from './Invite';
import styles from './OnlinePage.module.css';
import { getTurns, joinRoom, sendTurn, startNextRound, trackPresence, type Room, type RoomPlayer } from './room';
import { useRoom } from './useRoom';

interface OnlinePageProps {
  game: GameDefinition;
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
      <JoinForm host={host.name} title={game.title} onJoin={(name) => joinRoom(code, uid, name)} />
    </GameShell>
  );
};

const Message = ({ game, title, children }: { game: GameDefinition; title: string; children: ReactNode }) => (
  <GameShell game={game}>
    <h2>{title}</h2>
    <p>{children}</p>
    <Button component={Link} to={`/${game.slug}`} variant="contained" color="secondary">
      Start a new game
    </Button>
  </GameShell>
);

interface JoinFormProps {
  host: string;
  title: string;
  onJoin: (name: string) => Promise<void>;
}

const JoinForm = ({ host, title, onJoin }: JoinFormProps) => {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const join = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setFailed(false);
    try {
      await onJoin(name.trim() || PLAYER_2);
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  return (
    <form className={styles.card} onSubmit={join}>
      <h2>
        {host} invited you to play {title}
      </h2>
      <TextField
        label="Your name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        slotProps={{ htmlInput: { maxLength: 20 } }}
        autoComplete="off"
        error={failed}
        helperText={failed && 'Couldn’t join. Check your connection and try again.'}
      />
      <Button type="submit" variant="contained" size="large" disabled={busy}>
        {busy ? 'Joining…' : 'Join game'}
      </Button>
    </form>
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
