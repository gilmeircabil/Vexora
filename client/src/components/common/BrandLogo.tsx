import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  monochrome?: boolean;
  showBeta?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  showTagline = false,
  monochrome = false,
}) => {
  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-4xl',
  };

  return (
    <div className={`inline-flex flex-col select-none ${className}`}>
      <span
        data-testid="brand-wordmark"
        className={`${textSizes[size]} ${monochrome ? 'text-white font-black' : 'rgb-text logo-glitch-hover'} tracking-tight leading-none uppercase`}
      >
        Vexora<span className="font-semibold opacity-90">Mods</span>
      </span>

      {showTagline && (
        <span className="text-[10px] font-mono text-[var(--rgb-muted)] tracking-widest uppercase mt-1.5">
          Everything You Need. One Platform. Free.
        </span>
      )}
    </div>
  );
};
