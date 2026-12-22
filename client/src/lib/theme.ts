import { createTheme } from '@mui/material/styles';

import type { SessionType } from '@/api/generated/model';
import {
  COLOR_SCHEME_ATTRIBUTE,
  COLOR_SCHEME_BACKGROUNDS,
} from '@/shared/constants';

const FONT_FAMILY = 'Inter, system-ui, sans-serif';
const BORDER_RADIUS = 12;
// MUI's default is 14; every typography variant scales relative to it.
const BASE_FONT_SIZE = 16;

// Each session type's signature color, shared by both color schemes.
const SESSION_TYPE_PALETTE: Record<SessionType, string> = {
  training: '#8b5cf6',
  inference: '#0077ff',
  evaluation: '#ec4899',
};

declare module '@mui/material/styles' {
  interface Palette {
    sessionType: Record<SessionType, string>;
  }

  interface PaletteOptions {
    sessionType?: Record<SessionType, string>;
  }
}

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: COLOR_SCHEME_ATTRIBUTE },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#5b5bd6' },
        secondary: { main: '#0e9f8e' },
        background: {
          default: COLOR_SCHEME_BACKGROUNDS.light,
          paper: '#ffffff',
        },
        text: { primary: '#1c2033', secondary: '#5a607a' },
        divider: '#e3e6f0',
        sessionType: SESSION_TYPE_PALETTE,
      },
    },
    dark: {
      palette: {
        primary: { main: '#9a9aff' },
        secondary: { main: '#4fd1c0' },
        background: {
          default: COLOR_SCHEME_BACKGROUNDS.dark,
          paper: '#181b28',
        },
        text: { primary: '#e8eaf5', secondary: '#a0a6c0' },
        divider: '#2a2e42',
        sessionType: SESSION_TYPE_PALETTE,
      },
    },
  },
  typography: {
    fontFamily: FONT_FAMILY,
    fontSize: BASE_FONT_SIZE,
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: BORDER_RADIUS },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiCard: { defaultProps: { variant: 'outlined' } },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'inherit' },
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.vars.palette.background.paper,
          color: theme.vars.palette.text.primary,
          borderBottom: `1px solid ${theme.vars.palette.divider}`,
        }),
      },
    },
  },
});
