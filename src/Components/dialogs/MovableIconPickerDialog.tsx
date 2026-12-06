import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ICON_CATEGORIES,
  IconDefinition,
  IconCategoryKey,
  searchIcons,
} from '../../data/iconLibrary';
import { Search, X, Move, Sparkles, CornerDownLeft } from 'lucide-react';
import { cn } from '../../utils/cn';

interface MovableIconPickerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectIcon: (icon: IconDefinition) => void;
}

export const MovableIconPickerDialog: React.FC<MovableIconPickerDialogProps> = ({
  isOpen,
  onClose,
  onSelectIcon,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<IconCategoryKey | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [iconStyle, setIconStyle] = useState<'solid' | 'regular'>('solid');
  const [hoveredIcon, setHoveredIcon] = useState<IconDefinition | null>(null);

  // Position state for movable dialog
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dialogRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Center on screen when opened
  useEffect(() => {
    if (isOpen) {
      const dialogWidth = 384; // w-96
      const dialogHeight = 490;
      const initialX = Math.max(20, Math.round((window.innerWidth - dialogWidth) / 2));
      const initialY = Math.max(40, Math.round((window.innerHeight - dialogHeight) / 2));
      setPosition({ x: initialX, y: initialY });
      setSearchQuery('');
      setHoveredIcon(null);
      // Auto focus search input
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Window drag listeners
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const dialogWidth = 384;
      const newX = Math.max(10, Math.min(window.innerWidth - dialogWidth - 10, e.clientX - dragOffsetRef.current.x));
      const newY = Math.max(10, Math.min(window.innerHeight - 300, e.clientY - dragOffsetRef.current.y));
      setPosition({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Keyboard shortcut: Escape to close
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleHeaderMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    dragOffsetRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  // Filter icons using enhanced normalized multi-token search
  const filteredIcons = useMemo(() => {
    return searchIcons(searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory]);

  // Live category match counts under current search query
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: searchIcons(searchQuery, 'all').length,
    };
    ICON_CATEGORIES.forEach((cat) => {
      counts[cat.key] = searchIcons(searchQuery, cat.key).length;
    });
    return counts;
  }, [searchQuery]);

  // Group filtered icons by categories when viewing 'all'
  const groupedIcons = useMemo(() => {
    if (selectedCategory !== 'all') {
      const currentCat = ICON_CATEGORIES.find((c) => c.key === selectedCategory);
      return currentCat
        ? [{ category: currentCat, icons: filteredIcons }]
        : [];
    }

    return ICON_CATEGORIES.map((cat) => ({
      category: cat,
      icons: filteredIcons.filter((i) => i.category === cat.key),
    })).filter((group) => group.icons.length > 0);
  }, [selectedCategory, filteredIcons]);

  // Pressing Enter in search bar selects top matched icon
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && filteredIcons.length > 0) {
      e.preventDefault();
      const topIcon = filteredIcons[0];
      onSelectIcon({
        ...topIcon,
        className: topIcon.className.replace(/fa-(regular|solid)/, iconStyle === 'solid' ? 'fa-solid' : 'fa-regular'),
      });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={dialogRef}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
      className="fixed z-50 w-96 h-[490px] bg-white rounded-2xl border border-slate-300 shadow-2xl flex flex-col overflow-hidden select-none animate-in fade-in zoom-in-95 duration-100"
    >
      {/* Draggable Header */}
      <header
        onMouseDown={handleHeaderMouseDown}
        className={cn(
          'h-10 bg-slate-100 border-b border-slate-200 px-3 flex items-center justify-between cursor-move text-xs font-semibold text-slate-800 transition',
          isDragging ? 'bg-cyan-100 cursor-grabbing' : 'hover:bg-slate-200/80'
        )}
      >
        <div className="flex items-center gap-1.5 pointer-events-none">
          <Move className="size-3 text-slate-400" />
          <span className="font-semibold text-slate-700">Vector Icon Catalog</span>
          <span className="text-[10px] bg-cyan-100 text-cyan-800 px-1.5 py-0.2 rounded font-mono font-normal">
            FontAwesome
          </span>
        </div>

        <button
          onClick={onClose}
          className="size-6 rounded-md hover:bg-rose-100 hover:text-rose-700 text-slate-500 flex items-center justify-center transition cursor-pointer"
          title="Close (Esc)"
        >
          <X className="size-3.5" />
        </button>
      </header>

      {/* Search Input Bar */}
      <div className="p-2.5 border-b border-slate-100 bg-slate-50/70">
        <div className="relative flex items-center">
          <Search className="size-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search name, category, alias (e.g. atom, pdf, arrow-left)..."
            className="w-full h-8 pl-8 pr-8 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 shadow-2xs"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="absolute right-2 text-slate-400 hover:text-slate-600 size-4 flex items-center justify-center rounded-full hover:bg-slate-100 transition"
              title="Clear search"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        {/* Style Switcher: Solid vs Outline */}
        <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-100">
          <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider font-mono">
            Icon Style
          </span>
          <div className="inline-flex rounded-lg bg-slate-200/80 p-0.5 text-[10px] font-bold">
            <button
              onClick={() => setIconStyle('solid')}
              className={cn(
                'px-2.5 py-0.5 rounded-md transition cursor-pointer',
                iconStyle === 'solid'
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              ◼ Solid Fill
            </button>
            <button
              onClick={() => setIconStyle('regular')}
              className={cn(
                'px-2.5 py-0.5 rounded-md transition cursor-pointer',
                iconStyle === 'regular'
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              ◻ Outline
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Category Chips (With live match count badges) */}
      <div className="px-2.5 py-1.5 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[11px] bg-white scrollbar-none shrink-0">
        <button
          onClick={() => setSelectedCategory('all')}
          className={cn(
            'px-2.5 py-1 rounded-full font-medium whitespace-nowrap transition cursor-pointer flex items-center gap-1.5',
            selectedCategory === 'all'
              ? 'bg-cyan-600 text-white shadow-2xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          )}
        >
          <span>All</span>
          <span
            className={cn(
              'text-[9px] px-1 py-0.2 rounded-full font-mono',
              selectedCategory === 'all'
                ? 'bg-cyan-700/80 text-white'
                : 'bg-slate-200 text-slate-500'
            )}
          >
            {categoryCounts.all}
          </span>
        </button>

        {ICON_CATEGORIES.map((cat) => {
          const matchCount = categoryCounts[cat.key] || 0;
          const isSelected = selectedCategory === cat.key;
          const isDimmed = searchQuery.trim() !== '' && matchCount === 0;

          return (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              disabled={isDimmed}
              className={cn(
                'px-2.5 py-1 rounded-full font-medium whitespace-nowrap transition cursor-pointer flex items-center gap-1.5',
                isSelected
                  ? 'bg-cyan-600 text-white shadow-2xs'
                  : isDimmed
                  ? 'bg-slate-50 text-slate-300 cursor-not-allowed opacity-50'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
              title={cat.description}
            >
              <span>{cat.title.split('&')[0].trim()}</span>
              <span
                className={cn(
                  'text-[9px] px-1 py-0.2 rounded-full font-mono',
                  isSelected
                    ? 'bg-cyan-700/80 text-white'
                    : 'bg-slate-200 text-slate-500'
                )}
              >
                {matchCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Categorized Scrollable View (Mini-calculator layout) */}
      <div className="flex-1 overflow-y-auto p-2.5 bg-slate-50/40 space-y-3.5">
        {groupedIcons.map((group) => (
          <section key={group.category.key} className="space-y-1.5">
            {/* Category Header Banner */}
            <div className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur-xs py-1 px-1.5 flex items-center justify-between border-b border-slate-200/60 rounded-t-md">
              <div className="flex items-center gap-1.5 truncate">
                <span className="text-[11px] font-bold text-slate-700 truncate">
                  {group.category.title}
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-200/80 px-1.5 py-0.2 rounded-full shrink-0">
                {group.icons.length} {group.icons.length === 1 ? 'icon' : 'icons'}
              </span>
            </div>

            {/* 4-Column Icon Grid */}
            <div className="grid grid-cols-4 gap-1.5">
              {group.icons.map((icon) => (
                <button
                  key={icon.id}
                  onClick={() => {
                    onSelectIcon({
                      ...icon,
                      className: icon.className.replace(/fa-(regular|solid)/, iconStyle === 'solid' ? 'fa-solid' : 'fa-regular'),
                    });
                    onClose();
                  }}
                  onMouseEnter={() => setHoveredIcon(icon)}
                  onMouseLeave={() => setHoveredIcon(null)}
                  className="group flex flex-col items-center justify-center p-2 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200/80 hover:border-emerald-500 text-slate-700 hover:text-emerald-800 transition cursor-pointer shadow-2xs aspect-square focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  title={`${icon.label} (${icon.id})`}
                >
                  <i
                    className={cn(
                      icon.className.replace(/fa-(regular|solid)/, iconStyle === 'solid' ? 'fa-solid' : 'fa-regular'),
                      'text-xl group-hover:scale-115 transition-transform duration-100'
                    )}
                  />
                  <span className="text-[10px] mt-1 text-slate-500 group-hover:text-emerald-900 font-medium truncate max-w-full text-center">
                    {icon.label}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}

        {filteredIcons.length === 0 && (
          <div className="h-48 flex flex-col items-center justify-center text-slate-400 text-xs py-8">
            <Sparkles className="size-6 text-slate-300 mb-2" />
            <span className="font-medium text-slate-500">
              No icons match &ldquo;{searchQuery}&rdquo;
            </span>
            <span className="text-[10px] text-slate-400 mt-1">
              Try searching &ldquo;star&rdquo;, &ldquo;arrow&rdquo;, &ldquo;file&rdquo;, or &ldquo;atom&rdquo;
            </span>
          </div>
        )}
      </div>

      {/* Dynamic Interactive Footer */}
      <footer className="h-8 bg-slate-50 border-t border-slate-200 px-3 flex items-center justify-between text-[11px] text-slate-500 shrink-0">
        {hoveredIcon ? (
          <div className="flex items-center gap-1.5 truncate max-w-[280px]">
            <i
              className={cn(
                hoveredIcon.className.replace(/fa-(regular|solid)/, iconStyle === 'solid' ? 'fa-solid' : 'fa-regular'),
                'text-emerald-800 text-xs shrink-0'
              )}
            />
            <span className="font-semibold text-slate-800 truncate">{hoveredIcon.label}</span>
            <span className="text-[10px] text-slate-400 font-mono truncate">
              ({hoveredIcon.category})
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-[10px] text-slate-400">
            <CornerDownLeft className="size-2.5 text-slate-400" />
            <span>Click or press Enter to insert</span>
          </div>
        )}

        <div className="text-[10px] font-mono text-cyan-700 bg-cyan-50 border border-cyan-200/60 px-2 py-0.5 rounded-md shrink-0">
          {filteredIcons.length} found
        </div>
      </footer>
    </div>
  );
};
