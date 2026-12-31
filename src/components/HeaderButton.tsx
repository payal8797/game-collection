import { Button } from '@mui/material';
import type { ElementType, MouseEvent } from 'react';
import styles from './GameShell.module.css';

const ICONS = {
  back: 'M15 5l-7 7 7 7',
  rules: 'M9 9.2a3 3 0 1 1 4.4 2.6c-1 .6-1.4 1.1-1.4 2.2M12 17.5v.01M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z',
  setup: 'M4 8h9M19 8h1M4 16h1M11 16h9M16 5.5v5M8 13.5v5',
  restart: 'M5 12a7 7 0 1 0 2.3-5.2M7 3v4.2h4.2',
};

interface HeaderButtonProps {
  icon: keyof typeof ICONS;
  label: string;
  highlight?: boolean;
  component?: ElementType;
  to?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

/** Shows only its icon on phones, where the header is short of room. */
const HeaderButton = ({ icon, label, highlight, ...rest }: HeaderButtonProps) => (
  <Button
    className={styles.button}
    variant={highlight ? 'contained' : 'text'}
    color={highlight ? 'secondary' : 'inherit'}
    aria-label={label}
    title={label}
    {...rest}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[icon]} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span>{label}</span>
  </Button>
);

export default HeaderButton;
