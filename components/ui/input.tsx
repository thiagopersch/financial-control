'use client';

import { useFloatingField } from '@/components/ui/field-label-context';
import FilledInput from '@mui/material/FilledInput';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import * as React from 'react';

/**
 * Campo de texto (MUI `FilledInput`/`OutlinedInput`). Mantém a API de `<input>`
 * — `{...field}` do react-hook-form, `type`, `placeholder`… — e aceita
 * `aria-invalid` para o estado de erro. Dentro de um `FormItem`/`Field`, o label
 * do grupo vira o label flutuante do campo.
 */
export type InputProps = Omit<React.ComponentProps<'input'>, 'ref' | 'size' | 'color'>;

/** Tipos cujo navegador sempre mostra algo dentro: o label fica recolhido. */
const ALWAYS_SHRINK = new Set(['date', 'time', 'datetime-local', 'month', 'week']);
/** Tipos sem área de texto: mantêm o label acima. */
const NEVER_FLOAT = new Set(['color', 'file', 'range', 'hidden']);

/** Props que o MUI controla; o resto vai direto para o <input>. */
function splitInputProps(props: Record<string, unknown>) {
  const {
    value,
    defaultValue,
    onChange,
    onBlur,
    onFocus,
    onKeyDown,
    onKeyUp,
    name,
    id,
    placeholder,
    autoComplete,
    autoFocus,
    required,
    ...native
  } = props;
  return {
    base: {
      value,
      defaultValue,
      onChange,
      onBlur,
      onFocus,
      onKeyDown,
      onKeyUp,
      name,
      id: id as string | undefined,
      placeholder: placeholder as string | undefined,
      autoComplete,
      autoFocus,
      required,
    },
    native,
  };
}

export const FieldInput = React.forwardRef<
  HTMLInputElement,
  InputProps & { multiline?: boolean; minRows?: number; endAdornment?: React.ReactNode }
>(function FieldInput(
  {
    className,
    type,
    style,
    'aria-invalid': ariaInvalid,
    disabled,
    readOnly,
    multiline,
    minRows,
    endAdornment,
    ...props
  },
  ref,
) {
  const context = useFloatingField();
  const floating = NEVER_FLOAT.has(type ?? '') ? null : context;
  const autoId = React.useId();
  const { base, native } = splitInputProps(props);
  const id = base.id ?? autoId;
  const invalid = ariaInvalid === true || ariaInvalid === 'true';
  const variant = floating?.variant ?? 'outlined';
  const Control = variant === 'filled' ? FilledInput : OutlinedInput;
  const shrink = base.placeholder || ALWAYS_SHRINK.has(type ?? '') ? true : undefined;

  const control = (
    <Control
      {...(base as object)}
      id={id}
      type={type}
      multiline={multiline}
      minRows={minRows}
      inputRef={ref}
      readOnly={readOnly}
      endAdornment={endAdornment}
      {...(floating && variant === 'outlined'
        ? {
            label: floating.required ? <>{floating.label} *</> : floating.label,
            notched: shrink,
          }
        : {})}
      {...(floating
        ? {}
        : {
            className,
            style,
            disabled,
            error: invalid,
            fullWidth: true,
            // Recuo no contêiner (não no <input>) para `className="pl-9"` continuar valendo.
            sx: multiline ? undefined : { px: 1.25, '& .MuiInputBase-input': { px: 0, py: '8px' } },
          })}
      inputProps={{ 'data-slot': 'input', 'aria-invalid': ariaInvalid, ...native }}
    />
  );

  if (!floating) return control;

  return (
    <FormControl
      variant={variant}
      fullWidth
      error={invalid}
      disabled={disabled}
      className={className}
      style={style}
      data-floating-label=""
    >
      <InputLabel
        htmlFor={floating.hasHtmlFor ? undefined : id}
        shrink={shrink}
        required={floating.required}
      >
        {floating.label}
      </InputLabel>
      {control}
    </FormControl>
  );
});

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  return <FieldInput ref={ref} {...props} />;
});
