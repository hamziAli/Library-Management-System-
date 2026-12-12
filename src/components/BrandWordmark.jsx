import React from 'react';
import { BRAND } from '../config/brand';

export function BrandWordmark({ size = 'md' }) {
  const fontSize = size === 'lg' ? 'var(--text-xl)' : 'var(--text-lg)';
  return (
    <span
      style={{
        fontFamily: 'var(--font-ui)',
        fontSize,
        fontWeight: 700,
        letterSpacing: '-0.02em',
        lineHeight: 1.1,
        display: 'inline-flex',
        alignItems: 'baseline',
      }}
    >
      <span style={{ color: 'var(--color-accent-500)' }}>{BRAND.prefix}</span>
      <span style={{ color: 'var(--color-text)' }}>{BRAND.suffix}</span>
    </span>
  );
}
