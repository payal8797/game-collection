import styles from './Dice.module.css';

const PIPS: Record<number, [number, number][]> = {
  1: [[2, 2]],
  2: [[1, 1], [3, 3]],
  3: [[1, 1], [2, 2], [3, 3]],
  4: [[1, 1], [3, 1], [1, 3], [3, 3]],
  5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]],
  6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]],
};

interface DiceProps {
  /** Null before the first roll. */
  value: number | null;
  /** Changes with every roll, so the same number twice still tumbles. */
  rollId: number;
  canRoll: boolean;
  onRoll: () => void;
}

const Dice = ({ value, rollId, canRoll, onRoll }: DiceProps) => (
  <div className={styles.dice}>
    <svg key={rollId} viewBox="0 0 80 80" className={styles.die} role="img" aria-label={value ? `Rolled ${value}` : 'Not rolled yet'}>
      <rect x="2" y="2" width="76" height="76" rx="16" fill="#fff" />
      {value && PIPS[value].map(([x, y]) => <circle key={`${x}${y}`} cx={x * 20} cy={y * 20} r="7.5" fill="#17213c" />)}
    </svg>
    <button type="button" className={styles.roll} disabled={!canRoll} onClick={onRoll}>
      Roll
    </button>
  </div>
);

export default Dice;
