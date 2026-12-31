import { Button } from '@mui/material';
import { Suspense, useState, type ComponentType, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import GameShell from '../components/GameShell';
import GroupSetupScreen from '../components/GroupSetupScreen';
import SetupScreen from '../components/SetupScreen';
import { PLAYER_1, PLAYER_2 } from '../games/players';
import type { AnyGame, GroupSetup, Setup } from '../games/types';
import { releaseFocus } from '../games/useKeys';

const DEFAULT_SETUP: Setup = {
  mode: 'solo',
  players: [PLAYER_1, PLAYER_2],
  first: 0,
  difficulty: 'Medium',
  options: {},
};

const GamePage = ({ game }: { game: AnyGame }) => {
  if (game.seats) {
    return (
      <Table<GroupSetup>
        game={game}
        Play={game.Play}
        renderSetup={(initial, onStart) => <GroupSetupScreen game={game} initial={initial} onStart={onStart} />}
      />
    );
  }
  // A solo-only game with no options has nothing to ask, so it starts straight away.
  const needsSetup = game.modes.some((mode) => mode !== 'solo') || Boolean(game.options?.length);
  return (
    <Table<Setup>
      game={game}
      Play={game.Play}
      ready={needsSetup ? undefined : DEFAULT_SETUP}
      renderSetup={(initial, onStart) => <SetupScreen game={game} initial={initial} onStart={onStart} />}
    />
  );
};

interface TableProps<AnySetup> {
  game: AnyGame;
  Play: ComponentType<{ setup: AnySetup }>;
  /** Used instead of asking. */
  ready?: AnySetup;
  renderSetup: (initial: AnySetup | undefined, onStart: (setup: AnySetup) => Promise<void>) => ReactNode;
}

const Table = <AnySetup extends Setup | GroupSetup>({ game, Play, ready, renderSetup }: TableProps<AnySetup>) => {
  const navigate = useNavigate();
  const [setup, setSetup] = useState<AnySetup | null>(ready ?? null);
  const [lastSetup, setLastSetup] = useState<AnySetup>();
  const [round, setRound] = useState(0);

  const start = async (next: AnySetup) => {
    if (next.mode === 'online') {
      const { createRoom } = await import('../online/room');
      const code = await createRoom({
        game: game.slug,
        options: next.options,
        first: next.first,
        name: next.players[0],
        seats: game.seats?.online,
      });
      navigate(`/play/${game.slug}/${code}`);
      return;
    }
    setLastSetup(next);
    setSetup(next);
  };

  const actions = setup && (
    <>
      {!ready && (
        <Button color="inherit" onClick={() => setSetup(null)}>
          Change setup
        </Button>
      )}
      <Button
        variant="contained"
        color="secondary"
        onClick={(event) => {
          releaseFocus(event);
          setRound(round + 1);
        }}
      >
        Restart
      </Button>
    </>
  );

  return (
    <GameShell game={game} actions={actions}>
      {setup ? (
        <Suspense fallback={<p>Setting up the table…</p>}>
          <Play key={round} setup={setup} />
        </Suspense>
      ) : (
        renderSetup(lastSetup, start)
      )}
    </GameShell>
  );
};

export default GamePage;
