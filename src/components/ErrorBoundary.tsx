import { Button } from '@mui/material';
import { Component, type ReactNode } from 'react';
import styles from './GameShell.module.css';

/** Shows a way out instead of a blank page if something breaks. */
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className={styles.stage}>
        <h1>Something went wrong</h1>
        <p>Check your internet connection, then reload the page.</p>
        <Button variant="contained" color="secondary" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </main>
    );
  }
}

export default ErrorBoundary;
