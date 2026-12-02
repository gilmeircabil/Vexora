import React from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { type ToolDefinition, CATEGORIES } from '../../tools/catalog.js';
import { Icon } from './Icon.js';

interface ToolHeaderProps {
  tool: ToolDefinition;
}

export const ToolHeader: React.FC<ToolHeaderProps> = ({ tool }) => {
  const categoryInfo = CATEGORIES.find((c) => c.id === tool.category);

  return (
    <div className="mb-8 pb-6 border-b border-[var(--rgb-rule)]">
      {/* Breadcrumb navigation */}
      <nav
        aria-label="Breadcrumb"
        className="eyebrow flex items-center gap-1.5 text-xs font-mono font-medium mb-4 flex-wrap"
      >
        <Link to="/" className="text-[var(--rgb-muted)] hover:text-white transition-colors duration-200">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 stroke-[1.75] text-[var(--rgb-muted)]" />
        <Link to="/tools" className="text-[var(--rgb-muted)] hover:text-white transition-colors duration-200">
          Tools
        </Link>
        {categoryInfo && (
          <>
            <ChevronRight className="w-3.5 h-3.5 stroke-[1.75] text-[var(--rgb-muted)]" />
            <Link
              to={`/category/${categoryInfo.slug}`}
              className="text-[var(--rgb-muted)] hover:text-white transition-colors duration-200"
            >
              {categoryInfo.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5 stroke-[1.75] text-[var(--rgb-muted)]" />
        <span className="bg-[var(--black)] border border-[var(--rgb-rule)] text-[var(--cyan)] px-2 py-0.5 rounded-none font-mono font-medium">
          {tool.name}
        </span>
      </nav>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-none border border-white/40 bg-[var(--black)] text-[var(--cyan)] flex items-center justify-center shrink-0">
            <Icon name={tool.iconName} className="w-7 h-7 stroke-[1.75]" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="rgb-text text-2xl sm:text-4xl tracking-tight">
                {tool.name}
              </h1>
              {categoryInfo && (
                <span className="text-[11px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-none border border-[var(--rgb-rule)] bg-[var(--black)] text-[var(--cyan)]">
                  {categoryInfo.name}
                </span>
              )}
              {tool.isExternal && (
                <span className="text-[11px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-none border border-[var(--rgb-rule)] bg-[var(--black)] text-[var(--rgb-muted)]">
                  External Tool
                </span>
              )}
              {tool.toolType === 'ai-powered' && (
                <span className="text-[11px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-none border border-[var(--magenta)] bg-[var(--black)] text-[var(--magenta)]">
                  AI-Powered
                </span>
              )}
            </div>
            <p className="text-sm sm:text-base font-normal text-[var(--rgb-muted)] mt-2 max-w-2xl leading-relaxed">
              {tool.tagline}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
