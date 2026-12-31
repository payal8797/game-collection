import { Button, TextField } from '@mui/material';
import { useState, type ReactNode } from 'react';
import type { AnyGame } from '../games/types';
import styles from './OnlinePage.module.css';

interface InviteProps {
  game: AnyGame;
  /** Shown under the link, in place of the usual waiting message. */
  children?: ReactNode;
}

const Invite = ({ game, children }: InviteProps) => {
  const [copied, setCopied] = useState(false);
  const link = window.location.href;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false); // The link can still be selected and copied by hand.
    }
  };

  // Closing the share menu counts as an error, but there's nothing to fix.
  const share = () => navigator.share({ title: `Play ${game.title} with me`, url: link }).catch(() => undefined);

  return (
    <section className={styles.card}>
      <h2>{game.seats ? 'Send this link to your friends' : 'Send this link to a friend'}</h2>
      <TextField
        label="Game link"
        value={link}
        onFocus={(event) => event.target.select()}
        slotProps={{ input: { readOnly: true } }}
      />
      <div className={styles.buttons}>
        <Button variant="contained" size="large" onClick={copy}>
          {copied ? 'Copied' : 'Copy link'}
        </Button>
        {'share' in navigator && (
          <Button variant="outlined" size="large" onClick={share}>
            Share
          </Button>
        )}
      </div>
      {children ?? <p role="status">Waiting for your friend. The game starts here as soon as they join.</p>}
    </section>
  );
};

export default Invite;
