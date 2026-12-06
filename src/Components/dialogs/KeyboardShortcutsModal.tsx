import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface ShortcutGroup {
  title: string;
  shortcuts: {
    keys: string[];
    description: string;
  }[];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: 'Selection & Editing',
    shortcuts: [
      { keys: ['Backspace', 'Del'], description: 'Delete selected element(s)' },
      { keys: ['Ctrl', 'C'], description: 'Copy selected element(s)' },
      { keys: ['Ctrl', 'X'], description: 'Cut selected element(s)' },
      { keys: ['Ctrl', 'V'], description: 'Paste element(s) with cascade offset' },
      { keys: ['Ctrl', 'D'], description: 'Duplicate selected element(s) or slide' },
      { keys: ['Ctrl', 'A'], description: 'Select all elements on active slide' },
      { keys: ['Ctrl', 'Z'], description: 'Undo last action' },
      { keys: ['Ctrl', 'Y'], description: 'Redo previously undone action' },
      { keys: ['Escape'], description: 'Deselect all elements or close menus' },
    ],
  },
  {
    title: 'Precision Alignment & Nudge',
    shortcuts: [
      { keys: ['↑', '↓', '←', '→'], description: 'Nudge element by 1px (pixel-perfect)' },
      { keys: ['Shift', 'Arrows'], description: 'Nudge element by 10px (rapid move)' },
      { keys: ['Right Click'], description: 'Open element / canvas context menu' },
      { keys: ['Space', 'Drag'], description: 'Pan canvas drafting desk (Hand tool)' },
    ],
  },
  {
    title: 'Workspace & Presentation',
    shortcuts: [
      { keys: ['F5'], description: 'Start fullscreen presentation from Slide 1' },
      { keys: ['Shift', 'F5'], description: 'Start fullscreen presentation from current slide' },
      { keys: ['PageUp', 'PageDown'], description: 'Navigate slides in editor' },
      { keys: ['Ctrl', ']'], description: 'Toggle Property Inspector (Collapse / Expand)' },
      { keys: ['Ctrl', 'Wheel'], description: 'Smooth focal-point zoom in/out' },
      { keys: ['F1', '?'], description: 'Open this Keyboard Shortcuts cheatsheet' },
    ],
  },
];

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-in fade-in duration-150 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-beautiful-lg border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Keyboard className="size-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Keyboard Shortcuts & Hotkeys</h2>
              <p className="text-[11px] text-slate-500">Quick-reference cheat sheet for teachers and presenters</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="size-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 flex items-center justify-center transition cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Modal Body: Categorized shortcuts grid */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {group.title}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {group.shortcuts.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-emerald-200 hover:shadow-2xs transition flex items-center justify-between gap-3"
                  >
                    <span className="text-slate-700 font-medium text-[11px] leading-tight">
                      {item.description}
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k, kIdx) => (
                        <kbd
                          key={kIdx}
                          className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-mono font-semibold text-slate-800 shadow-2xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>Press <kbd className="px-1 py-0.2 rounded bg-white border border-slate-300 font-mono text-[10px]">Esc</kbd> anytime to dismiss</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-semibold transition cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

