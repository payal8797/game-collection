import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { Suspense, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import GameShell from '../components/GameShell';
import HeaderButton from '../components/HeaderButton';
import GroupSetupScreen from '../components/GroupSetupScreen';
import SetupScreen from '../components/SetupScreen';
import { PLAYER_1, PLAYER_2 } from '../games/players';
import type { AnyGame, GroupSetup, Setup } from '../games/types';
import { releaseFocus } from '../games/useKeys';
import { RoundContext } from '../games/useRound';
import { loadSetup, saveRecent, saveSetup } from '../remembered';
import styles from './GamePage.module.css';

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
  const [lastSetup, setLastSetup] = useState<AnySetup | undefined>(() => loadSetup<AnySetup>(game));
  const [leaving, setLeaving] = useState<'restart' | 'setup' | null>(null);
  const [round, setRound] = useState(0);

  // Whether there's a game worth asking about before throwing it away.
  const touched = useRef(false);
  const over = useRef(false);

  const restart = () => {
    touched.current = false;
    setLeaving(null);
    setRound((current) => current + 1);
  };
  const changeSetup = () => {
    touched.current = false;
    setLeaving(null);
    setSetup(null);
  };
  const askFirst = (action: 'restart' | 'setup') => {
    if (touched.current && !over.current) setLeaving(action);
    else if (action === 'restart') restart();
    else changeSetup();
  };

  const playing = setup !== null;
  useEffect(() => {
    if (playing) saveRecent(game.slug);
  }, [playing, game.slug]);

  // Some games are played from the keyboard, without touching the board.
  useEffect(() => {
    if (!playing) return;
    const handle = (event: KeyboardEvent) => {
      const inGame = !(event.target instanceof Element && event.target.closest('header, [role="dialog"]'));
      if (inGame && event.key !== 'Tab') touched.current = true;
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [playing]);

  const roundContext = useMemo(
    () => ({
      restart: () => {
        touched.current = false;
        setRound((current) => current + 1);
      },
      onOverChange: (next: boolean) => {
        over.current = next;
      },
    }),
    [],
  );

  const start = async (next: AnySetup) => {
    saveSetup(game, next);
    setLastSetup(next);
    if (next.mode === 'online') {
      const { createRoom } = await import('../online/room');
      const code = await createRoom({
        game: game.slug,
        options: next.options,
        first: next.first,
        name: next.players[0],
        seats: game.seats?.online,
      });
      saveRecent(game.slug);
      navigate(`/play/${game.slug}/${code}`);
      return;
    }
    setSetup(next);
  };

  const actions = setup && (
    <>
      {!ready && (
        <HeaderButton icon="setup" label="Change setup" onClick={() => askFirst('setup')} />
      )}
      <HeaderButton
        icon="restart"
        label="Restart"
        highlight
        onClick={(event) => {
          releaseFocus(event);
          askFirst('restart');
        }}
      />
    </>
  );

  return (
    <GameShell game={game} actions={actions} paused={leaving !== null}>
      {setup ? (
        <Suspense fallback={<p>Setting up the table…</p>}>
          <RoundContext.Provider value={roundContext}>
            <div
              className={styles.table}
              onPointerDownCapture={() => {
                touched.current = true;
              }}
            >
              <Play key={round} setup={setup} />
            </div>
          </RoundContext.Provider>
        </Suspense>
      ) : (
        renderSetup(lastSetup, start)
      )}
      <Dialog open={leaving !== null} onClose={() => setLeaving(null)} aria-labelledby="leaving-title">
        <DialogTitle id="leaving-title">{leaving === 'setup' ? 'Leave this game?' : 'Start over?'}</DialogTitle>
        <DialogContent>You’ll lose the game you’re in the middle of.</DialogContent>
        <DialogActions>
          <Button onClick={() => setLeaving(null)}>Keep playing</Button>
          <Button variant="contained" onClick={leaving === 'setup' ? changeSetup : restart}>
            {leaving === 'setup' ? 'Change setup' : 'Start over'}
          </Button>
        </DialogActions>
      </Dialog>
    </GameShell>
  );
};

export default GamePage;
