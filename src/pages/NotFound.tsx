import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { useTitle } from '../useTitle';
import styles from '../components/GameShell.module.css';

const NotFound = () => {
  useTitle('Game not found');
  return (
    <main className={styles.stage}>
      <h1>We don’t have that game</h1>
      <p>The link may be mistyped.</p>
      <Button component={Link} to="/" variant="contained" color="secondary">
        See all games
      </Button>
    </main>
  );
};

export default NotFound;
