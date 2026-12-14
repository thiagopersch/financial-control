'use client';

import { useFloatingField } from '@/components/ui/field-label-context';
import type { AutocompleteRenderInputParams } from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import * as React from 'react';

/** `renderInput` comum dos autocompletes: label flutuante do grupo ou campo outlined. */
export function AutocompleteInput({
  params,
  placeholder,
  invalid,
  inputProps,
  startAdornment,
  endAdornment,
}: {
  params: AutocompleteRenderInputParams;
  placeholder?: string;
  invalid?: boolean;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
  startAdornment?: React.ReactNode;
  /** Conteúdo extra antes dos botões do autocomplete (ex.: spinner). */
  endAdornment?: React.ReactNode;
}) {
  const floating = useFloatingField();
  const { slotProps } = params;
  return (
    <TextField
      {...params}
      variant={floating?.variant ?? 'outlined'}
      label={floating?.label}
      placeholder={placeholder}
      error={invalid}
      {...(floating ? { 'data-floating-label': '' } : {})}
      sx={floating ? undefined : { '& .MuiAutocomplete-inputRoot': { py: '4px' } }}
      slotProps={{
        ...slotProps,
        inputLabel: {
          ...slotProps.inputLabel,
          required: floating?.required,
          ...(floating?.hasHtmlFor ? { htmlFor: undefined } : {}),
          ...(placeholder ? { shrink: true } : {}),
        },
        input: {
          ...slotProps.input,
          ...(startAdornment ? { startAdornment } : {}),
          endAdornment: endAdornment ? (
            <>
              {endAdornment}
              {slotProps.input.endAdornment}
            </>
          ) : (
            slotProps.input.endAdornment
          ),
        },
        htmlInput: { ...slotProps.htmlInput, ...inputProps },
      }}
    />
  );
}
