import { LANES, TRACK_CELLS, YARDS } from './layout';
import { SAFE } from './logic';

const STAR = 'M.5.14l.11.23.25.03-.18.18.05.25L.5.71l-.23.12.05-.25L.14.4l.25-.03z';

const Board = ({ colors }: { colors: string[] }) => (
  <svg viewBox="0 0 15 15" aria-hidden="true">
    <rect width="15" height="15" fill="#fff" />
    {YARDS.map(([x, y], corner) => (
      <g key={corner}>
        <rect x={x} y={y} width="6" height="6" fill={colors[corner]} />
        <rect x={x + 1} y={y + 1} width="4" height="4" rx="0.6" fill="#fff" />
        {[1.5, 3.5].flatMap((dx) =>
          [1.5, 3.5].map((dy) => <circle key={`${dx}${dy}`} cx={x + dx + 0.5} cy={y + dy + 0.5} r="0.55" fill={colors[corner]} opacity="0.3" />),
        )}
      </g>
    ))}
    {TRACK_CELLS.map(([x, y], square) => (
      <g key={square} transform={`translate(${x} ${y})`}>
        <rect width="1" height="1" fill={square % 13 === 0 ? colors[square / 13] : '#fff'} stroke="#17213c" strokeWidth="0.04" />
        {SAFE.includes(square) && <path d={STAR} fill={square % 13 === 0 ? '#fff' : '#a3a9b8'} />}
      </g>
    ))}
    {LANES.flatMap((lane, corner) =>
      lane.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={colors[corner]} stroke="#17213c" strokeWidth="0.04" />
      )),
    )}
    {['M6 6v3l1.5-1.5z', 'M6 6h3L7.5 7.5z', 'M9 6v3L7.5 7.5z', 'M6 9h3L7.5 7.5z'].map((path, corner) => (
      <path key={corner} d={path} fill={colors[corner]} stroke="#17213c" strokeWidth="0.04" />
    ))}
  </svg>
);

export default Board;
