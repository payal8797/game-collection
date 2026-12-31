import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { AnyGame } from '../games/types';
import { releaseFocus } from '../games/useKeys';
import { PauseContext } from '../games/usePaused';
import { useTitle } from '../useTitle';
import HeaderButton from './HeaderButton';
import styles from './GameShell.module.css';

interface GameShellProps {
  game: AnyGame;
  /** Extra header buttons. */
  actions?: ReactNode;
  /** Holds timed games still. */
  paused?: boolean;
  children: ReactNode;
}

/** The header, rules popup and table that every game sits on. */
const GameShell = ({ game: { title, rules }, actions, paused = false, children }: GameShellProps) => {
  const [showRules, setShowRules] = useState(false);
  useTitle(title);

  return (
    <>
      <header className={styles.header}>
        <HeaderButton icon="back" label="All games" component={Link} to="/" />
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.actions}>
          <HeaderButton
            icon="rules"
            label="Rules"
            onClick={(event) => {
              releaseFocus(event);
              setShowRules(true);
            }}
          />
          {actions}
        </div>
      </header>

      <main className={styles.stage}>
        <PauseContext.Provider value={showRules || paused}>{children}</PauseContext.Provider>
      </main>

      <Dialog
        open={showRules}
        onClose={() => setShowRules(false)}
        fullWidth
        maxWidth="sm"
        aria-labelledby="rules-title"
      >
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

export default GameShell;
