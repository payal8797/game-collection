import { createTheme } from '@mui/material';

export const DISPLAY_FONT = "'Lilita One', 'Arial Rounded MT Bold', sans-serif";
const BODY_FONT = "'Rubik Variable', 'Helvetica Neue', Arial, sans-serif";

export const theme = createTheme({
  palette: {
    primary: { main: '#17213c' },
    secondary: { main: '#ffc531', contrastText: '#17213c' },
    text: { primary: '#17213c', secondary: '#4d5670' },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: BODY_FONT,
    button: { textTransform: 'none', fontWeight: 600, fontSize: '1rem' },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          color: '#17213c',
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: '#ffc531', color: '#17213c' },
        },
      },
    },
  },
});
