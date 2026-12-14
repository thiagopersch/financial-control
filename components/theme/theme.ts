'use client';

import { ptBR as corePtBR } from '@mui/material/locale';
import { createTheme, type PaletteColorOptions } from '@mui/material/styles';
import { ptBR as pickersPtBR } from '@mui/x-date-pickers/locales';
import type {} from '@mui/x-date-pickers/themeAugmentation';

/**
 * Tema MUI com a identidade visual do app (antes: tokens shadcn em
 * `globals.css`): primária esmeralda, neutros, cantos de ~7px, Inter no corpo
 * e Outfit nos títulos. `cssVariables` + `colorSchemeSelector: 'class'` faz o
 * dark mode trocar só a classe `.dark` no <html> — sem re-render nem flash —
 * e mantém os utilitários `dark:` do Tailwind (layout) funcionando.
 */

declare module '@mui/material/styles' {
  interface Palette {
    income: Palette['primary'];
    expense: Palette['primary'];
    neutral: Palette['primary'];
    pending: Palette['primary'];
    overdue: Palette['primary'];
    paid: Palette['primary'];
    dueSoon: Palette['primary'];
  }
  interface PaletteOptions {
    income?: PaletteColorOptions;
    expense?: PaletteColorOptions;
    neutral?: PaletteColorOptions;
    pending?: PaletteColorOptions;
    overdue?: PaletteColorOptions;
    paid?: PaletteColorOptions;
    dueSoon?: PaletteColorOptions;
  }
}

