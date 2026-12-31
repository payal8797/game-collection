import { StyledEngineProvider, ThemeProvider } from '@mui/material';
import { BrowserRouter, Route, Routes, useParams } from 'react-router-dom';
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

const App = () => (
  <StyledEngineProvider injectFirst>
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/:slug" element={<GameRoute />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </StyledEngineProvider>
);

export default App;
