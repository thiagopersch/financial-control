'use client';

import Box from '@mui/material/Box';
import * as React from 'react';

/**
 * Labels flutuantes. O agrupador (`FormItem`, `Field`, `FilterField`) descobre o
 * label entre os filhos e o publica por contexto; o primeiro controle de texto
 * desenha esse label dentro do campo e se marca com `data-floating-label`, e o
 * CSS esconde o label original. Nada é escrito durante o render (o projeto usa
 * React Compiler), e um agrupador sem controle compatível mantém o label visível.
 */
export type InputVariant = 'filled' | 'outlined';

export interface FieldLabelInfo {
  label: React.ReactNode;
  required?: boolean;
  /** O label escondido já nomeia o campo via `htmlFor`: o flutuante não deve repetir. */
  hasHtmlFor?: boolean;
}

const FieldLabelContext = React.createContext<FieldLabelInfo | null>(null);
/** `filled` nos formulários; `outlined` em filtros. Campos sem label são sempre outlined. */
const InputVariantContext = React.createContext<InputVariant>('filled');

/** `value={null}` impede que controles internos (compostos, popovers) herdem o label. */
export const FieldLabelProvider = FieldLabelContext.Provider;
export const InputVariantProvider = InputVariantContext.Provider;

export function useFloatingField() {
  const info = React.useContext(FieldLabelContext);
  const variant = React.useContext(InputVariantContext);
  return info ? { ...info, variant } : null;
}

export const fieldSx = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1,
  '&:has([data-floating-label]) [data-field-label]': { display: 'none' },
} as const;

/** Marca um componente de label para o agrupador reconhecê-lo. */
export function markAsFieldLabel<T extends object>(component: T, kind: 'label' | 'form') {
  return Object.assign(component, { fieldLabelKind: kind });
}

export function findFieldLabel(children: React.ReactNode): FieldLabelInfo | null {
  let found: FieldLabelInfo | null = null;
  React.Children.forEach(children, (child) => {
    if (found || !React.isValidElement(child)) return;
    const props = child.props as {
      children?: React.ReactNode;
      className?: string;
      htmlFor?: string;
      required?: boolean;
    };
    const kind = (child.type as { fieldLabelKind?: 'label' | 'form' }).fieldLabelKind;
    if (kind) {
      if (props.className?.includes('sr-only')) return;
      found = {
        label: props.children,
        required: props.required,
        hasHtmlFor: kind === 'form' || !!props.htmlFor,
      };
    } else if (child.type === React.Fragment || typeof child.type === 'string') {
      found = findFieldLabel(props.children);
    }
  });
  return found;
}

/** Par `<Label>` + controle fora do react-hook-form, com o mesmo label flutuante. */
export function Field({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <FieldLabelContext.Provider value={findFieldLabel(children)}>
      <Box className={className} sx={fieldSx}>
        {children}
      </Box>
    </FieldLabelContext.Provider>
  );
}
