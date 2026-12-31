import type { ReactNode } from 'react';
import styles from './Status.module.css';

/** The line above a board saying whose turn it is or who won. */
const Status = ({ children }: { children: ReactNode }) => (
  <p className={styles.status} role="status">
    {children}
  </p>
);

export default Status;
