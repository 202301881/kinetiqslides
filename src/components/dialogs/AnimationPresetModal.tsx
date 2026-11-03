import React, { useState, useRef, useEffect } from 'react';
import {
  AnimationPreset,
  AnimationCategory,
  AnimationTimingMode,
  ElementAnimation,
} from '../../types/schema';
import {
  ANIMATION_PRESETS_CATALOG,
  BEZIER_EASING_PRESETS,
  playElementAnimation,
} from '../../utils/animationEngine';
import {
  X,
  Play,
  Check,
  Move,
  Clock,
  Sparkles,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Activity,
  Heart,
  Zap,
  AlertTriangle,
  RotateCw,
  TrendingUp,
  Compass,
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface AnimationPresetModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedElementId?: string;
  selectedElementName?: string;
  onAddAnimation: (anim: ElementAnimation) => void;
}

export const AnimationPresetModal: React.FC<AnimationPresetModalProps> = ({
  isOpen,
  onClose,
  selectedElementId,
  selectedElementName,
  onAddAnimation,
}) => {
  const [activeCategory, setActiveCategory] = useState<AnimationCategory>('entrance');
  const [selectedPreset, setSelectedPreset] = useState<AnimationPreset>('fade_in');
  const [duration, setDuration] = useState<number>(0.6);
  const [delay, setDelay] = useState<number>(0.1);
  const [bezierCurveId, setBezierCurveId] = useState<string>('ease_out_smooth');
  const [timingMode, setTimingMode] = useState<AnimationTimingMode>('on_slide_enter');
  const [isPreviewing, setIsPreviewing] = useState<boolean>(false);

  // Movable Dialog coordinates
  const [pos, setPos] = useState({ x: 260, y: 120 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, posX: 0, posY: 0 });

  // Reset preset selection when category changes
  const handleCategoryChange = (cat: AnimationCategory) => {
    setActiveCategory(cat);
    const first = ANIMATION_PRESETS_CATALOG.find((p) => p.category === cat);
    if (first) {
      setSelectedPreset(first.preset);
      setDuration(first.defaultDuration);
    }
  };

  // Dragging logic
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
      const maxX = Math.max(10, window.innerWidth - 480);
      const maxY = Math.max(10, window.innerHeight - 560);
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

  if (!isOpen) return null;

  const filteredPresets = ANIMATION_PRESETS_CATALOG.filter(
    (p) => p.category === activeCategory
  );
  const activeBezier = BEZIER_EASING_PRESETS.find((b) => b.id === bezierCurveId) || BEZIER_EASING_PRESETS[0];

  // Live preview runner on active element on canvas
  const handlePreview = () => {
    if (!selectedElementId) return;
    const domEl =
      window.document.getElementById(`canvas-element-${selectedElementId}`) ||
      window.document.getElementById(`slide-element-${selectedElementId}`);

    if (domEl) {
      setIsPreviewing(true);
      playElementAnimation(domEl, selectedPreset, {
        duration,
        delay,
        easing: activeBezier.gsapEase,
        onComplete: () => setIsPreviewing(false),
      });
    }
  };

  const handleApply = () => {
    const newAnimation: ElementAnimation = {
      id: `anim_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      category: activeCategory,
      preset: selectedPreset,
      trigger: timingMode,
      duration,
      delay,
      easing: activeBezier.gsapEase,
      bezierCurve: activeBezier.curve,
      repeat: 0,
    };
    onAddAnimation(newAnimation);
    onClose();
  };

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Eye': return <Eye className="size-4" />;
      case 'EyeOff': return <EyeOff className="size-4" />;
      case 'ArrowUp': return <ArrowUp className="size-4" />;
      case 'ArrowDown': return <ArrowDown className="size-4" />;
      case 'ArrowLeft': return <ArrowLeft className="size-4" />;
      case 'ArrowRight': return <ArrowRight className="size-4" />;
      case 'Maximize2': return <Maximize2 className="size-4" />;
      case 'Minimize2': return <Minimize2 className="size-4" />;
      case 'Activity': return <Activity className="size-4" />;
      case 'Heart': return <Heart className="size-4" />;
      case 'Zap': return <Zap className="size-4" />;
      case 'AlertTriangle': return <AlertTriangle className="size-4" />;
      case 'RotateCw': return <RotateCw className="size-4" />;
      case 'TrendingUp': return <TrendingUp className="size-4" />;
      case 'Compass': return <Compass className="size-4" />;
      default: return <Sparkles className="size-4" />;
    }
  };

  return (
    <div
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      className="fixed z-50 w-112 bg-white rounded-2xl border border-slate-300 shadow-2xl flex flex-col overflow-hidden select-none animate-in fade-in zoom-in-95 duration-100"
    >
      {/* Top Header Strip with Drag Handle */}
      <div
        onMouseDown={handleMouseDown}
        className="h-10 bg-slate-900 text-white px-3.5 flex items-center justify-between cursor-move shrink-0"
      >
        <div className="flex items-center gap-2">
          <Move className="size-3.5 text-emerald-400" />
          <span className="font-bold text-xs tracking-tight">Keyframe Animation Presets</span>
          {selectedElementName && (
            <span className="text-[10px] text-slate-300 bg-slate-800 px-2 py-0.5 rounded font-mono truncate max-w-36">
              {selectedElementName}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="size-6 rounded-md hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
      </div>

      {/* 3 Categories Tab Strip: Entrance / Emphasis / Exit */}
      <div className="flex items-center border-b border-slate-200 bg-slate-100/70 p-1.5 gap-1.5 text-xs shrink-0">
        <button
          onClick={() => handleCategoryChange('entrance')}
          className={cn(
            'flex-1 py-1.5 px-2 rounded-lg font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer',
            activeCategory === 'entrance'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-200/70'
          )}
        >
          <span className="size-2 rounded-full bg-emerald-400 inline-block" />
          <span>Entrance (In)</span>
        </button>

        <button
          onClick={() => handleCategoryChange('emphasis')}
          className={cn(
            'flex-1 py-1.5 px-2 rounded-lg font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer',
            activeCategory === 'emphasis'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-200/70'
          )}
        >
          <span className="size-2 rounded-full bg-amber-300 inline-block" />
          <span>Emphasis (Focus)</span>
        </button>

        <button
          onClick={() => handleCategoryChange('exit')}
          className={cn(
            'flex-1 py-1.5 px-2 rounded-lg font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer',
            activeCategory === 'exit'
              ? 'bg-rose-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-200/70'
          )}
        >
          <span className="size-2 rounded-full bg-rose-400 inline-block" />
          <span>Exit (Out)</span>
        </button>
      </div>

      {/* Main Preset Grid Area */}
      <div className="p-3.5 max-h-56 overflow-y-auto grid grid-cols-2 gap-2 border-b border-slate-200 bg-slate-50/50">
        {filteredPresets.map((meta) => {
          const isSelected = selectedPreset === meta.preset;
          return (
            <button
              key={meta.preset}
              onClick={() => {
                setSelectedPreset(meta.preset);
                setDuration(meta.defaultDuration);
              }}
              className={cn(
                'p-2.5 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer',
                isSelected
                  ? activeCategory === 'entrance'
                    ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-500 shadow-xs'
                    : activeCategory === 'emphasis'
                    ? 'border-amber-600 bg-amber-50/70 ring-1 ring-amber-500 shadow-xs'
                    : 'border-rose-600 bg-rose-50/70 ring-1 ring-rose-500 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'p-1.5 rounded-lg shrink-0',
                    isSelected
                      ? activeCategory === 'entrance'
                        ? 'bg-emerald-700 text-white'
                        : activeCategory === 'emphasis'
                        ? 'bg-amber-600 text-white'
                        : 'bg-rose-700 text-white'
                      : 'bg-slate-100 text-slate-700'
                  )}
                >
                  {renderIcon(meta.iconName)}
                </span>
                <span className="font-bold text-xs text-slate-900 leading-tight">
                  {meta.name}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-tight">
                {meta.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Timing, Duration & Bézier Curving Parameters Drawer */}
      <div className="p-3.5 space-y-3 bg-white text-xs">
        <div className="grid grid-cols-2 gap-3">
          {/* Timing Trigger */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
              <Clock className="size-3 text-slate-500" />
              <span>Start Timing</span>
            </label>
            <select
              value={timingMode}
              onChange={(e) => setTimingMode(e.target.value as AnimationTimingMode)}
              className="w-full h-8 bg-slate-50 border border-slate-200 rounded-lg px-2 text-xs text-slate-800 font-medium"
            >
              <option value="on_slide_enter">On Slide Enter</option>
              <option value="on_click">On Click (Presentation)</option>
              <option value="with_previous">With Previous (Simultaneous)</option>
              <option value="after_previous">After Previous (Sequenced)</option>
              <option value="on_hover">On Hover</option>
              <option value="hook">Triggered by Hook / Chain</option>
            </select>
          </div>

          {/* Bézier Easing Preset */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">
              Bézier Easing Curve
            </label>
            <select
              value={bezierCurveId}
              onChange={(e) => setBezierCurveId(e.target.value)}
              className="w-full h-8 bg-slate-50 border border-slate-200 rounded-lg px-2 text-xs text-slate-800 font-medium"
            >
              {BEZIER_EASING_PRESETS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sliders: Duration & Delay */}
        <div className="grid grid-cols-2 gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 font-medium">Duration</span>
              <span className="font-mono text-slate-900 font-bold">{duration}s</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="3.0"
              step="0.05"
              value={duration}
              onChange={(e) => setDuration(parseFloat(e.target.value))}
              className="w-full accent-emerald-700 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600 font-medium">Pre-Delay</span>
              <span className="font-mono text-slate-900 font-bold">{delay}s</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="3.0"
              step="0.05"
              value={delay}
              onChange={(e) => setDelay(parseFloat(e.target.value))}
              className="w-full accent-emerald-700 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Footer Actions: Live Preview Button & Apply */}
      <div className="h-12 bg-slate-100/90 border-t border-slate-200 px-3.5 flex items-center justify-between shrink-0">
        <button
          onClick={handlePreview}
          disabled={!selectedElementId || isPreviewing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-200/70 border border-slate-300 text-slate-800 text-xs font-semibold transition disabled:opacity-40 cursor-pointer shadow-2xs"
          title="Play live preview on active canvas element"
        >
          <Play className="size-3 text-emerald-700" fill="currentColor" />
          <span>{isPreviewing ? 'Playing...' : '▶ Preview on Canvas'}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg hover:bg-slate-200/80 text-slate-600 text-xs font-semibold transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-beautiful-sm cursor-pointer border border-emerald-900/60"
          >
            <Check className="size-3.5" />
            <span>Apply Preset</span>
          </button>
        </div>
      </div>
    </div>
  );
};

