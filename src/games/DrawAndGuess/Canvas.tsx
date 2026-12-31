import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { CANVAS, ERASER, INK_NAMES, INKS, packStroke, unpackStroke, type Stroke } from './logic';
import styles from './DrawAndGuess.module.css';

const SEND_EVERY_MS = 200;
const MAX_POINTS = 120;
const PEN = 7;
const ERASER_SIZE = 44;

const paint = (context: CanvasRenderingContext2D, { ink, points }: Stroke) => {
  context.strokeStyle = INKS[ink];
  context.lineWidth = ink === ERASER ? ERASER_SIZE : PEN;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  context.moveTo(...points[0]);
  // A single point still leaves a dot.
  for (const point of points.length > 1 ? points.slice(1) : points) context.lineTo(...point);
  context.stroke();
};

interface CanvasProps {
  strokes: string[];
  /** Left out for people who can only watch. */
  onStroke?: (stroke: string) => void;
  onClear?: () => void;
}

const Canvas = ({ strokes, onStroke, onClear }: CanvasProps) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ink, setInk] = useState(0);
  const pending = useRef<{ stroke: Stroke; sentAt: number } | null>(null);
  const drawn = useMemo(() => strokes.map(unpackStroke).filter((stroke) => stroke !== null), [strokes]);

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, CANVAS.width, CANVAS.height);
    for (const stroke of drawn) paint(context, stroke);
    if (pending.current) paint(context, pending.current.stroke);
  }, [drawn]);

  const pointAt = (event: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const box = event.currentTarget.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * CANVAS.width, ((event.clientY - box.top) / box.height) * CANVAS.height];
  };

  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!onStroke || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pending.current = { stroke: { ink, points: [pointAt(event)] }, sentAt: event.timeStamp };
  };

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const line = pending.current;
    if (!line || !onStroke) return;
    const { points } = line.stroke;
    const point = pointAt(event);
    const previous = points[points.length - 1];
    if (Math.hypot(point[0] - previous[0], point[1] - previous[1]) < 3) return;
    points.push(point);
    const context = canvas.current?.getContext('2d');
    if (context) paint(context, { ink: line.stroke.ink, points: [previous, point] });
    // Sent in pieces, so friends see the line while it's being drawn.
    if (event.timeStamp - line.sentAt > SEND_EVERY_MS || points.length >= MAX_POINTS) {
      pending.current = { stroke: { ink: line.stroke.ink, points: [point] }, sentAt: event.timeStamp };
      onStroke(packStroke(line.stroke));
    }
  };

  const finish = () => {
    const line = pending.current;
    pending.current = null;
    if (line) onStroke?.(packStroke(line.stroke));
  };

  return (
    <div className={styles.drawing}>
      <canvas
        ref={canvas}
        width={CANVAS.width}
        height={CANVAS.height}
        className={styles.canvas}
        data-drawing={onStroke ? true : undefined}
        aria-label="Drawing"
        role="img"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
      />
      {onStroke && (
        <div className={styles.tools}>
          {INKS.map((color, index) => (
            <button
              key={color}
              type="button"
              className={styles.ink}
              style={{ backgroundColor: color }}
              aria-label={INK_NAMES[index]}
              aria-pressed={ink === index}
              onClick={() => setInk(index)}
            >
              {index === ERASER && (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 15l9-9 6 6-7 7H8z" fill="#ff9cc2" stroke="#17213c" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          ))}
          <button type="button" className={styles.clear} onClick={onClear}>
            Clear
          </button>
        </div>
      )}
    </div>
  );
};

export default Canvas;
