import { Button, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { BOT, isDefaultName, PLAYER_1, PLAYER_2, YOU } from '../games/players';
import { DIFFICULTIES, MODE_LABELS, type Difficulty, type GameDefinition, type Mode, type Setup } from '../games/types';
import styles from './SetupScreen.module.css';

interface SetupScreenProps {
  game: GameDefinition;
  initial?: Setup;
  onStart: (setup: Setup) => void;
}

const SetupScreen = ({ game, initial, onStart }: SetupScreenProps) => {
  const [mode, setMode] = useState<Mode>(initial?.mode ?? game.modes[0]);
  const [names, setNames] = useState(() =>
    (initial?.players ?? ['', '']).map((name) => (isDefaultName(name) ? '' : name)),
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? 'Medium');
  const [first, setFirst] = useState<0 | 1>(initial?.first ?? 0);
  const vsBot = mode === 'bot';
  const [options, setOptions] = useState<Record<string, string>>(
    () =>
      initial?.options ??
      Object.fromEntries((game.options ?? []).map((option) => [option.id, option.choices[0]])),
  );

  const start = (event: FormEvent) => {
    event.preventDefault();
    onStart({
      mode,
      players: vsBot
        ? [names[0].trim() || YOU, BOT]
        : [names[0].trim() || PLAYER_1, names[1].trim() || PLAYER_2],
      first: vsBot ? first : 0,
      difficulty,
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

      {vsBot && (
        <>
          <Choice
            label="How good is the bot?"
            value={difficulty}
            choices={DIFFICULTIES.map((value) => ({ value, label: value }))}
            onChange={(value) => setDifficulty(value as Difficulty)}
          />
          <Choice
            label="Who goes first?"
            value={first === 0 ? YOU : BOT}
            choices={[YOU, BOT].map((value) => ({ value, label: value }))}
            onChange={(value) => setFirst(value === YOU ? 0 : 1)}
          />
        </>
      )}

      {game.options?.map((option) => (
        <Choice
          key={option.id}
          label={(vsBot && option.botLabel) || option.label}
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
