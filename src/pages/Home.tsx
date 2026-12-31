import { useState } from 'react';
import { Link } from 'react-router-dom';
import { games } from '../games/registry';
import { MODE_LABELS, type Mode } from '../games/types';
import { SITE_NAME } from '../site';
import { useTitle } from '../useTitle';
import styles from './Home.module.css';

const MODE_ORDER: Mode[] = ['solo', 'bot', 'local', 'online'];
const availableModes = MODE_ORDER.filter((mode) => games.some((game) => game.modes.includes(mode)));

const Home = () => {
  const [filter, setFilter] = useState<Mode | null>(null);
  const shown = filter ? games.filter((game) => game.modes.includes(filter)) : games;
  useTitle();

  return (
    <main className={styles.page}>
      <p className={styles.site}>{SITE_NAME}</p>
      <h1 className={styles.heading}>What are we playing?</h1>

      <div className={styles.filters} role="group" aria-label="Filter games">
        <button type="button" aria-pressed={filter === null} onClick={() => setFilter(null)}>
          All games
        </button>
        {availableModes.map((mode) => (
          <button key={mode} type="button" aria-pressed={filter === mode} onClick={() => setFilter(mode)}>
            {MODE_LABELS[mode]}
          </button>
        ))}
      </div>

      <ul className={styles.shelf}>
        {shown.map(({ slug, title, blurb, color, Cover }) => (
          <li key={slug}>
            <Link to={`/${slug}`} className={styles.box} style={{ backgroundColor: color }}>
              <Cover />
              <span className={styles.label}>
                <span className={styles.title}>{title}</span>
                <span className={styles.blurb}>{blurb}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
};

export default Home;
