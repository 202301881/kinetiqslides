import React, { useState, useEffect } from 'react';
import { useDocumentStore } from '../../store/useDocumentStore';
import {
  ZoomIn,
  ZoomOut,
  HardDrive,
  Monitor,
  Maximize2,
  Keyboard,
} from 'lucide-react';
import { KeyboardShortcutsModal } from '../dialogs/KeyboardShortcutsModal';

export const StatusBar: React.FC = () => {
  const {
    document,
    activeSlideId,
    zoomLevel,
    setZoomLevel,
    startPresentation,
  } = useDocumentStore();

  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  // F1 / '?' Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }
      if (e.key === 'F1' || (e.key === '?' && !e.ctrlKey && !e.metaKey)) {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const activeIndex = document.slides.findIndex((s) => s.id === activeSlideId);
  const currentNum = activeIndex !== -1 ? activeIndex + 1 : 1;
  const totalSlides = document.slides.length;

  return (
    <>
      <footer className="h-7 bg-slate-100 border-t border-slate-200 px-4 flex items-center justify-between text-xs text-slate-600 select-none shrink-0">
        {/* Left: Slide Progress & Offline Status */}
        <div className="flex items-center gap-3">
          <span className="font-semibold text-slate-800 tabular-nums">
            Slide {currentNum} of {totalSlides}
          </span>
          <span className="text-slate-300">/</span>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
            <HardDrive className="size-3" />
            <span>Offline Ready • Local Storage</span>
          </div>
        </div>

        {/* Right: Zoom Factor & Quick Presentation Controls */}
        <div className="flex items-center gap-3">
          {/* Keyboard Shortcuts Cheatsheet Trigger */}
          <button
            onClick={() => setIsShortcutsOpen(true)}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition text-[11px] font-medium cursor-pointer"
            title="Keyboard Shortcuts Cheatsheet (F1 or ?)"
          >
            <Keyboard className="size-3" />
            <span>Hotkeys</span>
          </button>

          <span className="text-slate-300">/</span>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setZoomLevel(zoomLevel - 0.05)}
              disabled={zoomLevel <= 0.10}
              className="p-1 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              title="Zoom Out (Min 10%)"
              aria-label="Zoom Out"
            >
              <ZoomOut className="size-3.5" />
            </button>

            <input
              type="range"
              min="0.1"
              max="2.0"
              step="0.05"
              value={zoomLevel}
              onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
              className="w-24 h-1 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-emerald-700"
              title={`Zoom: ${Math.round(zoomLevel * 100)}%`}
            />

            <button
              onClick={() => setZoomLevel(zoomLevel + 0.05)}
              disabled={zoomLevel >= 2.00}
              className="p-1 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              title="Zoom In (Max 200%)"
              aria-label="Zoom In"
            >
              <ZoomIn className="size-3.5" />
            </button>

            <button
              onClick={() => setZoomLevel(0.40)}
              className="font-mono text-[11px] tabular-nums px-2 py-0.5 rounded hover:bg-slate-200 text-slate-700 font-medium w-12 text-center transition cursor-pointer"
              title="Reset Zoom to 40% (Default Desk)"
            >
              {Math.round(zoomLevel * 100)}%
            </button>

            <button
              onClick={() => {
                const mainEl = window.document.getElementById('canvas-staging-area')?.parentElement;
                if (mainEl) {
                  const availW = Math.max(200, mainEl.clientWidth - 160);
                  const availH = Math.max(150, mainEl.clientHeight - 160);
                  const fitFactor = Math.round(Math.min(availW / 1920, availH / 1080) * 100) / 100;
                  setZoomLevel(Math.max(0.10, Math.min(2.00, fitFactor)));
                } else {
                  setZoomLevel(0.40);
                }
              }}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition text-[11px] font-medium cursor-pointer"
              title="Fit Slide to Current Screen"
            >
              <Maximize2 className="size-3" />
              <span>Fit</span>
            </button>
          </div>

          <span className="text-slate-300">/</span>

          {/* Start Presentation Shortcut */}
          <button
            onClick={() => startPresentation('fullscreen')}
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded hover:bg-emerald-100 text-emerald-900 bg-emerald-50 border border-emerald-200/80 transition text-[11px] font-semibold cursor-pointer shadow-2xs"
          >
            <Monitor className="size-3" />
            <span>Present</span>
          </button>
        </div>
      </footer>

      {/* Keyboard Shortcuts Reference Dialog */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />
    </>
  );
};
