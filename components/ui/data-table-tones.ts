import type { Theme } from '@mui/material/styles';

/** Cor de destaque de uma linha; os tons vêm da paleta do tema. */
export type RowTone = 'paid' | 'pending' | 'overdue' | 'dueSoon' | 'danger' | 'selected' | 'muted';

const TONE_CHANNEL: Record<Exclude<RowTone, 'muted'>, string> = {
  paid: 'paid',
  pending: 'pending',
  overdue: 'overdue',
  dueSoon: 'dueSoon',
  danger: 'error',
  selected: 'primary',
};

export function toneSx(tone: RowTone) {
  if (tone === 'muted') return { opacity: 0.65 };
  return (theme: Theme) => {
    const main = theme.vars!.palette[TONE_CHANNEL[tone] as 'primary'].main;
    const mix = (percent: number) => `color-mix(in srgb, ${main} ${percent}%, transparent)`;
    return {
      backgroundColor: mix(tone === 'danger' ? 14 : 7),
      boxShadow: `inset 3px 0 0 ${main}`,
      '&:hover': { backgroundColor: mix(tone === 'danger' ? 18 : 12) },
    };
  };
}
