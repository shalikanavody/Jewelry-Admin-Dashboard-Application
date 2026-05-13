import { motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  style?: CSSProperties;
}

const variants = {
  primary: {
    background: 'var(--color-gold)',
    color: 'var(--color-bg-primary)',
    border: '1px solid var(--color-gold)',
  },
  secondary: {
    background: 'var(--color-bg-secondary)',
    color: 'var(--color-text-body)',
    border: '1px solid var(--color-border)',
  },
  danger: {
    background: 'rgba(229,62,62,0.1)',
    color: '#E53E3E',
    border: '1px solid rgba(229,62,62,0.3)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--color-text-muted)',
    border: '1px solid transparent',
  },
};

const sizes = {
  sm: { padding: '5px 10px', fontSize: '12px' },
  md: { padding: '8px 16px', fontSize: '13px' },
  lg: { padding: '11px 22px', fontSize: '14px' },
};

export function Button({
  children, onClick, type = 'button',
  variant = 'primary', size = 'md',
  disabled, loading, style
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled ?? loading}
      whileTap={{ scale: 0.97 }}
      style={{
        ...variants[variant],
        ...sizes[size],
        borderRadius: 'var(--radius-btn)',
        cursor: disabled ?? loading ? 'not-allowed' : 'pointer',
        fontWeight: 500,
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        opacity: disabled ?? loading ? 0.6 : 1,
        transition: 'all 0.15s ease',
        ...style,
      }}
    >
      {loading ? (
        <span style={{
          width: 12, height: 12, borderRadius: '50%',
          border: '2px solid currentColor',
          borderTopColor: 'transparent',
          animation: 'spin 0.7s linear infinite',
          display: 'inline-block',
        }} />
      ) : null}
      {children}
    </motion.button>
  );
}
