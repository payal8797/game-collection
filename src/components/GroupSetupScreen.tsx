import { Button, TextField } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { isDefaultName, playerName, YOU } from '../games/players';
import { DIFFICULTIES, MODE_HINTS, MODE_LABELS, type Difficulty, type GroupGameDefinition, type GroupSetup, type Mode } from '../games/types';
import { loadName, saveName } from '../remembered';
import Choice from './Choice';
import styles from './SetupScreen.module.css';

interface GroupSetupScreenProps {
  game: GroupGameDefinition;
  initial?: GroupSetup;
  /** Rejects if an online game can't be created. */
  onStart: (setup: GroupSetup) => Promise<void>;
}

/** Setup for games that more than two people can play. */
const GroupSetupScreen = ({ game, initial, onStart }: GroupSetupScreenProps) => {
  const [mode, setMode] = useState<Mode>(initial?.mode ?? game.modes[0]);
  const [count, setCount] = useState(initial?.mode === 'bot' || initial?.mode === 'local' ? initial.players.length : 2);
  const [names, setNames] = useState<string[]>(() =>
    Array.from({ length: game.seats.table }, (_, seat) => {
      const name = initial?.mode === 'local' || seat === 0 ? initial?.players[seat] : undefined;
      return (!name || isDefaultName(name) ? '' : name) || (seat === 0 ? loadName() : '');
    }),
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? 'Medium');
  const [options, setOptions] = useState<Record<string, string>>(
    () => initial?.options ?? Object.fromEntries((game.options ?? []).map((option) => [option.id, option.initial ?? option.choices[0]])),
  );
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const isOnline = mode === 'online';

  const players = () => {
    const seats = Array.from({ length: count }, (_, seat) => seat);
    if (mode === 'solo') return [YOU];
    if (mode === 'online') return [names[0].trim() || playerName(0)];
    if (mode === 'local') return seats.map((seat) => names[seat].trim() || playerName(seat));
    return seats.map((seat) => (seat === 0 ? YOU : count === 2 ? 'Bot' : `Bot ${seat}`));
  };

  const start = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setFailed(false);
    if (mode === 'online') saveName(names[0].trim());
    try {
      await onStart({ mode, players: players(), first: 0, difficulty, options });
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  const nameField = (seat: number, label: string) => (
    <TextField
      key={seat}
      label={label}
      value={names[seat]}
      onChange={(event) => setNames(names.map((name, i) => (i === seat ? event.target.value : name)))}
      slotProps={{ htmlInput: { maxLength: 20 } }}
      autoComplete="off"
    />
  );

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

      {(mode === 'bot' || mode === 'local') && (
        <Choice
          label={mode === 'bot' ? 'How many players, including you?' : 'How many players?'}
          value={String(count)}
          choices={Array.from({ length: game.seats.table - 1 }, (_, i) => ({ value: String(i + 2), label: String(i + 2) }))}
          onChange={(value) => setCount(Number(value))}
        />
      )}

      {mode === 'local' && (
        <div className={styles.names}>{Array.from({ length: count }, (_, seat) => nameField(seat, playerName(seat)))}</div>
      )}
      {isOnline && nameField(0, 'Your name')}

      {mode === 'bot' && !game.skipSetup?.includes('difficulty') && (
        <Choice
          label={count === 2 ? 'How good is the bot?' : 'How good are the bots?'}
          value={difficulty}
          choices={DIFFICULTIES.map((value) => ({ value, label: value }))}
          onChange={(value) => setDifficulty(value as Difficulty)}
        />
      )}

      {game.options?.map((option) => (
        <Choice
          key={option.id}
          label={option.label}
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

export default GroupSetupScreen;
