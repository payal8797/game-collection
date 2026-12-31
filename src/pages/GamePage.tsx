import { Button } from '@mui/material';
import { Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GameShell from '../components/GameShell';
import SetupScreen from '../components/SetupScreen';
import { PLAYER_1, PLAYER_2 } from '../games/players';
import type { GameDefinition, Setup } from '../games/types';
import { releaseFocus } from '../games/useKeys';

const DEFAULT_SETUP: Setup = {
  mode: 'solo',
  players: [PLAYER_1, PLAYER_2],
  first: 0,
  difficulty: 'Medium',
  options: {},
};

const GamePage = ({ game }: { game: GameDefinition }) => {
  const { modes, options, Play } = game;
  // A solo-only game with no options has nothing to ask, so it starts straight away.
  const needsSetup = modes.some((mode) => mode !== 'solo') || Boolean(options?.length);

  const navigate = useNavigate();
  const [setup, setSetup] = useState<Setup | null>(needsSetup ? null : DEFAULT_SETUP);
  const [lastSetup, setLastSetup] = useState<Setup>();
  const [round, setRound] = useState(0);

  const start = async (next: Setup) => {
    if (next.mode === 'online') {
      const { createRoom } = await import('../online/room');
      const code = await createRoom({
        game: game.slug,
        options: next.options,
        first: next.first,
        name: next.players[0],
      });
      navigate(`/play/${game.slug}/${code}`);
      return;
    }
    setLastSetup(next);
    setSetup(next);
  };

  const actions = setup && (
    <>
      {needsSetup && (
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
        <SetupScreen game={game} initial={lastSetup} onStart={start} />
      )}
    </GameShell>
  );
};

export default GamePage;
