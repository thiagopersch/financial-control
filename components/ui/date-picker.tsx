'use client';

import { useFloatingField } from '@/components/ui/field-label-context';
import { DatePicker as MuiDatePicker } from '@mui/x-date-pickers/DatePicker';
import * as React from 'react';

/**
 * Campo de data (MUI X `DatePicker`, locale pt-BR via LocalizationProvider no
 * layout). Digitável (dd/mm/aaaa) ou pelo calendário; botão de limpar opcional.
 */
interface DatePickerProps {
  date?: Date;
  setDate: (date?: Date) => void;
  className?: string;
  /** Exibe o botão de limpar quando há data selecionada (padrão: true). */
  clearable?: boolean;
  label?: string;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  id?: string;
  'aria-invalid'?: boolean | 'true' | 'false';
}

export function DatePicker({
  date,
  setDate,
  className,
  clearable = true,
  label,
  disabled,
  minDate,
  maxDate,
  id,
  'aria-invalid': ariaInvalid,
}: DatePickerProps) {
  const context = useFloatingField();
  // Label explícito (ex.: "De"/"Até") tem prioridade sobre o do grupo.
  const floating = label ? null : context;
  const invalid = ariaInvalid === true || ariaInvalid === 'true';

  return (
    <MuiDatePicker
      className={className}
      label={label ?? floating?.label}
      value={date ?? null}
      onChange={(value) => {
        if (value === null) setDate(undefined);
        else if (value instanceof Date && !Number.isNaN(value.getTime())) setDate(value);
      }}
      disabled={disabled}
      minDate={minDate}
      maxDate={maxDate}
      format="dd/MM/yyyy"
      slotProps={{
        textField: {
          id,
          size: 'small',
          fullWidth: true,
          variant: floating?.variant ?? 'outlined',
          ...(invalid ? { error: true } : {}),
          ...(floating ? { 'data-floating-label': '' } : {}),
        } as never,
        field: { clearable },
        popper: { sx: { '& .MuiPaper-root': { boxShadow: 3 } } },
      }}
    />
  );
}
