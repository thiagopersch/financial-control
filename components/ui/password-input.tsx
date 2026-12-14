'use client';

import { FieldInput, type InputProps } from '@/components/ui/input';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import { Eye, EyeOff } from 'lucide-react';
import * as React from 'react';

/** Campo de senha com botão de mostrar/ocultar. */
export const PasswordInput = React.forwardRef<HTMLInputElement, InputProps>(
  function PasswordInput(props, ref) {
    const [visible, setVisible] = React.useState(false);
    return (
      <FieldInput
        ref={ref}
        {...props}
        type={visible ? 'text' : 'password'}
        endAdornment={
          <InputAdornment position="end">
            <IconButton
              type="button"
              size="small"
              aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
              onClick={() => setVisible((prev) => !prev)}
              edge="end"
            >
              {visible ? <EyeOff size={16} /> : <Eye size={16} />}
            </IconButton>
          </InputAdornment>
        }
      />
    );
  },
);
