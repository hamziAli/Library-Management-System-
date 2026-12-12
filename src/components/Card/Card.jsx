import React from 'react';
import './Card.css';

export function Card({
  children,
  interactive = false,
  compact = false,
  className = '',
  as: Tag = 'div',
  ...props
}) {
  return (
    <Tag
      className={`card ${interactive ? 'card-interactive' : ''} ${compact ? 'card-compact' : ''} ${className}`.trim()}
      {...props}
    >
      {children}
    </Tag>
  );
}
