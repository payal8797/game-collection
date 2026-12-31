import { LADDERS, LAST, placeOf, SNAKES } from './logic';

const SNAKE_COLORS = ['#2fb872', '#8f6bff', '#f0433a', '#2f6bff'];

const center = (square: number) => {
  const { col, row } = placeOf(square);
  return { x: col * 10 + 5, y: 95 - row * 10 };
};

const Ladder = ({ from, to }: { from: number; to: number }) => {
  const a = center(from);
  const b = center(to);
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const rungs = Math.floor(length / 4);
  return (
    <g transform={`translate(${a.x} ${a.y}) rotate(${angle})`} stroke="#a2602a" strokeLinecap="round">
      <path d={`M0-1.8H${length}M0 1.8H${length}`} strokeWidth="1" />
      {Array.from({ length: rungs }, (_, i) => (
        <path key={i} d={`M${((i + 0.5) * length) / rungs}-1.8v3.6`} strokeWidth="0.8" />
      ))}
    </g>
  );
};

const Snake = ({ from, to, color }: { from: number; to: number; color: string }) => {
  const head = center(from);
  const tail = center(to);
  const length = Math.hypot(tail.x - head.x, tail.y - head.y);
  const angle = (Math.atan2(tail.y - head.y, tail.x - head.x) * 180) / Math.PI;
  const waves = Math.max(2, Math.round(length / 12));
  const step = length / waves;
  const body = Array.from({ length: waves }, (_, i) => `q${step / 2} ${i % 2 ? -5 : 5} ${step} 0`).join('');
  return (
    <g transform={`translate(${head.x} ${head.y}) rotate(${angle})`}>
      <path d={`M0 0${body}`} fill="none" stroke="#17213c" strokeWidth="2.8" strokeLinecap="round" />
      <path d={`M0 0${body}`} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <ellipse rx="2.8" ry="2.3" fill={color} stroke="#17213c" strokeWidth="0.4" />
      <circle cx="-0.8" cy="-1" r="0.65" fill="#fff" />
      <circle cx="-0.8" cy="1" r="0.65" fill="#fff" />
      <circle cx="-1" cy="-1" r="0.3" fill="#17213c" />
      <circle cx="-1" cy="1" r="0.3" fill="#17213c" />
    </g>
  );
};

const Board = () => (
  <svg viewBox="0 0 100 100" role="img" aria-label="Board with squares 1 to 100">
    {Array.from({ length: LAST }, (_, i) => {
      const { col, row } = placeOf(i + 1);
      const last = i + 1 === LAST;
      return (
        <g key={i}>
          <rect x={col * 10} y={90 - row * 10} width="10" height="10" fill={last ? '#ffc531' : (col + row) % 2 ? '#fff4d9' : '#bfe5cf'} />
          <text x={col * 10 + 0.8} y={90 - row * 10 + 3.2} fontSize="2.8" fontWeight="600" fill="#17213c">
            {i + 1}
          </text>
        </g>
      );
    })}
    {Object.entries(LADDERS).map(([from, to]) => (
      <Ladder key={from} from={Number(from)} to={to} />
    ))}
    {Object.entries(SNAKES).map(([from, to], i) => (
      <Snake key={from} from={Number(from)} to={to} color={SNAKE_COLORS[i % SNAKE_COLORS.length]} />
    ))}
  </svg>
);

export default Board;
