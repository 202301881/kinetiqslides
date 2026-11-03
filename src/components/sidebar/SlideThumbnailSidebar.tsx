import React, { useState, useEffect } from 'react';
import { useDocumentStore } from '../../store/useDocumentStore';
import {
  Plus,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  Layers,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { cn } from '../../utils/cn';

export const SlideThumbnailSidebar: React.FC = () => {
  const {
    document,
    activeSlideId,
    setActiveSlide,
    addSlide,
    deleteSlide,
    duplicateSlide,
    reorderSlides,
  } = useDocumentStore();

  const [slideContextMenu, setSlideContextMenu] = useState<{
    x: number;
    y: number;
    slideId: string;
    index: number;
  } | null>(null);

  useEffect(() => {
    const handleClickOutside = () => setSlideContextMenu(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleMoveUp = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    if (index > 0) {
      reorderSlides(index, index - 1);
    }
  };

  const handleMoveDown = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    if (index < document.slides.length - 1) {
      reorderSlides(index, index + 1);
    }
  };

  const handleThumbnailContextMenu = (e: React.MouseEvent, slideId: string, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveSlide(slideId);
    setSlideContextMenu({
      x: e.clientX,
      y: e.clientY,
      slideId,
      index,
    });
  };

  return (
    <aside className="w-60 bg-slate-50 border-r border-slate-200 flex flex-col shrink-0 select-none relative">
      {/* Sidebar Header */}
      <div className="h-11 px-3.5 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600 bg-white">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <Layers className="size-4 text-emerald-700" />
          <span>Slides ({document.slides.length})</span>
        </div>
        <button
          onClick={() => addSlide()}
          className="size-7 rounded-lg flex items-center justify-center hover:bg-emerald-50 text-emerald-800 transition cursor-pointer"
          title="Add New Slide"
          aria-label="Add New Slide"
        >
          <Plus className="size-4" />
        </button>
      </div>

      {/* Thumbnails Scroll Container */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {document.slides.map((slide, index) => {
          const isActive = slide.id === activeSlideId;

          return (
            <div
              key={slide.id}
              onClick={() => setActiveSlide(slide.id)}
              onContextMenu={(e) => handleThumbnailContextMenu(e, slide.id, index)}
              className={cn(
                'group relative rounded-xl p-2.5 transition cursor-pointer border',
                isActive
                  ? 'bg-white border-emerald-700 ring-2 ring-emerald-500/20 shadow-sm'
                  : 'bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-xs'
              )}
            >
              {/* Slide Number Badge & Quick Actions */}
              <div className="flex items-center justify-between mb-2 text-[11px]">
                <span
                  className={cn(
                    'font-mono font-bold px-2 py-0.5 rounded text-[10px]',
                    isActive
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-slate-100 text-slate-500 group-hover:text-slate-800'
                  )}
                >
                  {index + 1}
                </span>

                {/* Hover Reorder / Action Controls */}
                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition">
                  <button
                    onClick={(e) => handleMoveUp(e, index)}
                    disabled={index === 0}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 rounded cursor-pointer"
                    title="Move Up"
                    aria-label="Move Up"
                  >
                    <ChevronUp className="size-3" />
                  </button>
                  <button
                    onClick={(e) => handleMoveDown(e, index)}
                    disabled={index === document.slides.length - 1}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 rounded cursor-pointer"
                    title="Move Down"
                    aria-label="Move Down"
                  >
                    <ChevronDown className="size-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      duplicateSlide(slide.id);
                    }}
                    className="p-1 text-slate-400 hover:text-emerald-700 rounded cursor-pointer"
                    title="Duplicate"
                    aria-label="Duplicate"
                  >
                    <Copy className="size-3" />
                  </button>
                  {document.slides.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSlide(slide.id);
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                      title="Delete"
                      aria-label="Delete"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* 16:9 Aspect Ratio Mini Canvas Preview */}
              <div
                className="w-full aspect-video rounded-lg border border-slate-200 overflow-hidden relative flex flex-col justify-between p-2.5 shadow-xs"
                style={{ backgroundColor: slide.backgroundColor || '#ffffff' }}
              >
                <div className="truncate text-[11px] font-semibold text-slate-800">
                  {slide.title || 'Untitled Slide'}
                </div>

                <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono">
                  <span>{slide.elements.length} items</span>
                  {slide.elements.some((e) => e.type === 'interactive' || e.interactiveHooks?.length > 0) && (
                    <span className="text-emerald-800 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      ⚡ Active
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Add Slide Quick Button */}
        <button
          onClick={() => addSlide()}
          className="w-full py-3 border-2 border-dashed border-slate-200 hover:border-emerald-700 hover:bg-emerald-50/50 rounded-xl text-slate-500 hover:text-emerald-900 flex items-center justify-center gap-2 text-xs font-semibold transition cursor-pointer"
        >
          <Plus className="size-4" />
          <span>New Slide</span>
        </button>
      </div>

      {/* Slide Thumbnail Right-Click Context Menu */}
      {slideContextMenu && (
        <div
          className="fixed z-50 bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-beautiful-lg rounded-xl py-1.5 min-w-[180px] text-xs text-slate-700 select-none animate-in fade-in zoom-in-95 duration-100"
          style={{
            left: `${Math.min(slideContextMenu.x, window.innerWidth - 200)}px`,
            top: `${Math.min(slideContextMenu.y, window.innerHeight - 220)}px`,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1">
            Slide {slideContextMenu.index + 1}
          </div>

          <button
            onClick={() => {
              duplicateSlide(slideContextMenu.slideId);
              setSlideContextMenu(null);
            }}
            className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Copy className="size-3.5 text-slate-500" />
              <span>Duplicate Slide</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Ctrl+D</span>
          </button>

          <button
            onClick={() => {
              addSlide(slideContextMenu.index);
              setSlideContextMenu(null);
            }}
            className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
          >
            <Plus className="size-3.5 text-slate-500" />
            <span>New Slide Below</span>
          </button>

          <div className="h-px bg-slate-100 my-1" />

          <button
            onClick={() => {
              if (slideContextMenu.index > 0) {
                reorderSlides(slideContextMenu.index, slideContextMenu.index - 1);
              }
              setSlideContextMenu(null);
            }}
            disabled={slideContextMenu.index === 0}
            className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 transition text-left cursor-pointer"
          >
            <ArrowUp className="size-3.5 text-slate-500" />
            <span>Move Up</span>
          </button>

          <button
            onClick={() => {
              if (slideContextMenu.index < document.slides.length - 1) {
                reorderSlides(slideContextMenu.index, slideContextMenu.index + 1);
              }
              setSlideContextMenu(null);
            }}
            disabled={slideContextMenu.index === document.slides.length - 1}
            className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 transition text-left cursor-pointer"
          >
            <ArrowDown className="size-3.5 text-slate-500" />
            <span>Move Down</span>
          </button>

          {document.slides.length > 1 && (
            <>
              <div className="h-px bg-slate-100 my-1" />
              <button
                onClick={() => {
                  deleteSlide(slideContextMenu.slideId);
                  setSlideContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-rose-50 text-rose-600 transition text-left cursor-pointer"
              >
                <span className="flex items-center gap-2 font-medium">
                  <Trash2 className="size-3.5 text-rose-500" />
                  <span>Delete Slide</span>
                </span>
                <span className="text-[10px] text-rose-400 font-mono">Del</span>
              </button>
            </>
          )}
        </div>
      )}
    </aside>
  );
};
