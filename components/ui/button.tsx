'use client';

import MuiButton, { type ButtonProps as MuiButtonProps } from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import type { SxProps, Theme } from '@mui/material/styles';
import * as React from 'react';

/**
 * Botão do app sobre o MUI (`Button`/`IconButton`). Mantém a API anterior
 * (`variant`, `size`, `asChild`) para não mexer nos consumidores e aceita o
 * `loading` nativo do MUI (spinner + desabilitado).
 */
export type ButtonVariant = 'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'link';
export type ButtonSize =
  'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg';

export interface ButtonProps extends Omit<React.ComponentProps<'button'>, 'color' | 'ref'> {
  variant?: ButtonVariant | null;
  size?: ButtonSize | null;
  /** Renderiza o filho (ex.: `<Link>`) com o visual de botão. */
  asChild?: boolean;
  loading?: boolean;
  sx?: SxProps<Theme>;
}

/** Alturas do Material: 36 padrão, 32 pequeno, 40 grande; botões de ícone são quadrados. */
const HEIGHTS: Record<ButtonSize, number> = {
  default: 36,
  xs: 28,
  sm: 32,
  lg: 40,
  icon: 36,
  'icon-xs': 28,
  'icon-sm': 32,
  'icon-lg': 40,
};

const tint = (channel: string, alpha: number) =>
  `rgba(var(--mui-palette-${channel}Channel) / ${alpha})`;

const VARIANTS: Record<
  ButtonVariant,
  { variant: MuiButtonProps['variant']; color: MuiButtonProps['color']; sx: SxProps<Theme> }
> = {
  default: { variant: 'contained', color: 'primary', sx: {} },
  outline: { variant: 'outlined', color: 'primary', sx: {} },
  // Botão "tonal" do Material: fundo tingido pela primária, sem sombra.
  secondary: {
    variant: 'text',
    color: 'primary',
    sx: {
      bgcolor: tint('primary-main', 0.12),
      '&:hover': { bgcolor: tint('primary-main', 0.2) },
    },
  },
  ghost: { variant: 'text', color: 'inherit', sx: {} },
  destructive: { variant: 'contained', color: 'error', sx: {} },
  link: {
    variant: 'text',
    color: 'primary',
    sx: {
      px: 0,
      height: 'auto',
      '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
    },
  },
};

function textSizeSx(size: ButtonSize, height: number): SxProps<Theme> {
  const compact = size === 'xs' || size === 'sm';
  return {
    height,
    px: size === 'xs' ? 1.25 : size === 'sm' ? 1.5 : 2,
    gap: compact ? 0.75 : 1,
    fontSize: size === 'xs' ? '0.75rem' : size === 'sm' ? '0.8125rem' : '0.875rem',
    lineHeight: 1,
    // Celular: alvo de toque de 44px e rótulo que quebra em vez de estourar a célula.
    '@media (max-width: 767px)': {
      height: 'auto',
      minHeight: Math.max(height, 44),
      whiteSpace: 'normal',
      py: 0.75,
      lineHeight: 1.2,
      textAlign: 'center',
    },
  };
}

function asChildProps(children: React.ReactNode) {
  if (!React.isValidElement(children)) return null;
  const child = children as React.ReactElement<Record<string, unknown>>;
  const { children: inner, className, ...rest } = child.props;
  return { component: child.type as React.ElementType, inner, className, rest };
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, asChild = false, className, children, sx, type, ...props },
  ref,
) {
  const v: ButtonVariant = variant ?? 'default';
  const s: ButtonSize = size ?? 'default';
  const isIcon = s.startsWith('icon');
  const height = HEIGHTS[s];
  const extra = Array.isArray(sx) ? sx : [sx];

  const child = asChild ? asChildProps(children) : null;
  const shared = {
    ref,
    className: [className, child?.className].filter(Boolean).join(' ') || undefined,
    'data-slot': 'button',
    'data-variant': v,
    'data-size': s,
    ...props,
    ...(child?.rest ?? {}),
    // HTML nativo: <button> sem `type` dentro de <form> é submit — mesmo comportamento de antes.
    ...(child ? { component: child.component } : { type: type ?? 'submit' }),
  };
  const content = child ? (child.inner as React.ReactNode) : children;

  if (isIcon) {
    return (
      <IconButton
        {...(shared as React.ComponentProps<typeof IconButton>)}
        color={v === 'destructive' ? 'error' : v === 'default' ? 'primary' : 'inherit'}
        sx={
          [
            { width: height, height, p: 0, minWidth: 0, flexShrink: 0 },
            s === 'icon-xs' && { '& svg': { width: 14, height: 14 } },
            v === 'outline' && { border: 1, borderColor: 'divider' },
            v === 'default' && {
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '&:hover': { bgcolor: 'primary.dark' },
            },
            v === 'secondary' && { bgcolor: tint('primary-main', 0.12), color: 'primary.main' },
            ...extra,
          ] as SxProps<Theme>
        }
      >
        {content}
      </IconButton>
    );
  }

  return (
    <MuiButton
      {...(shared as React.ComponentProps<typeof MuiButton>)}
      variant={VARIANTS[v].variant}
      color={VARIANTS[v].color}
      sx={
        [
          textSizeSx(s, height),
          { '& svg': { flexShrink: 0, pointerEvents: 'none' } },
          { '& svg:not([class*="size-"]):not([class*="h-"])': { width: 16, height: 16 } },
          VARIANTS[v].sx,
          ...extra,
        ] as SxProps<Theme>
      }
    >
      {content}
    </MuiButton>
  );
});

/** Compat: classes extras não são mais necessárias (o visual vem do MUI). */
export function buttonVariants(_opts?: {
  variant?: ButtonVariant | null;
  size?: ButtonSize | null;
}) {
  return '';
}
