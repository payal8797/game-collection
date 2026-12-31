import { Button, TextField } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { loadName, saveName } from '../remembered';
import styles from './OnlinePage.module.css';

interface JoinFormProps {
  host: string;
  title: string;
  /** The name is empty if they didn't give one. */
  onJoin: (name: string) => Promise<void>;
}

const JoinForm = ({ host, title, onJoin }: JoinFormProps) => {
  const [name, setName] = useState(loadName);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const join = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setFailed(false);
    saveName(name.trim());
    try {
      await onJoin(name.trim());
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

export default JoinForm;
