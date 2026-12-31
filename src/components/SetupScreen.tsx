import { Button, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { MODE_LABELS, type GameDefinition, type Mode, type Setup } from '../games/types';
import styles from './SetupScreen.module.css';

interface SetupScreenProps {
  game: GameDefinition;
  initial?: Setup;
  onStart: (setup: Setup) => void;
}

const SetupScreen = ({ game, initial, onStart }: SetupScreenProps) => {
  const [mode, setMode] = useState<Mode>(initial?.mode ?? game.modes[0]);
  const [names, setNames] = useState<[string, string]>(initial?.players ?? ['', '']);
  const [options, setOptions] = useState<Record<string, string>>(
    () =>
      initial?.options ??
      Object.fromEntries((game.options ?? []).map((option) => [option.id, option.choices[0]])),
  );

  const start = (event: FormEvent) => {
    event.preventDefault();
    onStart({
      mode,
      players: [names[0].trim() || 'Player 1', names[1].trim() || 'Player 2'],
      options,
    });
  };

  return (
    <form className={styles.card} onSubmit={start}>
      {game.modes.length > 1 && (
        <Choice
          label="How do you want to play?"
          value={mode}
          choices={game.modes.map((value) => ({ value, label: MODE_LABELS[value] }))}
          onChange={(value) => setMode(value as Mode)}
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

      {game.options?.map((option) => (
        <Choice
          key={option.id}
          label={option.label}
          value={options[option.id]}
          choices={option.choices.map((value) => ({ value, label: value }))}
          onChange={(value) => setOptions({ ...options, [option.id]: value })}
        />
      ))}

      <Button type="submit" variant="contained" size="large">
        Start game
      </Button>
    </form>
  );
};

interface ChoiceProps {
  label: string;
  value: string;
  choices: { value: string; label: string }[];
  onChange: (value: string) => void;
}

const Choice = ({ label, value, choices, onChange }: ChoiceProps) => (
  <div>
    <p className={styles.question}>{label}</p>
    <ToggleButtonGroup
      exclusive
      fullWidth
      color="primary"
      value={value}
      aria-label={label}
      // Clicking the selected choice sends null; keep the current one.
      onChange={(_, next: string | null) => next && onChange(next)}
    >
      {choices.map((choice) => (
        <ToggleButton key={choice.value} value={choice.value}>
          {choice.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  </div>
);

export default SetupScreen;
