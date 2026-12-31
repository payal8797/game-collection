import { Button } from '@mui/material';
import { useContext, useEffect, type ReactNode } from 'react';
import { RoundContext } from '../games/useRound';
import styles from './Status.module.css';

interface StatusProps {
  children: ReactNode;
  /** When the game has ended, this offers another one. */
  over?: boolean;
}

/** The line above a board saying whose turn it is or who won. */
const Status = ({ children, over = false }: StatusProps) => {
  const { restart, onOverChange } = useContext(RoundContext);
  useEffect(() => onOverChange?.(over), [onOverChange, over]);

  return (
    <div className={styles.row} data-over={over || undefined}>
      <p className={styles.status} role="status">
        {children}
      </p>
      {over && restart && (
        <Button variant="contained" color="secondary" size="large" onClick={restart}>
          Play again
        </Button>
      )}
    </div>
  );
};

export default Status;
