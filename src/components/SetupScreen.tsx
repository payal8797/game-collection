import { Button, TextField } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { BOT, isDefaultName, PLAYER_1, PLAYER_2, YOU } from '../games/players';
import { DIFFICULTIES, MODE_HINTS, MODE_LABELS, type Difficulty, type GameDefinition, type Mode, type Setup } from '../games/types';
import { loadName, saveName } from '../remembered';
import Choice from './Choice';
import styles from './SetupScreen.module.css';

interface SetupScreenProps {
  game: GameDefinition;
  initial?: Setup;
  /** Rejects if an online game can't be created. */
  onStart: (setup: Setup) => Promise<void>;
}

const SetupScreen = ({ game, initial, onStart }: SetupScreenProps) => {
  const [mode, setMode] = useState<Mode>(initial?.mode ?? game.modes[0]);
  const [names, setNames] = useState(() =>
    (initial?.players ?? ['', '']).map((name, i) => (isDefaultName(name) ? '' : name) || (i === 0 ? loadName() : '')),
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? 'Medium');
  const [first, setFirst] = useState<0 | 1>(initial?.first ?? 0);
  const vsBot = mode === 'bot';
  const isOnline = mode === 'online';
  const rival = vsBot ? BOT : 'Friend';
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [options, setOptions] = useState<Record<string, string>>(
    () => initial?.options ?? Object.fromEntries((game.options ?? []).map((option) => [option.id, option.initial ?? option.choices[0]])),
  );

  const start = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setFailed(false);
    if (mode === 'online') saveName(names[0].trim());
    const setup: Setup = {
      mode,
      players: vsBot ? [names[0].trim() || YOU, BOT] : [names[0].trim() || PLAYER_1, names[1].trim() || PLAYER_2],
      first: vsBot || isOnline ? first : 0,
      difficulty,
      options,
    };
    try {
      await onStart(setup);
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  return (
    <form className={styles.card} onSubmit={start}>
      <p className={styles.goal}>{game.rules.goal}</p>
      {game.modes.length > 1 && (
        <Choice
          label="How do you want to play?"
          value={mode}
          choices={game.modes.map((value) => ({ value, label: MODE_LABELS[value] }))}
          onChange={(value) => {
            setMode(value as Mode);
            setFailed(false);
    if (mode === 'online') saveName(names[0].trim());
          }}
          hint={MODE_HINTS[mode]}
        />
      )}

      {mode === 'local' && (
        <div className={styles.names}>
          <TextField
            label="Player 1"
            value={names[0]}
            onChange={(event) => setNames([event.target.value, names[1]])}
            slotProps={{ htmlInput: { maxLength: 20 } }}
            autoComplete="off"
          />
          <TextField
            label="Player 2"
            value={names[1]}
            onChange={(event) => setNames([names[0], event.target.value])}
            slotProps={{ htmlInput: { maxLength: 20 } }}
            autoComplete="off"
          />
        </div>
      )}

      {isOnline && (
        <TextField
          label="Your name"
          value={names[0]}
          onChange={(event) => setNames([event.target.value, names[1]])}
          slotProps={{ htmlInput: { maxLength: 20 } }}
          autoComplete="off"
        />
      )}

      {vsBot && !game.skipSetup?.includes('difficulty') && (
        <Choice
          label="How good is the bot?"
          value={difficulty}
          choices={DIFFICULTIES.map((value) => ({ value, label: value }))}
          onChange={(value) => setDifficulty(value as Difficulty)}
        />
      )}

      {(vsBot || isOnline) && !game.skipSetup?.includes('first') && (
        <Choice
          label="Who goes first?"
          value={first === 0 ? YOU : rival}
          choices={[YOU, rival].map((value) => ({ value, label: value }))}
          onChange={(value) => setFirst(value === YOU ? 0 : 1)}
        />
      )}

      {game.options?.map((option) => (
        <Choice
          key={option.id}
          label={((vsBot || isOnline) && option.ownLabel) || option.label}
          value={options[option.id]}
          choices={option.choices.map((value) => ({ value, label: value }))}
          onChange={(value) => setOptions({ ...options, [option.id]: value })}
        />
      ))}

      {failed && (
        <p className={styles.error} role="alert">
          Couldn’t create the game. Check your internet connection and try again.
        </p>
      )}

      <Button type="submit" variant="contained" size="large" disabled={busy} className={styles.start}>
        {!isOnline ? 'Start game' : busy ? 'Creating link…' : 'Get a link to share'}
      </Button>
    </form>
  );
};

export default SetupScreen;
