import Scores from '../../components/Scores';
import Status from '../../components/Status';
import { winText, YOU } from '../players';
import type { GameProps, Player } from '../types';
import { useSecret } from '../useSecret';
import { useAutoPlay, useTurnGame } from '../useTurnGame';
import { CHOICES, engine, newPick, nextMessage, type Choice, type Pick } from './logic';
import styles from './RockPaperScissors.module.css';

const HANDS = ['✊', '✋', '✌️'];
const COLORS: [string, string] = ['#2f6bff', '#f0433a'];

const RockPaperScissors = ({ setup, online }: GameProps) => {
  const { state, turn, play, seat, turnCount } = useTurnGame(engine, setup, online);
  const { throws, scores } = state;
  const [saved, save] = useSecret<{ round: number; pick: Pick } | null>(online?.id, () => null);

  const me: Player = seat ?? 0;
  const rival: Player = me === 0 ? 1 : 0;
  // A pick only counts for the round it was made in.
  const pick = saved?.round === throws.length ? saved.pick : null;
  useAutoPlay(turn === me ? nextMessage(state, me, pick) : null, turnCount, play);

  const over = turn === null;
  const last = throws.at(-1);
  const rivalName = setup.players[rival];
  const status = over
    ? winText(setup.players[scores[0] > scores[1] ? 0 : 1])
    : pick
      ? `Waiting for ${rivalName}…`
      : !last
        ? 'Pick one'
        : last.winner === null
          ? 'Tie! Pick again'
          : `${setup.players[last.winner] === YOU ? 'You win' : `${setup.players[last.winner]} wins`} that one. Pick again`;

  const hand = (player: Player) => {
    // Once you've picked, the table is cleared for the next round.
    const choice = pick ? (player === me ? pick.choice : null) : (last?.choices[player] ?? null);
    return (
      <div className={styles.hand} data-winner={(!pick && last?.winner === player) || undefined}>
        <span role="img" aria-label={choice === null ? 'Hidden' : CHOICES[choice]}>
          {choice === null ? '?' : HANDS[choice]}
        </span>
        <span>{setup.players[player]}</span>
      </div>
    );
  };

  return (
    <>
      <Status over={over}>{status}</Status>
      <Scores players={setup.players} scores={scores} colors={COLORS} turn={null} />
      <div className={styles.table}>
        {hand(me)}
        {hand(rival)}
      </div>
      {!over && (
        <div className={styles.choices}>
          {CHOICES.map((name, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={pick?.choice === index}
              disabled={Boolean(pick)}
              onClick={() => save({ round: throws.length, pick: newPick(index as Choice) })}
            >
              <span aria-hidden="true">{HANDS[index]}</span>
              {name}
            </button>
          ))}
        </div>
      )}
    </>
  );
};

export default RockPaperScissors;
