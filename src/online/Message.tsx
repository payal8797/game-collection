import { Button } from '@mui/material';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import GameShell from '../components/GameShell';
import type { AnyGame } from '../games/types';

const Message = ({ game, title, children }: { game: AnyGame; title: string; children: ReactNode }) => (
  <GameShell game={game}>
    <h2>{title}</h2>
    <p>{children}</p>
    <Button component={Link} to={`/${game.slug}`} variant="contained" color="secondary">
      Start a new game
    </Button>
  </GameShell>
);

export default Message;
