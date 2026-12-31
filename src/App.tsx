import { StyledEngineProvider, ThemeProvider } from '@mui/material';
import { lazy, Suspense, useLayoutEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useParams } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import { findGame } from './games/registry';
import GamePage from './pages/GamePage';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import { theme } from './theme/theme';

const GameRoute = () => {
  const { slug } = useParams();
  const game = findGame(slug);
  return game ? <GamePage key={game.slug} game={game} /> : <NotFound />;
};

// Loaded only for online games, because it brings in Firebase.
const OnlinePage = lazy(() => import('./online/OnlinePage'));

const OnlineRoute = () => {
  const { slug, code = '' } = useParams();
  const game = findGame(slug);
  if (!game?.modes.includes('online')) return <NotFound />;
  return (
    <Suspense>
      <OnlinePage key={code} game={game} code={code.toUpperCase()} />
    </Suspense>
  );
};

/** Each game starts at the top. The home page goes back to where you were by itself. */
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    if (pathname !== '/') window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const App = () => (
  <StyledEngineProvider injectFirst>
    <ThemeProvider theme={theme}>
      <ErrorBoundary>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/:slug" element={<GameRoute />} />
            <Route path="/play/:slug/:code" element={<OnlineRoute />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ErrorBoundary>
    </ThemeProvider>
  </StyledEngineProvider>
);

export default App;
