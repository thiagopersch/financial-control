'use client';

import { FieldInput, type InputProps } from '@/components/ui/input';
import * as React from 'react';

export type TextareaProps = Omit<React.ComponentProps<'textarea'>, 'ref' | 'color'>;

/** Área de texto multilinha, com o mesmo visual e label flutuante do `Input`. */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { rows, ...props },
  ref,
) {
  return (
    <FieldInput
      ref={ref as unknown as React.Ref<HTMLInputElement>}
      {...(props as unknown as InputProps)}
      multiline
      minRows={rows ?? 3}
    />
  );
});
