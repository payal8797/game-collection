import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import styles from './SetupScreen.module.css';

interface ChoiceProps {
  label: string;
  value: string;
  choices: { value: string; label: string }[];
  onChange: (value: string) => void;
}

/** A question with a row of answers. */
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

export default Choice;
