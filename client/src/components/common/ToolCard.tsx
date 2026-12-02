import React from 'react';
import { Link } from 'react-router';
import { Sparkles, Star } from 'lucide-react';
import {
  type ToolDefinition,
  getToolRoute,
  getUnifiedCategory,
  isAiPoweredTool,
} from '../../tools/catalog.js';
import { Icon } from './Icon.js';
import { useFavorites } from '../../context/FavoritesContext.js';

interface ToolCardProps {
  tool: ToolDefinition;
  aiAvailable?: boolean;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const isFav = isFavorite(tool.id);
  const unifiedCategory = getUnifiedCategory(tool);
  const isAi = isAiPoweredTool(tool);
  const route = getToolRoute(tool);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(tool.id);
  };

  const isFlagship = tool.slug === 'smart-image-studio';
  const categoryLabel = isFlagship ? 'Flagship Studio' : unifiedCategory || 'Utility';

  return (
    <Link
      to={route}
      className="card group flex flex-col justify-between rounded-none p-6 text-left relative"
    >
      <div>
        {/* Top Header: Category eyebrow & AI badge */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-none border text-[10px] font-mono font-bold uppercase tracking-widest ${
              isFlagship
                ? 'bg-white text-[var(--black)] border-white'
                : 'bg-[var(--black)] text-[var(--cyan)] border-[var(--rgb-rule)]'
            }`}
          >
            {categoryLabel}
          </span>

          <div className="flex items-center gap-1.5">
            {tool.isExternal && (
              <span className="inline-flex items-center gap-1 bg-[var(--black)] text-[var(--rgb-muted)] px-2 py-0.5 rounded-none text-[10px] font-mono uppercase tracking-widest border border-[var(--rgb-rule)]">
                External Tool
              </span>
            )}
            {isAi && (
              <span className="inline-flex items-center gap-1 bg-[var(--black)] border border-[var(--magenta)]/50 text-[var(--magenta)] px-2 py-0.5 rounded-none text-[10px] font-mono uppercase tracking-widest">
                <Sparkles className="w-3 h-3 stroke-[2]" />
                <span>AI</span>
              </span>
            )}
            <button
              type="button"
              onClick={handleFavoriteClick}
              aria-label={
                isFav ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`
              }
              title={isFav ? 'Remove from favorites' : 'Add to favorites'}
              className={`p-1.5 rounded-none border transition-colors duration-200 flex items-center justify-center cursor-pointer ${
                isFav
                  ? 'bg-[var(--cyan)] text-[var(--black)] border-[var(--cyan)]'
                  : 'bg-[var(--black)] border-[var(--rgb-rule)] text-[var(--rgb-muted)] hover:text-white hover:border-[var(--cyan)]'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 stroke-[2] transition-colors duration-200 ${
                  isFav ? 'fill-current' : 'fill-transparent'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Tool Icon + Title & Tagline */}
        <div className="flex items-start gap-3.5 mb-2">
          <div className="w-11 h-11 rounded-none border border-[var(--rgb-rule)] bg-[var(--black)] text-white flex items-center justify-center shrink-0 transition-colors duration-200 group-hover:border-[var(--cyan)] group-hover:text-[var(--cyan)]">
            <Icon name={tool.iconName} className="w-5 h-5 stroke-[1.75]" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-base text-white truncate">
              {tool.name}
            </h3>
            <p className="text-xs font-normal text-[var(--rgb-muted)] line-clamp-2 mt-1 leading-relaxed">
              {tool.tagline}
            </p>
          </div>
        </div>
      </div>

      {/* Footer: Open Tool Action */}
      <div className="mt-5 pt-3 border-t border-[var(--rgb-rule)] flex items-center justify-between">
        <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[var(--rgb-muted)] group-hover:text-[var(--cyan)] transition-colors duration-200">
          {tool.isExternal ? 'View External Tool' : 'Open Tool'}
        </span>
        <span className="w-8 h-8 rounded-none border border-white/40 bg-transparent group-hover:border-[var(--cyan)] group-hover:text-[var(--cyan)] text-white flex items-center justify-center font-bold text-xs transition-colors duration-200">
          ↗
        </span>
      </div>
    </Link>
  );
};
