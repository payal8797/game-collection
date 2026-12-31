import { useLayoutEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { findGame, games } from '../games/registry';
import { MODE_LABELS, type AnyGame, type Mode } from '../games/types';
import { loadRecent } from '../remembered';
import { SITE_NAME } from '../site';
import { useTitle } from '../useTitle';
import styles from './Home.module.css';

const MODE_ORDER: Mode[] = ['solo', 'bot', 'local', 'online'];
const availableModes = MODE_ORDER.filter((mode) => games.some((game) => game.modes.includes(mode)));

// Kept while the site is open, so coming back from a game doesn't lose your place.
const place: { filter: Mode | null; search: string; scroll: number } = { filter: null, search: '', scroll: 0 };

const playersText = ({ modes, seats }: AnyGame) => {
  const alone = modes.includes('solo') || modes.includes('bot');
  const most = seats ? Math.max(seats.table, seats.online) : modes.some((mode) => mode !== 'solo') ? 2 : 1;
  if (most === 1) return '1 player';
  return `${alone ? 1 : 2}${most > (alone ? 1 : 2) ? `–${most}` : ''} players`;
};

const simplify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

const Home = () => {
  const [filter, setFilter] = useState(place.filter);
  const [search, setSearch] = useState(place.search);
  const [recent] = useState(() => loadRecent().map(findGame).filter((game) => game !== undefined));
  useTitle();

  useLayoutEffect(() => {
    window.scrollTo(0, place.scroll);
  }, []);
  const leave = () => Object.assign(place, { filter, search, scroll: window.scrollY });

  const wanted = simplify(search);
  const shown = games.filter((game) => (!filter || game.modes.includes(filter)) && simplify(game.title).includes(wanted));

  return (
    <main className={styles.page}>
      <p className={styles.site}>{SITE_NAME}</p>
      <h1 className={styles.heading}>What are we playing?</h1>

      <div className={styles.find}>
        <input
          type="search"
          className={styles.search}
          aria-label="Search games"
          placeholder="Search games"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className={styles.filters} role="group" aria-label="Filter games">
          <button type="button" aria-pressed={filter === null} onClick={() => setFilter(null)}>
            All
          </button>
          {availableModes.map((mode) => (
            <button key={mode} type="button" aria-pressed={filter === mode} onClick={() => setFilter(mode)}>
              {MODE_LABELS[mode]}
            </button>
          ))}
        </div>
      </div>

      {recent.length > 0 && !filter && !wanted && (
        <nav className={styles.recent} aria-labelledby="recent-title">
          <h2 id="recent-title">Recently played</h2>
          <div>
            {recent.map(({ slug, title, color, Cover }) => (
              <Link key={slug} to={`/${slug}`} onClick={leave}>
                <span className={styles.thumb} style={{ backgroundColor: color }}>
                  <Cover />
                </span>
                {title}
              </Link>
            ))}
          </div>
        </nav>
      )}

      {shown.length > 0 ? (
        <ul className={styles.shelf}>
          {shown.map((game) => {
            const { slug, title, blurb, color, Cover, modes } = game;
            return (
              <li key={slug}>
                <Link to={`/${slug}`} className={styles.box} style={{ backgroundColor: color }} onClick={leave}>
                  <Cover />
                  <span className={styles.label}>
                    <span className={styles.title}>{title}</span>
                    <span className={styles.blurb}>{blurb}</span>
                    <span className={styles.players}>
                      {playersText(game)}
                      {modes.includes('online') && ', online'}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={styles.none}>
          <p role="status">No games match.</p>
          <button
            type="button"
            onClick={() => {
              setFilter(null);
              setSearch('');
            }}
          >
            Show all games
          </button>
        </div>
      )}
    </main>
  );
};

export default Home;
