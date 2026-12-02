import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Wrench, Sparkles, Star, Search, Info, X } from 'lucide-react';
import {
  TOOL_CATALOG,
  UNIFIED_CATEGORIES,
  type UnifiedToolCategory,
  searchTools,
  getUnifiedCategory,
  isAiPoweredTool,
} from '../tools/catalog.js';
import { ToolCard } from '../components/common/ToolCard.js';
import { useFavorites } from '../context/FavoritesContext.js';
import { aiToolsApi } from '../services/aiToolsApi.js';
import { ScrollReveal, StaggerGrid, StaggerItem } from '../components/motion/MotionPrimitives.js';

export const ToolsDirectoryPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { favoriteIds, favoritesCount } = useFavorites();

  const initialCategory = useMemo<UnifiedToolCategory | 'All' | 'Favorites'>(() => {
    const catParam = searchParams.get('category');
    if (catParam === 'Favorites') return 'Favorites';
    if (catParam && UNIFIED_CATEGORIES.includes(catParam as UnifiedToolCategory)) {
      return catParam as UnifiedToolCategory;
    }
    return 'All';
  }, [searchParams]);

  const initialType = useMemo<'all' | 'standard' | 'ai-powered'>(() => {
    const typeParam = searchParams.get('type');
    if (typeParam === 'ai' || typeParam === 'ai-powered') return 'ai-powered';
    if (typeParam === 'standard') return 'standard';
    return 'all';
  }, [searchParams]);

  const [toolsQuery, setToolsQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    UnifiedToolCategory | 'All' | 'Favorites'
  >(initialCategory);
  const [selectedType, setSelectedType] = useState<'all' | 'standard' | 'ai-powered'>(initialType);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setSelectedType(initialType);
  }, [initialType]);

  const [aiStatus, setAiStatus] = useState<{
    checked: boolean;
    online: boolean;
    readyTools: Record<string, boolean>;
  }>({
    checked: false,
    online: true,
    readyTools: {},
  });

  useEffect(() => {
    let active = true;
    aiToolsApi
      .getModelStatus()
      .then((res) => {
        if (!active) return;
        if (res?.success && res.data) {
          setAiStatus({
            checked: true,
            online: res.data.service?.nodeBackend === 'online',
            readyTools: res.data.readyTools || {},
          });
        } else {
          setAiStatus({ checked: true, online: false, readyTools: {} });
        }
      })
      .catch(() => {
        if (active) {
          setAiStatus({ checked: true, online: false, readyTools: {} });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredTools = useMemo(() => {
    const byQuery = searchTools(toolsQuery);
    const filtered = byQuery.filter((tool) => {
      if (selectedCategory === 'Favorites') {
        if (!favoriteIds.includes(tool.id)) return false;
      } else if (selectedCategory !== 'All') {
        if (getUnifiedCategory(tool) !== selectedCategory) return false;
      }

      const isAi = isAiPoweredTool(tool);
      return (
        selectedType === 'all' ||
        (selectedType === 'ai-powered' && isAi) ||
        (selectedType === 'standard' && !isAi)
      );
    });

    return [...filtered].sort((a, b) => {
      const aFav = favoriteIds.includes(a.id);
      const bFav = favoriteIds.includes(b.id);
      if (aFav && !bFav) return -1;
      if (!aFav && bFav) return 1;
      if (aFav && bFav) {
        return favoriteIds.indexOf(a.id) - favoriteIds.indexOf(b.id);
      }
      return 0;
    });
  }, [toolsQuery, selectedCategory, selectedType, favoriteIds]);

  const totalAiTools = useMemo(() => TOOL_CATALOG.filter((t) => isAiPoweredTool(t)).length, []);
  const totalStandardTools = TOOL_CATALOG.length - totalAiTools;

  return (
    <div className="space-y-8 pb-12">
      <section id="tools-directory" className="pt-2 sm:pt-4 space-y-6">
        <ScrollReveal variant="fadeUp" className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="eyebrow inline-flex items-center gap-1.5 text-xs font-mono font-bold">
              <Wrench className="w-3.5 h-3.5 text-[var(--cyan)]" />
              <span>All Client-Side Tools</span>
            </div>
            <h1 className="rgb-text text-2xl sm:text-4xl mt-1">
              Browse All {TOOL_CATALOG.length} Tools
            </h1>
            <p className="text-xs sm:text-sm font-normal text-[var(--rgb-muted)] mt-2">
              Instant browser utilities, AI-powered tools, and design suite - all free and open
              source.
            </p>
          </div>

          {aiStatus.checked && !aiStatus.online && (
            <div className="py-3 px-4 rounded-none bg-[var(--rgb-panel)] border border-[var(--rgb-rule)] border-t-2 border-t-[var(--magenta)] flex items-start gap-3">
              <Info className="w-4 h-4 text-[var(--magenta)] shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <p className="font-bold text-white">AI Provider Configuration Notice</p>
                <p className="font-normal text-[var(--rgb-muted)]">
                  The Node/Sharp AI vision service is currently unreachable. All {totalStandardTools}{' '}
                  Standard Tools continue to work 100% offline in your browser. To enable AI-powered
                  tools ({totalAiTools} tools), ensure the VexoraMods backend server is running.
                </p>
              </div>
            </div>
          )}
        </ScrollReveal>

        <div className="pb-4 space-y-4">
          {/* Search Input */}
          <div className="relative max-w-xl">
            <Search className="w-4 h-4 text-[var(--cyan)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2]" />
            <input
              type="text"
              value={toolsQuery}
              onChange={(e) => setToolsQuery(e.target.value)}
              aria-label="Search tools by name, description, or keyword"
              placeholder={`Search all ${TOOL_CATALOG.length} tools by name, description, or keyword...`}
              className="w-full pl-11 pr-10 py-3 text-sm bg-[var(--black)] border border-[var(--rgb-rule)] rounded-none focus:outline-none focus:border-[var(--cyan)] text-white font-normal placeholder:text-[var(--rgb-muted)]"
            />
            {toolsQuery && (
              <button
                type="button"
                onClick={() => setToolsQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--rgb-muted)] hover:text-white p-1 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4 stroke-[2]" />
              </button>
            )}
          </div>

          {/* Tool Type Filter Buttons */}
          <div className="inline-flex items-center bg-[var(--black)] p-1 rounded-none border border-[var(--rgb-rule)] self-start">
            <button
              type="button"
              onClick={() => setSelectedType('all')}
              className={`px-4 py-1.5 rounded-none text-xs font-mono font-bold uppercase tracking-wider transition-colors duration-200 cursor-pointer ${
                selectedType === 'all'
                  ? 'bg-white text-[var(--black)]'
                  : 'text-[var(--rgb-muted)] hover:text-white'
              }`}
            >
              All ({TOOL_CATALOG.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('standard')}
              className={`px-4 py-1.5 rounded-none text-xs font-mono font-bold uppercase tracking-wider transition-colors duration-200 cursor-pointer ${
                selectedType === 'standard'
                  ? 'bg-white text-[var(--black)]'
                  : 'text-[var(--rgb-muted)] hover:text-white'
              }`}
            >
              Standard ({totalStandardTools})
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('ai-powered')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-none text-xs font-mono font-bold uppercase tracking-wider transition-colors duration-200 cursor-pointer ${
                selectedType === 'ai-powered'
                  ? 'bg-white text-[var(--black)]'
                  : 'text-[var(--rgb-muted)] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 stroke-[2]" />
              <span>AI-Powered ({totalAiTools})</span>
            </button>
          </div>

          {/* Category Filter Tabs including Favorites */}
          <div id="categories" className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setSelectedCategory('Favorites')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-none text-xs font-mono font-bold uppercase tracking-wider transition-colors duration-200 border cursor-pointer ${
                selectedCategory === 'Favorites'
                  ? 'bg-white text-[var(--black)] border-white'
                  : 'bg-[var(--black)] text-[var(--rgb-muted)] border-[var(--rgb-rule)] hover:border-[var(--cyan)] hover:text-white'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  favoritesCount > 0
                    ? 'fill-current'
                    : ''
                }`}
              />
              <span>Favorites</span>
              <span className="text-[10px] font-mono opacity-80">({favoritesCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-1.5 rounded-none text-xs font-mono font-bold uppercase tracking-wider transition-colors duration-200 border cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-white text-[var(--black)] border-white'
                  : 'bg-[var(--black)] text-[var(--rgb-muted)] border-[var(--rgb-rule)] hover:border-[var(--cyan)] hover:text-white'
              }`}
            >
              <span>All</span>
              <span className="ml-1.5 text-[10px] font-mono opacity-80">
                ({TOOL_CATALOG.length})
              </span>
            </button>

            {UNIFIED_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              const count = TOOL_CATALOG.filter((t) => getUnifiedCategory(t) === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-none text-xs font-mono font-bold uppercase tracking-wider transition-colors duration-200 border cursor-pointer ${
                    active
                      ? 'bg-white text-[var(--black)] border-white'
                      : 'bg-[var(--black)] text-[var(--rgb-muted)] border-[var(--rgb-rule)] hover:border-[var(--cyan)] hover:text-white'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="ml-1.5 text-[10px] font-mono opacity-80">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tools Grid */}
        {filteredTools.length > 0 ? (
          <StaggerGrid
            key={`${selectedCategory}-${selectedType}`}
            immediate
            stagger={0.025}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredTools.map((tool) => {
              const isToolAiReady =
                aiStatus.online &&
                (aiStatus.readyTools[tool.id] !== undefined ? aiStatus.readyTools[tool.id] : true);
              return (
                <StaggerItem key={tool.id}>
                  <ToolCard tool={tool} aiAvailable={isToolAiReady} />
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        ) : (
          <div className="p-12 text-center bg-[var(--rgb-panel)] rounded-none border border-[var(--rgb-rule)] space-y-3">
            <p className="text-lg font-bold text-white">
              {toolsQuery ? `No tools matched "${toolsQuery}"` : 'No tools found'}
            </p>
            <p className="text-xs font-normal text-[var(--rgb-muted)] max-w-md mx-auto">
              {toolsQuery
                ? 'Try searching for keywords like "resize", "ocr", "background", "pdf", "json", or clear your filters.'
                : 'Try selecting a different category or clearing your filters.'}
            </p>
            {(toolsQuery || selectedCategory !== 'All' || selectedType !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setToolsQuery('');
                  setSelectedCategory('All');
                  setSelectedType('all');
                }}
                className="button mt-2 inline-flex items-center gap-2 !px-4 !py-2 text-xs cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
