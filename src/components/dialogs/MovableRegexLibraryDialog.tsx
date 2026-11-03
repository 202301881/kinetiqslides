import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  REGEX_PRESETS_CATALOG,
  REGEX_CATEGORIES,
  compileSynonymsRegex,
} from '../../data/regexLibrary';
import { RegexPreset } from '../../types/schema';
import {
  X,
  Search,
  Check,
  AlertCircle,
  Sparkles,
  Sliders,
  Plus,
  Atom,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface MovableRegexLibraryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentPattern?: string;
  currentFlags?: string;
  currentShorthand?: string;
  onSelectPattern: (pattern: string, flags: string, shorthand: string, patternName?: string) => void;
}

export const MovableRegexLibraryDialog: React.FC<MovableRegexLibraryDialogProps> = ({
  isOpen,
  onClose,
  currentPattern = '',
  currentFlags = 'i',
  currentShorthand = '',
  onSelectPattern,
}) => {
  if (!isOpen) return null;

  // Tabs: 'presets' | 'custom'
  const [activeTab, setActiveTab] = useState<'presets' | 'custom'>('presets');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Active working pattern in dialog
  const [activePattern, setActivePattern] = useState<string>(currentPattern || '^[a-zA-Z]+$');
  const [activeFlags, setActiveFlags] = useState<string>(currentFlags || 'i');
  const [activeShorthand, setActiveShorthand] = useState<string>(currentShorthand || 'Has letters only');
  const [activeName, setActiveName] = useState<string>('Letters Only');

  // Live Sandbox state
  const [sandboxInput, setSandboxInput] = useState<string>('Photosynthesis');

  // Custom Synonym Builder state
  const [synonymList, setSynonymList] = useState<string[]>(['Cell Membrane', 'Plasma Membrane']);
  const [newSynonym, setNewSynonym] = useState<string>('');

  // Movable Dialog Window Coordinates
  const [pos, setPos] = useState({ x: 260, y: 70 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, posX: 0, posY: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      posX: pos.x,
      posY: pos.y,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      const maxX = Math.max(10, window.innerWidth - 640);
      const maxY = Math.max(10, window.innerHeight - 680);
      setPos({
        x: Math.min(Math.max(10, dragStartRef.current.posX + dx), maxX),
        y: Math.min(Math.max(10, dragStartRef.current.posY + dy), maxY),
      });
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // Filter Presets
  const filteredPresets = useMemo(() => {
    return REGEX_PRESETS_CATALOG.filter((preset) => {
      const matchCat = selectedCategory === 'all' || preset.category === selectedCategory;
      const query = searchQuery.toLowerCase().trim();
      if (!query) return matchCat;

      const matchText =
        preset.name.toLowerCase().includes(query) ||
        preset.shorthand.toLowerCase().includes(query) ||
        preset.pattern.toLowerCase().includes(query) ||
        preset.explanation.toLowerCase().includes(query);

      return matchCat && matchText;
    });
  }, [selectedCategory, searchQuery]);

  // Live Test Evaluation against Sandbox
  const sandboxResult = useMemo(() => {
    if (!activePattern) return { valid: false, error: 'Empty pattern' };
    try {
      const reg = new RegExp(activePattern, activeFlags);
      const matches = reg.test(sandboxInput.trim());
      return { valid: matches, error: null };
    } catch (err: any) {
      return { valid: false, error: err.message };
    }
  }, [activePattern, activeFlags, sandboxInput]);

  // Handle Preset Selection
  const handleSelectPreset = (preset: RegexPreset) => {
    setActivePattern(preset.pattern);
    setActiveFlags(preset.flags || '');
    setActiveShorthand(preset.shorthand);
    setActiveName(preset.name);
    if (preset.sampleValid[0]) {
      setSandboxInput(preset.sampleValid[0]);
    }
  };

  // Add Synonym
  const handleAddSynonym = () => {
    if (!newSynonym.trim()) return;
    const updated = [...synonymList, newSynonym.trim()];
    setSynonymList(updated);
    setNewSynonym('');
    const compiled = compileSynonymsRegex(updated, !activeFlags.includes('i'));
    setActivePattern(compiled);
    setActiveShorthand(`Accepts any of: ${updated.join(', ')}`);
    setActiveName('Acceptable Synonyms List');
  };

  const handleRemoveSynonym = (idx: number) => {
    const updated = synonymList.filter((_, i) => i !== idx);
    setSynonymList(updated);
    const compiled = compileSynonymsRegex(updated, !activeFlags.includes('i'));
    setActivePattern(compiled);
    setActiveShorthand(`Accepts any of: ${updated.join(', ')}`);
  };

  // Commit and Apply to Selected Slide Element
  const handleApply = () => {
    onSelectPattern(activePattern, activeFlags, activeShorthand, activeName);
    onClose();
  };

  return (
    <div
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      className="fixed z-50 w-[620px] bg-white rounded-2xl shadow-2xl border border-slate-300 flex flex-col overflow-hidden text-slate-800 animate-in fade-in zoom-in-95 duration-150 select-none"
    >
      {/* Draggable Titlebar Header */}
      <div
        onMouseDown={handleMouseDown}
        className="h-11 px-4 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 text-white flex items-center justify-between cursor-move shrink-0 shadow-sm"
      >
        <div className="flex items-center gap-2.5">
          <div className="size-6 rounded-md bg-emerald-700/80 border border-emerald-500/40 flex items-center justify-center text-amber-300">
            <Atom className="size-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-bold tracking-tight text-white flex items-center gap-1.5">
              <span>Regex Pattern Assistant</span>
              <span className="text-[10px] text-amber-300 font-mono font-normal">v1.2</span>
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-emerald-200/80 bg-emerald-950/40 px-2 py-0.5 rounded font-mono">
            CvSU STEM Engine
          </span>
          <button
            onClick={onClose}
            className="size-6 rounded-md hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex items-center justify-between px-4 pt-2.5 pb-2 bg-slate-50 border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-1.5 bg-slate-200/80 p-0.5 rounded-lg text-xs font-medium">
          <button
            onClick={() => setActiveTab('presets')}
            className={cn(
              'px-3 py-1 rounded-md transition cursor-pointer flex items-center gap-1.5',
              activeTab === 'presets'
                ? 'bg-white text-emerald-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            <Sparkles className="size-3.5 text-emerald-700" />
            <span>Presets &amp; Shorthands</span>
            <span className="text-[9px] px-1 bg-emerald-100 text-emerald-800 rounded-full font-mono">
              {REGEX_PRESETS_CATALOG.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('custom')}
            className={cn(
              'px-3 py-1 rounded-md transition cursor-pointer flex items-center gap-1.5',
              activeTab === 'custom'
                ? 'bg-white text-emerald-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            <Sliders className="size-3.5 text-teal-700" />
            <span>Custom Pattern Maker</span>
          </button>
        </div>

        <span className="text-[11px] text-slate-500 font-mono">
          Pattern: <code className="text-emerald-800 font-bold truncate max-w-[140px] inline-block align-bottom">{activePattern}</code>
        </span>
      </div>

      {/* Main Body Area */}
      <div className="h-[340px] overflow-y-auto p-4 space-y-3.5">
        {activeTab === 'presets' ? (
          <>
            {/* Search and Category Filters */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="size-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pattern by shorthand meaning (e.g. letters, phone, numbers, chemical, email)..."
                  className="w-full pl-8.5 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 shadow-2xs"
                />
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-[11px]">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={cn(
                    'px-2.5 py-1 rounded-full whitespace-nowrap transition cursor-pointer border',
                    selectedCategory === 'all'
                      ? 'bg-emerald-800 text-white font-medium border-emerald-900 shadow-2xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  )}
                >
                  All Categories ({REGEX_PRESETS_CATALOG.length})
                </button>
                {REGEX_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={cn(
                      'px-2.5 py-1 rounded-full whitespace-nowrap transition cursor-pointer border',
                      selectedCategory === cat.id
                        ? 'bg-emerald-800 text-white font-medium border-emerald-900 shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Presets Grid */}
            <div className="space-y-2">
              {filteredPresets.map((preset) => {
                const isSelected = activePattern === preset.pattern;
                return (
                  <div
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={cn(
                      'p-3 rounded-xl border transition cursor-pointer flex flex-col justify-between gap-2',
                      isSelected
                        ? 'bg-emerald-50/80 border-emerald-500 ring-2 ring-emerald-500/30'
                        : 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-slate-50/60'
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        {/* Shorthand Meaning Display (Requested Directive) */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            {preset.name}
                          </span>
                          <span className="text-[9px] uppercase px-1.5 py-0.5 rounded font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                            {preset.category.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-emerald-900 font-medium mt-0.5">
                          "{preset.shorthand}"
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                          {preset.explanation}
                        </p>
                      </div>

                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <code className="text-[10px] font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                          {preset.pattern}
                        </code>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                            <Check className="size-3" /> Selected
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Sample Test Chips */}
                    <div className="flex items-center gap-1.5 pt-1.5 border-t border-slate-100 text-[10px]">
                      <span className="text-slate-400 font-medium">Valid test samples:</span>
                      {preset.sampleValid.map((sample, sIdx) => (
                        <button
                          key={sIdx}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectPreset(preset);
                            setSandboxInput(sample);
                          }}
                          className="px-1.5 py-0.5 bg-emerald-100/60 hover:bg-emerald-200/80 text-emerald-900 rounded font-mono transition cursor-pointer"
                          title="Click to test in live sandbox"
                        >
                          {sample}
                        </button>
                      ))}
                      <span className="text-slate-300">|</span>
                      <span className="text-slate-400 font-medium">Rejects:</span>
                      {preset.sampleInvalid.slice(0, 2).map((sample, sIdx) => (
                        <span key={sIdx} className="px-1.5 py-0.5 bg-rose-50 text-rose-700 rounded font-mono">
                          {sample}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* Custom Pattern Maker Tab */
          <div className="space-y-4">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Sliders className="size-3.5 text-teal-700" />
                <span>Custom Regular Expression</span>
              </span>
              <p className="text-[11px] text-slate-500">
                Write a raw regex pattern with standard JavaScript syntax (e.g. anchors <code>^...$</code>).
              </p>

              <div>
                <label className="text-[10px] text-slate-500 font-medium block mb-1">Regex Pattern String</label>
                <input
                  type="text"
                  value={activePattern}
                  onChange={(e) => {
                    setActivePattern(e.target.value);
                    setActiveName('Custom Pattern');
                  }}
                  className="w-full font-mono text-xs bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-emerald-600 shadow-2xs"
                  placeholder="e.g. ^(photosynthesis|cellular respiration)$"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-medium block mb-1">Human-Readable Shorthand Meaning</label>
                <input
                  type="text"
                  value={activeShorthand}
                  onChange={(e) => setActiveShorthand(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-emerald-600 shadow-2xs"
                  placeholder="e.g. Has specific cellular biology terms"
                />
              </div>

              <div className="flex items-center gap-4 pt-1 text-xs">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeFlags.includes('i')}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setActiveFlags((prev) => (prev.includes('i') ? prev : `${prev}i`));
                      } else {
                        setActiveFlags((prev) => prev.replace('i', ''));
                      }
                    }}
                    className="rounded accent-emerald-700"
                  />
                  <span className="text-slate-700 font-medium">Case Insensitive (i flag)</span>
                </label>
              </div>
            </div>

            {/* Quick Acceptable Synonyms Builder */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Plus className="size-3.5 text-emerald-700" />
                  <span>Acceptable Synonyms / Multiple Answers Builder</span>
                </span>
                <span className="text-[10px] text-slate-500">Auto-compiles OR pattern</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Add valid variations of an answer. The engine will automatically generate an exact-match OR regex for them.
              </p>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newSynonym}
                  onChange={(e) => setNewSynonym(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSynonym()}
                  placeholder="Add accepted answer (e.g. Mitochondrion)..."
                  className="flex-1 text-xs bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-emerald-600 shadow-2xs"
                />
                <button
                  type="button"
                  onClick={handleAddSynonym}
                  className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded text-xs font-semibold cursor-pointer shadow-xs"
                >
                  Add
                </button>
              </div>

              {/* Synonym Chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {synonymList.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 shadow-2xs"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSynonym(idx)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Built-in Live Interactive Sandbox (Bottom Area) */}
      <div className="p-3.5 bg-slate-100 border-t border-slate-300 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <HelpCircle className="size-3.5 text-emerald-800" />
            <span>Live Student Response Sandbox</span>
          </span>
          <span className="text-[10px] text-slate-500">Test student answers in real-time</span>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={sandboxInput}
            onChange={(e) => setSandboxInput(e.target.value)}
            placeholder="Type sample student answer to test..."
            className={cn(
              'flex-1 text-xs px-3 py-2 bg-white rounded-lg border focus:outline-none font-medium shadow-2xs transition',
              sandboxResult.error
                ? 'border-amber-400 text-amber-900 bg-amber-50'
                : sandboxResult.valid
                ? 'border-emerald-500 text-emerald-950 bg-emerald-50/50 ring-2 ring-emerald-500/20'
                : 'border-rose-400 text-rose-950 bg-rose-50/40'
            )}
          />

          <div className="shrink-0">
            {sandboxResult.error ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-100 px-2.5 py-1.5 rounded-lg border border-amber-300">
                <AlertCircle className="size-3.5" />
                <span>Syntax Error</span>
              </span>
            ) : sandboxResult.valid ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2.5 py-1.5 rounded-lg border border-emerald-300 shadow-2xs">
                <Check className="size-3.5 text-emerald-700" />
                <span>MATCHES PATTERN</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-800 bg-rose-100 px-2.5 py-1.5 rounded-lg border border-rose-300">
                <X className="size-3.5 text-rose-700" />
                <span>DOES NOT MATCH</span>
              </span>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-1">
          <div className="text-[11px] text-slate-600 truncate max-w-[340px]">
            Shorthand: <span className="font-semibold text-emerald-900">"{activeShorthand}"</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 bg-white hover:bg-slate-200 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold transition cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-beautiful-sm cursor-pointer flex items-center gap-1.5 border border-emerald-950"
            >
              <span>Apply Pattern</span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