declare module '@mui/material/Chip' {
  interface ChipPropsVariantOverrides {
    soft: true;
  }
  interface ChipPropsColorOverrides {
    income: true;
    expense: true;
    neutral: true;
    pending: true;
    overdue: true;
    paid: true;
    dueSoon: true;
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsColorOverrides {
    neutral: true;
  }
}

const EMERALD = { 500: '#00bc7d', 600: '#009966', 700: '#007a55', 800: '#006045' };
const RED = { 400: '#ff6467', 600: '#e7000b' };
const AMBER = { 400: '#fbbf24', 700: '#b45309' };
const ORANGE = { 400: '#fb923c', 700: '#c2410c' };

/** Preenchimento tonal a partir do canal da primária (M3 "container"). */
const tonal = (alpha: number) => `rgba(var(--mui-palette-primary-mainChannel) / ${alpha})`;

/** Borda fina das superfícies "outlined" (Paper, Card, menus, diálogos). */
const hairline = `1px solid ${tonal(0.12)}`;

const chipColors = ['primary', 'secondary', 'error', 'warning', 'success', 'info'] as const;

export const theme = createTheme(
  {
    cssVariables: { colorSchemeSelector: 'class', cssVarPrefix: 'mui' },
    colorSchemes: {
      light: {
        palette: {
          primary: {
            main: EMERALD[700],
            light: EMERALD[600],
            dark: EMERALD[800],
            contrastText: '#ecfdf5',
          },
          secondary: { main: '#52525c', contrastText: '#fafafa' },
          error: { main: RED[600] },
          success: { main: EMERALD[600] },
          warning: { main: '#d97706' },
          info: { main: '#2563eb' },
          income: { main: EMERALD[700], contrastText: '#ecfdf5' },
          expense: { main: RED[600], contrastText: '#fff' },
          neutral: { main: '#404040', contrastText: '#fafafa' },
          pending: { main: AMBER[700], contrastText: '#fffbeb' },
          overdue: { main: RED[600], contrastText: '#fff' },
          paid: { main: EMERALD[700], contrastText: '#ecfdf5' },
          dueSoon: { main: ORANGE[700], contrastText: '#fff7ed' },
          background: { default: '#f7f7f8', paper: '#ffffff' },
          text: { primary: '#0a0a0a', secondary: '#737373' },
          divider: '#e5e5e5',
          action: { hover: 'rgba(0,0,0,0.04)', selected: 'rgba(0,122,85,0.08)' },
        },
      },
      dark: {
        palette: {
          primary: {
            main: EMERALD[600],
            light: EMERALD[500],
            dark: EMERALD[800],
            contrastText: '#ecfdf5',
          },
          secondary: { main: '#a1a1aa', contrastText: '#18181b' },
          error: { main: RED[400] },
          success: { main: EMERALD[500] },
          warning: { main: '#f59e0b' },
          info: { main: '#60a5fa' },
          income: { main: EMERALD[500], contrastText: '#022c22' },
          expense: { main: RED[400], contrastText: '#1a0000' },
          neutral: { main: '#d4d4d4', contrastText: '#0a0a0a' },
          pending: { main: AMBER[400], contrastText: '#451a03' },
          overdue: { main: RED[400], contrastText: '#1a0000' },
          paid: { main: EMERALD[500], contrastText: '#022c22' },
          dueSoon: { main: ORANGE[400], contrastText: '#431407' },
          background: { default: '#0a0a0a', paper: '#171717' },
          text: { primary: '#fafafa', secondary: '#a1a1a1' },
          divider: 'rgba(255,255,255,0.1)',
          action: { hover: 'rgba(255,255,255,0.06)', selected: 'rgba(0,188,125,0.14)' },
        },
      },
    },
    // Mesmos cortes do Tailwind (sm 640 / md 768 / lg 1024 / xl 1280): "celular" é < md nos dois.
    breakpoints: { values: { xs: 0, sm: 640, md: 768, lg: 1024, xl: 1280 } },
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: 'var(--font-sans), ui-sans-serif, system-ui, sans-serif',
      fontSize: 14,
      h1: {
        fontFamily: 'var(--font-heading)',
        fontWeight: 700,
        fontSize: '1.875rem',
        letterSpacing: '-0.02em',
      },
      h2: {
        fontFamily: 'var(--font-heading)',
        fontWeight: 700,
        fontSize: '1.5rem',
        letterSpacing: '-0.015em',
      },
      h3: { fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: '1.25rem' },
      h4: { fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: '1.125rem' },
      h5: { fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: '1rem' },
      h6: { fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: '0.9375rem' },
      button: { textTransform: 'none', fontWeight: 500, letterSpacing: '0.02em' },
      body1: { fontSize: '0.875rem' },
      body2: { fontSize: '0.8125rem' },
      overline: {
        fontSize: '0.6875rem',
        fontWeight: 600,
        lineHeight: 2,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
      },
    },
    components: {
      MuiButtonBase: { defaultProps: { disableRipple: false } },
      MuiButton: {
        defaultProps: { size: 'medium' },
        styleOverrides: {
          root: {
            minWidth: 0,
            whiteSpace: 'nowrap',
            borderRadius: 8,
            // Foco por teclado: camada de estado do Material sobre a cor do próprio botão.
            '&.Mui-focusVisible': {
              backgroundImage:
                'linear-gradient(color-mix(in srgb, currentColor 16%, transparent) 0 0)',
            },
          },
          sizeSmall: { height: 32, padding: '0 12px' },
          sizeMedium: { height: 36, padding: '0 16px' },
          sizeLarge: { height: 40, padding: '0 22px' },
        },
        variants: [
          { props: { variant: 'outlined', color: 'primary' }, style: { borderColor: tonal(0.4) } },
        ],
      },
      MuiIconButton: { defaultProps: { size: 'small' } },
      MuiTextField: { defaultProps: { size: 'small', variant: 'outlined', fullWidth: true } },
      MuiFormControl: { defaultProps: { size: 'small' } },
      MuiSelect: { defaultProps: { size: 'small' } },
      MuiAutocomplete: { defaultProps: { size: 'small' } },
      MuiInputLabel: { styleOverrides: { root: { fontSize: '0.875rem' } } },
      MuiOutlinedInput: {
        defaultProps: { size: 'small' },
        styleOverrides: {
          root: ({ theme }) => ({
            fontSize: '0.875rem',
            backgroundColor: theme.vars.palette.background.paper,
            ...theme.applyStyles('dark', { backgroundColor: 'rgba(255 255 255 / 0.02)' }),
            '&:hover:not(.Mui-disabled):not(.Mui-error):not(.Mui-focused) .MuiOutlinedInput-notchedOutline':
              { borderColor: theme.vars.palette.text.primary },
          }),
        },
      },
      // Campos com label dentro (formulários): superfície tonal + sublinhado na cor da marca.
      MuiFilledInput: {
        defaultProps: { size: 'small' },
        styleOverrides: {
          root: ({ theme }) => {
            const ink = (a: number) => `rgba(${theme.vars.palette.text.primaryChannel} / ${a})`;
            return {
              fontSize: '0.875rem',
              borderRadius: '6px 6px 0 0',
              backgroundColor: ink(0.05),
              '&:hover:not(.Mui-disabled)': { backgroundColor: ink(0.08) },
              '&.Mui-focused': { backgroundColor: tonal(0.08) },
              '&.Mui-disabled': { backgroundColor: ink(0.03) },
              '&::before': { borderBottomColor: theme.vars.palette.divider },
              '&:hover:not(.Mui-disabled, .Mui-error)::before': {
                borderBottomColor: theme.vars.palette.text.secondary,
              },
              ...theme.applyStyles('dark', {
                backgroundColor: 'rgba(255 255 255 / 0.06)',
                '&:hover:not(.Mui-disabled)': { backgroundColor: 'rgba(255 255 255 / 0.09)' },
                '&.Mui-focused': { backgroundColor: tonal(0.1) },
              }),
            };
          },
        },
      },
      // Superfícies chapadas com borda fina; flutuantes (menu, popover, diálogo) mantêm a sombra.
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            '&:not(.MuiAlert-root):not(.MuiAppBar-root):not(.MuiSnackbarContent-root):not(.MuiDrawer-paper)':
              { border: hairline },
          },
          rounded: { borderRadius: 12 },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { display: 'flex', flexDirection: 'column', borderRadius: 12 } },
      },
      MuiTooltip: { defaultProps: { arrow: true, enterDelay: 150 } },
      MuiChip: {
        defaultProps: { size: 'small' },
        styleOverrides: {
          root: { fontWeight: 500, borderRadius: 8, fontVariantNumeric: 'tabular-nums' },
        },
        variants: [
          {
            props: { variant: 'soft' },
            style: ({ theme }) => ({
              border: '1px solid transparent',
              backgroundColor: theme.vars.palette.action.selected,
            }),
          },
          ...chipColors.map((color) => ({
            props: { variant: 'soft' as const, color },
            style: {
              backgroundColor: `rgba(var(--mui-palette-${color}-mainChannel) / 0.14)`,
              borderColor: `rgba(var(--mui-palette-${color}-mainChannel) / 0.24)`,
              color: `var(--mui-palette-${color}-dark)`,
              '.dark &': { color: `var(--mui-palette-${color}-light)` },
              '& .MuiChip-icon, & .MuiChip-deleteIcon': { color: 'inherit' },
            },
          })),
        ],
      },
      MuiTabs: {
        styleOverrides: {
          indicator: { height: 3, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
        },
      },
      MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 500 } } },
      MuiSwitch: {
        defaultProps: { disableRipple: true },
        styleOverrides: {
          root: {
            width: 44,
            height: 24,
            padding: 0,
            overflow: 'visible',
            marginInline: 4,
            '&.MuiSwitch-edgeStart': { marginLeft: 0 },
            '&.MuiSwitch-edgeEnd': { marginRight: 0 },
            '&.MuiSwitch-sizeSmall': {
              width: 34,
              height: 18,
              '& .MuiSwitch-thumb': { width: 14, height: 14 },
              '& .MuiSwitch-switchBase': { padding: 2 },
              '& .MuiSwitch-switchBase.Mui-checked': { transform: 'translateX(16px)' },
            },
          },
          switchBase: ({ theme }) => ({
            top: 0,
            left: 0,
            padding: 2,
            '&:hover': { backgroundColor: 'transparent' },
            '&.Mui-checked': {
              transform: 'translateX(20px)',
              color: theme.vars.palette.common.white,
              '&:hover': { backgroundColor: 'transparent' },
              '& + .MuiSwitch-track': {
                opacity: 1,
                backgroundColor: theme.vars.palette.primary.main,
              },
            },
            '&.Mui-disabled': { color: theme.vars.palette.common.white },
            '&.Mui-disabled + .MuiSwitch-track': { opacity: 0.5 },
            '&.Mui-focusVisible + .MuiSwitch-track': {
              outline: `2px solid ${theme.vars.palette.primary.main}`,
              outlineOffset: 2,
            },
          }),
          thumb: ({ theme }) => ({
            width: 20,
            height: 20,
            backgroundColor: theme.vars.palette.common.white,
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.25)',
          }),
          track: ({ theme }) => ({
            borderRadius: 999,
            opacity: 1,
            backgroundColor: theme.vars.palette.grey[400],
            ...theme.applyStyles('dark', { backgroundColor: 'rgba(255, 255, 255, 0.28)' }),
          }),
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { fontSize: '0.875rem', paddingTop: 10, paddingBottom: 10 },
          head: ({ theme }) => ({
            ...theme.typography.overline,
            lineHeight: 1.5,
            color: theme.vars.palette.text.secondary,
          }),
        },
      },
      MuiDialog: {
        defaultProps: { scroll: 'paper', fullWidth: true },
        styleOverrides: {
          paper: ({ theme }) => ({
            borderRadius: 16,
            ...theme.applyStyles('dark', {
              backgroundImage:
                'linear-gradient(rgba(255 255 255 / 0.045), rgba(255 255 255 / 0.045))',
            }),
          }),
        },
      },
      MuiMenu: {
        defaultProps: { elevation: 3 },
        styleOverrides: { paper: { borderRadius: 8 } },
      },
      MuiMenuItem: { styleOverrides: { root: { fontSize: '0.875rem' } } },
      MuiPopover: {
        styleOverrides: { paper: { borderRadius: 8 } },
      },
      MuiSkeleton: { defaultProps: { animation: 'wave' } },
      MuiLinearProgress: { styleOverrides: { root: { borderRadius: 999 } } },
    },
  },
  corePtBR,
  pickersPtBR,
);
