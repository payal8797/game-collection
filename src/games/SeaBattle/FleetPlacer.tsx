import { Button } from '@mui/material';
import { useState } from 'react';
import { canPlace, randomFleet, SIZE, shipCells, type Ship } from './logic';
import styles from './SeaBattle.module.css';

interface FleetPlacerProps {
  fleet: Ship[];
  onChange: (fleet: Ship[]) => void;
  onReady: () => void;
}

const HINT = 'Pick a ship, then pick where it should go.';

const FleetPlacer = ({ fleet, onChange, onReady }: FleetPlacerProps) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [message, setMessage] = useState(HINT);
  const shipAt = (cell: number) => fleet.findIndex((ship) => shipCells(ship).includes(cell));

  const tryPlace = (index: number, changes: Partial<Ship>) => {
    const ship = { ...fleet[index], ...changes };
    // Pull the ship back onto the board if its end would stick out.
    ship.row = Math.min(ship.row, SIZE - (ship.vertical ? ship.length : 1));
    ship.col = Math.min(ship.col, SIZE - (ship.vertical ? 1 : ship.length));
    if (canPlace(ship, fleet.filter((_, other) => other !== index))) {
      onChange(fleet.with(index, ship));
      setMessage(HINT);
    } else setMessage('It doesn’t fit there. Ships can’t touch each other.');
  };

  const pick = (cell: number) => {
    const ship = shipAt(cell);
    if (ship >= 0 && ship !== selected) {
      setSelected(ship);
      setMessage('Pick where it should go, or rotate it.');
    } else if (selected !== null) tryPlace(selected, { row: Math.floor(cell / SIZE), col: cell % SIZE });
  };

  return (
    <>
      <p className={styles.hint} role="status">
        {message}
      </p>
      <div className={`${styles.grid} ${styles.placing}`}>
        {Array.from({ length: SIZE * SIZE }, (_, cell) => {
          const ship = shipAt(cell);
          return (
            <button
              key={cell}
              type="button"
              className={styles.cell}
              data-ship={ship >= 0 || undefined}
              data-selected={(ship >= 0 && ship === selected) || undefined}
              aria-label={`Row ${Math.floor(cell / SIZE) + 1}, column ${(cell % SIZE) + 1}: ${
                ship >= 0 ? `ship of ${fleet[ship].length}` : 'water'
              }`}
              onClick={() => pick(cell)}
            />
          );
        })}
      </div>
      <div className={styles.buttons}>
        <Button
          variant="outlined"
          color="inherit"
          onClick={() => {
            onChange(randomFleet());
            setSelected(null);
            setMessage(HINT);
          }}
        >
          Shuffle
        </Button>
        <Button
          variant="outlined"
          color="inherit"
          disabled={selected === null}
          onClick={() => tryPlace(selected!, { vertical: !fleet[selected!].vertical })}
        >
          Rotate
        </Button>
        <Button variant="contained" color="secondary" onClick={onReady}>
          Ready
        </Button>
      </div>
    </>
  );
};

export default FleetPlacer;
