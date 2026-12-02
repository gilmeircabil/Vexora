import React from 'react';
import { cn } from '../../lib/cn.js';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({ className, hoverable = false, children, ...props }) => {
  return (
    <div
      className={cn(
        'card rounded-none bg-[var(--rgb-panel)] text-white p-6',
        hoverable && 'cursor-pointer',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};
