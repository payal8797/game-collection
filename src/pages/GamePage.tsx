import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import SetupScreen from '../components/SetupScreen';
import { PLAYER_1, PLAYER_2 } from '../games/players';
import type { GameDefinition, Setup } from '../games/types';
import { useTitle } from '../useTitle';
import styles from './GamePage.module.css';

const DEFAULT_SETUP: Setup = {
  mode: 'solo',
  players: [PLAYER_1, PLAYER_2],
  first: 0,
  difficulty: 'Medium',
  options: {},
};

const GamePage = ({ game }: { game: GameDefinition }) => {
  const { title, modes, options, rules, Play } = game;
  // A solo-only game has nothing to ask, so it starts straight away.
  const needsSetup = modes.some((mode) => mode !== 'solo') || Boolean(options?.length);

  const [setup, setSetup] = useState<Setup | null>(needsSetup ? null : DEFAULT_SETUP);
  const [lastSetup, setLastSetup] = useState<Setup>();
  const [round, setRound] = useState(0);
  const [showRules, setShowRules] = useState(false);
  useTitle(title);

  const start = (next: Setup) => {
    setLastSetup(next);
    setSetup(next);
  };

  return (
    <>
      <header className={styles.header}>
        <Button component={Link} to="/" color="inherit">
          All games
        </Button>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.actions}>
          <Button color="inherit" onClick={() => setShowRules(true)}>
            Rules
          </Button>
          {setup && needsSetup && (
            <Button color="inherit" onClick={() => setSetup(null)}>
              Change setup
            </Button>
          )}
          {setup && (
            <Button variant="contained" color="secondary" onClick={() => setRound(round + 1)}>
              Restart
            </Button>
          )}
        </div>
      </header>

      <main className={styles.stage}>
        {setup ? (
          <Suspense fallback={<p>Setting up the table…</p>}>
            <Play key={round} setup={setup} />
          </Suspense>
        ) : (
          <SetupScreen game={game} initial={lastSetup} onStart={start} />
        )}
      </main>

      <Dialog open={showRules} onClose={() => setShowRules(false)} fullWidth maxWidth="sm" aria-labelledby="rules-title">
        <DialogTitle id="rules-title">How to play {title}</DialogTitle>
        <DialogContent className={styles.rules}>
          <p>{rules.goal}</p>
          <ol>
            {rules.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {rules.tips && (
            <>
              <h3>Tips</h3>
              <ul>
                {rules.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowRules(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default GamePage;
