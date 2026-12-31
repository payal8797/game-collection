import { Button } from '@mui/material';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import GameShell from '../components/GameShell';
import Players from '../components/Players';
import { playerName, YOU } from '../games/players';
import { seedFrom } from '../games/random';
import type { GroupGameDefinition, GroupSetup } from '../games/types';
import Invite from './Invite';
import JoinForm from './JoinForm';
import Message from './Message';
import styles from './OnlinePage.module.css';
import {
  getEvents,
  getGroupTurns,
  getProgress,
  joinGroup,
  seatedPlayers,
  sendEvent,
  sendGroupTurn,
  sendProgress,
  serverNow,
  startGroup,
  startNextGroupRound,
  syncClock,
  trackPresence,
  type Room,
} from './room';

interface GroupRoomProps {
  game: GroupGameDefinition;
  code: string;
  room: Room;
  uid: string;
}

/** An online game for more than two: people gather in a lobby, then the host starts. */
const GroupRoom = ({ game, code, room, uid }: GroupRoomProps) => {
  const players = seatedPlayers(room);
  const seat = players.findIndex((player) => player.uid === uid);

  if (seat < 0) {
    if (room.startedAt) {
      return (
        <Message game={game} title="This game has already started">
          Ask your friends to send a new link when they’re done, or start a game of your own.
        </Message>
      );
    }
    if (players.length >= (room.seats ?? 0)) {
      return (
        <Message game={game} title="This game is full">
          All {players.length} places are taken. You can start a game of your own.
        </Message>
      );
    }
    return (
      <GameShell game={game}>
        <JoinForm
          host={players[0].name}
          title={game.title}
          onJoin={(name) => joinGroup(code, room, uid, (free) => name || playerName(free))}
        />
      </GameShell>
    );
  }
  return <Seated game={game} code={code} room={room} seat={seat} />;
};

type SeatedProps = Omit<GroupRoomProps, 'uid'> & { seat: number };

const Seated = (props: SeatedProps) => {
  const { code, seat, room } = props;
  useEffect(() => trackPresence(code, seat), [code, seat]);
  useEffect(() => syncClock(), []);
  return room.startedAt ? <Match {...props} startedAt={room.startedAt} /> : <Lobby {...props} />;
};

const Lobby = ({ game, code, room, seat }: SeatedProps) => {
  const [failed, setFailed] = useState(false);
  const players = seatedPlayers(room);
  const names = players.map((player, i) => (i === seat ? `${player.name} (you)` : player.name));

  return (
    <GameShell game={game}>
      <Players players={names} turn={null} away={players.map((player) => !player.online)} />
      <Invite game={game}>
        <p role="status">
          {players.length} of {room.seats} are here.{' '}
          {seat > 0
            ? `${players[0].name} will start the game when everyone’s ready.`
            : players.length < 2
              ? 'You need at least one more to start.'
              : 'Start when everyone’s here. Nobody can join after that.'}
        </p>
        {seat === 0 && (
          <Button
            variant="contained"
            color="secondary"
            size="large"
            disabled={players.length < 2}
            onClick={() => {
              setFailed(false);
              startGroup(code).catch(() => setFailed(true));
            }}
          >
            Start game
          </Button>
        )}
        {failed && <p role="alert">That didn’t go through. Try again.</p>}
      </Invite>
    </GameShell>
  );
};

const Match = ({ game, code, room, seat, startedAt }: SeatedProps & { startedAt: number }) => {
  const { Play } = game;
  const [over, setOver] = useState(false);
  const [failed, setFailed] = useState(false);
  const [optionsAtStart] = useState(room.options ?? {});
  const { round } = room;

  // Compared as text, so someone coming or going doesn't count as a change of players.
  const roster = JSON.stringify(seatedPlayers(room).map((player) => player.name));
  const setup = useMemo<GroupSetup>(() => {
    const names: string[] = JSON.parse(roster);
    return {
      mode: 'online',
      // "You" would read as this player, so rename a friend who calls themselves that.
      players: names.map((name, i) => (i === seat ? YOU : name === YOU ? playerName(i) : name)),
      first: round % names.length,
      difficulty: 'Medium',
      options: optionsAtStart,
    };
  }, [roster, seat, round, optionsAtStart]);

  const away = seatedPlayers(room).map((player) => !player.online);
  const turns = useMemo(() => getGroupTurns(room), [room]);
  const events = useMemo(() => getEvents(room), [room]);
  const onOverChange = useCallback((next: boolean) => setOver(next), []);

  const send = (action: Promise<void>) => {
    setFailed(false);
    action.catch(() => setFailed(true));
  };

  const missing = setup.players.filter((_, i) => i !== seat && away[i]);
  const list = missing.length > 1 ? `${missing.slice(0, -1).join(', ')} and ${missing.at(-1)}` : missing[0];

  return (
    <GameShell game={game}>
      <Suspense fallback={<p>Setting up the table…</p>}>
        <Play
          key={round}
          setup={setup}
          online={{
            id: `${code}-${round}`,
            seat,
            // The server picks the creation time, so nobody can choose their own luck.
            seed: seedFrom(`${code}-${round}-${room.createdAt}`),
            away,
            onOverChange,
            turns,
            send: (turn) => send(sendGroupTurn(code, room, turn)),
            events,
            sendEvent: (kind, text) => send(sendEvent(code, round, { player: seat, kind, text })),
            progress: getProgress(room),
            sendProgress: (typed) => send(sendProgress(code, round, seat, typed)),
            startedAt,
            now: serverNow,
          }}
        />
      </Suspense>
      <div className={styles.footer}>
        {over && (
          <Button
            variant="contained"
            color="secondary"
            size="large"
            // If several people press this together, only the first request counts. That's fine.
            onClick={() => startNextGroupRound(code, room).catch(() => undefined)}
          >
            Play again
          </Button>
        )}
        <p role="status">
          {failed
            ? 'That didn’t go through. Try again.'
            : list
              ? `${list} left. They can rejoin with the same link.`
              : 'Everyone is here'}
        </p>
      </div>
    </GameShell>
  );
};

export default GroupRoom;
