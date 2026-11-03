import React, { useState, useRef } from 'react';
import { useDocumentStore } from '../../store/useDocumentStore';
import {
  TextElement,
  ShapeElement,
  IconElement,
  ImageElement,
  MediaElement,
  FrameElement,
  InteractiveInputElement,
  TableElement,
  TableAlignment,
  TableThemeType,
  TableSummaryOperation,
  ScrollDirection,
  SlideTransitionType,
  UniversalTriggerEvent,
  UniversalActionType,
  InteractiveHook,
  AnimationTimingMode,
  ActionChainStep,
  SubAction,
  SingleCondition,
  CompoundCondition,
  GradientConfig,
  LayerBlendMode,
  StrokeStyleType,
} from '../../types/schema';
import {
  Sliders,
  Zap,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  Plus,
  Edit2,
  Check,
  ChevronUp,
  ChevronLeft,
  PanelRightClose,
  Play,
  Sparkles,
  Split,
  Clock,
  Layers,
  Palette,
  Maximize2,
  Atom,
  Lock,
  Table as TableIcon,
  Sigma,
  Upload,
  Download,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Minus,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { TABLE_THEME_PRESETS, exportCsv, parseCsv } from '../../utils/tableFormulaEvaluator';
import {
  playElementAnimation,
  playSlideTransitionPreview,
  BEZIER_EASING_PRESETS,
  ANIMATION_PRESETS_CATALOG,
} from '../../utils/animationEngine';
import { AnimationPresetModal } from '../dialogs/AnimationPresetModal';
import { ConditionBuilderModal } from '../dialogs/ConditionBuilderModal';
import { MovableRegexLibraryDialog } from '../dialogs/MovableRegexLibraryDialog';

const CVSU_GRADIENT_PRESETS: { name: string; gradient: GradientConfig }[] = [
  { name: 'CvSU Emerald', gradient: { type: 'linear', angle: 135, startColor: '#064e3b', endColor: '#047857' } },
  { name: 'CvSU Gold', gradient: { type: 'linear', angle: 135, startColor: '#92400e', endColor: '#f59e0b' } },
  { name: 'Deep Slate', gradient: { type: 'linear', angle: 135, startColor: '#0f172a', endColor: '#334155' } },
  { name: 'Ocean Cyan', gradient: { type: 'linear', angle: 135, startColor: '#0e7490', endColor: '#06b6d4' } },
  { name: 'Amber Sunset', gradient: { type: 'linear', angle: 135, startColor: '#78350f', endColor: '#d97706' } },
  { name: 'Crimson Rose', gradient: { type: 'linear', angle: 135, startColor: '#881337', endColor: '#e11d48' } },
];

type InspectorTab = 'style' | 'animations' | 'hooks';

export const PropertyInspector: React.FC = () => {
  const {
    document,
    activeSlideId,
    selectedElementIds,
    updateElement,
    deleteSelectedElements,
    duplicateSelectedElements,
    bringElementForward,
    sendElementBackward,
    updateSlideBackground,
    updateSlideGradient,
    updateSlide,
    updateSlideTransition,
    updateSlideNotes,
    openFrameEditor,
    addAnimation,
    updateAnimation,
    removeAnimation,
    addHook,
    updateHook,
    removeHook,
    executeHook,
    setVariable,
    runtimeVariables,
    isInspectorCollapsed,
    setInspectorCollapsed,
    inspectorWidth,
    setInspectorWidth,
  } = useDocumentStore();

  const [activeTab, setActiveTab] = useState<InspectorTab>('style');
  const [editingHookId, setEditingHookId] = useState<string | null>(null);
  const [isAnimModalOpen, setIsAnimModalOpen] = useState<boolean>(false);
  const [isConditionModalOpen, setIsConditionModalOpen] = useState<boolean>(false);
  const [targetHookForCondition, setTargetHookForCondition] = useState<InteractiveHook | null>(null);
  const [isRegexModalOpen, setIsRegexModalOpen] = useState<boolean>(false);

  // Resize drag handle state
  const isDraggingResizeRef = useRef(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(inspectorWidth);

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingResizeRef.current = true;
    startXRef.current = e.clientX;
    startWidthRef.current = inspectorWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isDraggingResizeRef.current) return;
      // Moving mouse left increases inspector width; moving right decreases it
      const deltaX = startXRef.current - moveEvent.clientX;
      const newWidth = startWidthRef.current + deltaX;
      if (newWidth < 200) {
        setInspectorCollapsed(true);
      } else {
        setInspectorCollapsed(false);
        setInspectorWidth(Math.max(240, Math.min(500, newWidth)));
      }
    };

    const handleMouseUp = () => {
      isDraggingResizeRef.current = false;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const bgRafRef = useRef<number | null>(null);
  const handleThrottledBgChange = (slideId: string, color: string) => {
    if (bgRafRef.current) cancelAnimationFrame(bgRafRef.current);
    bgRafRef.current = requestAnimationFrame(() => {
      updateSlideBackground(slideId, color);
    });
  };

  const handlePreviewSlideTransition = () => {
    const viewportEl = window.document.getElementById('slide-viewport');
    if (viewportEl && activeSlide && activeSlide.transition?.type !== 'none') {
      playSlideTransitionPreview(viewportEl, activeSlide.transition);
    }
  };

  const activeSlide = document.slides.find((s) => s.id === activeSlideId);
  const selectedElement = activeSlide?.elements.find((el) =>
    selectedElementIds.includes(el.id)
  );

  // 1. Collapsed rail mode
  if (isInspectorCollapsed) {
    return (
      <aside className="w-12 bg-white border-l border-slate-200 flex flex-col shrink-0 items-center py-3 select-none justify-between transition-all duration-200 z-10 shadow-xs relative">
        <div className="flex flex-col items-center gap-2.5 w-full">
          {/* Expand Button */}
          <button
            onClick={() => setInspectorCollapsed(false)}
            title="Expand Inspector (Ctrl+])"
            className="size-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-emerald-800 hover:bg-emerald-50 transition border border-transparent hover:border-emerald-200 cursor-pointer"
          >
            <ChevronLeft className="size-4" />
          </button>

          <div className="w-6 h-px bg-slate-200 my-0.5" />

          {/* Quick tab switches */}
          <button
            onClick={() => {
              setActiveTab('style');
              setInspectorCollapsed(false);
            }}
            title={selectedElement ? 'Style & Geometry (Click to expand)' : 'Slide Properties (Click to expand)'}
            className={cn(
              'size-8 rounded-lg flex items-center justify-center transition cursor-pointer',
              activeTab === 'style' && selectedElement
                ? 'bg-emerald-100 text-emerald-800 font-bold shadow-2xs'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
            )}
          >
            <Sliders className="size-4" />
          </button>

          {selectedElement && (
            <>
              <button
                onClick={() => {
                  setActiveTab('animations');
                  setInspectorCollapsed(false);
                }}
                title={`Keyframe Animations (${selectedElement.animations.length})`}
                className={cn(
                  'size-8 rounded-lg flex items-center justify-center transition cursor-pointer relative',
                  activeTab === 'animations'
                    ? 'bg-emerald-100 text-emerald-800 font-bold shadow-2xs'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                )}
              >
                <Sparkles className="size-4" />
                {selectedElement.animations.length > 0 && (
                  <span className="absolute -top-1 -right-1 size-3.5 bg-emerald-700 text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                    {selectedElement.animations.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  setActiveTab('hooks');
                  setInspectorCollapsed(false);
                }}
                title={`Triggers & Hooks (${selectedElement.interactiveHooks.length})`}
                className={cn(
                  'size-8 rounded-lg flex items-center justify-center transition cursor-pointer relative',
                  activeTab === 'hooks'
                    ? 'bg-amber-100 text-amber-800 font-bold shadow-2xs'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                )}
              >
                <Zap className="size-4" />
                {selectedElement.interactiveHooks.length > 0 && (
                  <span className="absolute -top-1 -right-1 size-3.5 bg-amber-600 text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                    {selectedElement.interactiveHooks.length}
                  </span>
                )}
              </button>
            </>
          )}
        </div>

        {/* Vertical Rail Title */}
        <div className="py-2 text-[10px] font-semibold text-slate-400 rotate-180 uppercase tracking-widest [writing-mode:vertical-rl]">
          Inspector
        </div>
      </aside>
    );
  }

  // 2. If no element is selected, display Slide Properties
  if (!selectedElement) {
    if (!activeSlide) return null;

    return (
      <aside
        style={{ width: `${inspectorWidth}px` }}
        className="bg-white border-l border-slate-200 flex flex-col shrink-0 text-slate-700 text-xs select-none overflow-y-auto p-4 space-y-5 relative transition-all duration-75"
      >
        {/* Left Resize Drag Handle */}
        <div
          onMouseDown={handleResizeMouseDown}
          onDoubleClick={() => setInspectorWidth(320)}
          title="Drag left/right to resize inspector (Double-click to reset to 320px)"
          className="absolute left-0 top-0 bottom-0 w-1.5 -ml-0.5 cursor-ew-resize hover:bg-emerald-500/80 active:bg-emerald-600 transition-colors z-20 group"
        >
          <div className="w-full h-full opacity-0 group-hover:opacity-100 bg-emerald-500 flex items-center justify-center" />
        </div>

        {/* Header with Title and Window Actions */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <Sliders className="size-4 text-emerald-700" />
              <span>Slide Properties</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Canvas styling and transitions</p>
          </div>

          <div className="flex items-center gap-1">
            {/* Quick Width Toggle: Compact (240px) vs Standard (320px) */}
            <button
              onClick={() => setInspectorWidth(inspectorWidth === 240 ? 320 : 240)}
              title={inspectorWidth === 240 ? "Switch to Standard Width (320px)" : "Switch to Compact Width (240px)"}
              className="px-1.5 py-0.5 text-[10px] font-mono text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded border border-slate-200 cursor-pointer"
            >
              {inspectorWidth}px
            </button>

            {/* Collapse Button */}
            <button
              onClick={() => setInspectorCollapsed(true)}
              title="Collapse Inspector (Ctrl+])"
              className="size-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
            >
              <PanelRightClose className="size-4" />
            </button>
          </div>
        </div>

        {/* Slide Title */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-600">Slide Title</label>
          <input
            type="text"
            value={activeSlide.title}
            onChange={(e) => updateSlide(activeSlide.id, { title: e.target.value })}
            className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-slate-800 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition"
          />
        </div>

        {/* Slide Background Fill (Solid vs Gradient) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5">
              <Palette className="size-3.5 text-emerald-700" />
              <span>Slide Background</span>
            </label>
            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[10px] font-medium">
              <button
                type="button"
                onClick={() => updateSlideGradient(activeSlide.id, undefined)}
                className={cn(
                  'px-2 py-0.5 rounded transition',
                  !activeSlide.backgroundGradient
                    ? 'bg-white shadow-xs text-slate-800 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                )}
              >
                Solid
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!activeSlide.backgroundGradient) {
                    updateSlideGradient(activeSlide.id, {
                      type: 'linear',
                      angle: 135,
                      startColor: '#064e3b',
                      endColor: '#047857',
                    });
                  }
                }}
                className={cn(
                  'px-2 py-0.5 rounded transition',
                  activeSlide.backgroundGradient
                    ? 'bg-emerald-700 text-white font-semibold shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                )}
              >
                Gradient
              </button>
            </div>
          </div>

          {!activeSlide.backgroundGradient ? (
            <div className="space-y-2 bg-slate-50/70 p-2.5 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={activeSlide.backgroundColor || '#ffffff'}
                  onChange={(e) => handleThrottledBgChange(activeSlide.id, e.target.value)}
                  className="size-8 rounded-lg border border-slate-300 cursor-pointer bg-transparent"
                />
                <span className="font-mono text-slate-700 text-xs">{activeSlide.backgroundColor}</span>
              </div>

              {/* Quick Color Swatches */}
              <div className="flex items-center gap-1.5 pt-1">
                {['#ffffff', '#f8fafc', '#f1f5f9', '#e0f2fe', '#ecfdf5', '#fffbeb', '#0f172a'].map((color) => (
                  <button
                    key={color}
                    onClick={() => handleThrottledBgChange(activeSlide.id, color)}
                    style={{ backgroundColor: color }}
                    className={cn(
                      'size-6 rounded-md border transition hover:scale-110',
                      activeSlide.backgroundColor === color
                        ? 'border-emerald-600 ring-2 ring-emerald-500/40'
                        : 'border-slate-300'
                    )}
                    title={color}
                    aria-label={`Select ${color}`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 bg-slate-50/80 p-2.5 rounded-xl border border-slate-200">
              {/* Type Switcher */}
              <div className="flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-500 font-medium">Gradient Type</span>
                <div className="flex bg-slate-200/80 p-0.5 rounded-md text-[10px] font-medium">
                  <button
                    type="button"
                    onClick={() =>
                      updateSlideGradient(activeSlide.id, {
                        ...activeSlide.backgroundGradient!,
                        type: 'linear',
                      })
                    }
                    className={cn(
                      'px-2 py-0.5 rounded transition',
                      activeSlide.backgroundGradient.type === 'linear'
                        ? 'bg-white text-slate-800 shadow-xs font-semibold'
                        : 'text-slate-600'
                    )}
                  >
                    Linear
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSlideGradient(activeSlide.id, {
                        ...activeSlide.backgroundGradient!,
                        type: 'radial',
                      })
                    }
                    className={cn(
                      'px-2 py-0.5 rounded transition',
                      activeSlide.backgroundGradient.type === 'radial'
                        ? 'bg-white text-slate-800 shadow-xs font-semibold'
                        : 'text-slate-600'
                    )}
                  >
                    Radial
                  </button>
                </div>
              </div>

              {/* Angle Slider (if Linear) */}
              {activeSlide.backgroundGradient.type === 'linear' && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                    <span>Angle</span>
                    <span className="font-mono">{activeSlide.backgroundGradient.angle}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="5"
                    value={activeSlide.backgroundGradient.angle}
                    onChange={(e) =>
                      updateSlideGradient(activeSlide.id, {
                        ...activeSlide.backgroundGradient!,
                        angle: Number(e.target.value),
                      })
                    }
                    className="w-full accent-emerald-700 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                  />
                </div>
              )}

              {/* Start & End Color Pickers */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[10px] text-slate-500 block mb-1">Start Color</span>
                  <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200">
                    <input
                      type="color"
                      value={activeSlide.backgroundGradient.startColor}
                      onChange={(e) =>
                        updateSlideGradient(activeSlide.id, {
                          ...activeSlide.backgroundGradient!,
                          startColor: e.target.value,
                        })
                      }
                      className="size-6 rounded border border-slate-300 cursor-pointer bg-transparent"
                    />
                    <span className="text-[10px] font-mono text-slate-600 truncate">
                      {activeSlide.backgroundGradient.startColor}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block mb-1">End Color</span>
                  <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200">
                    <input
                      type="color"
                      value={activeSlide.backgroundGradient.endColor}
                      onChange={(e) =>
                        updateSlideGradient(activeSlide.id, {
                          ...activeSlide.backgroundGradient!,
                          endColor: e.target.value,
                        })
                      }
                      className="size-6 rounded border border-slate-300 cursor-pointer bg-transparent"
                    />
                    <span className="text-[10px] font-mono text-slate-600 truncate">
                      {activeSlide.backgroundGradient.endColor}
                    </span>
                  </div>
                </div>
              </div>

              {/* Academic Gradient Presets */}
              <div className="space-y-1.5 pt-1 border-t border-slate-200/60">
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Academic Presets
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {CVSU_GRADIENT_PRESETS.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => updateSlideGradient(activeSlide.id, { ...p.gradient })}
                      style={{
                        background: `linear-gradient(${p.gradient.angle}deg, ${p.gradient.startColor}, ${p.gradient.endColor})`,
                      }}
                      className="h-6 rounded-md border border-white/40 shadow-xs hover:scale-105 transition text-[9px] font-semibold text-white flex items-center justify-center drop-shadow-sm px-1 truncate"
                      title={p.name}
                    >
                      {p.name.replace('CvSU ', '')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Slide Transition Engine */}
        <div className="space-y-3 pt-2 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-emerald-700" />
              <span>Slide Transition</span>
            </label>
            <span className="text-[9px] font-mono text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
              Bézier / GSAP
            </span>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-slate-500 font-medium">Transition Effect</label>
            <select
              value={activeSlide.transition.type}
              onChange={(e) =>
                updateSlideTransition(activeSlide.id, {
                  ...activeSlide.transition,
                  type: e.target.value as SlideTransitionType,
                })
              }
              className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 capitalize focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
            >
              {['none', 'fade', 'slide_left', 'slide_right', 'slide_up', 'slide_down', 'zoom', 'flip'].map((t) => (
                <option key={t} value={t}>
                  {t.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          {activeSlide.transition.type !== 'none' && (
            <>
              {/* Bézier Easing Preset */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-slate-500 font-medium">Bézier Easing Curve</label>
                </div>
                <select
                  value={
                    BEZIER_EASING_PRESETS.find(
                      (b) => b.curve === activeSlide.transition.bezierCurve
                    )?.id || 'ease_out_smooth'
                  }
                  onChange={(e) => {
                    const preset = BEZIER_EASING_PRESETS.find((b) => b.id === e.target.value);
                    if (preset) {
                      updateSlideTransition(activeSlide.id, {
                        ...activeSlide.transition,
                        bezierCurve: preset.curve,
                        timingFunction: preset.id === 'linear' ? 'linear' : 'cubic-bezier',
                      });
                    }
                  }}
                  className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 text-xs focus:border-emerald-600"
                >
                  {BEZIER_EASING_PRESETS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Duration Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span className="font-medium">Duration</span>
                  <span className="font-mono text-slate-800 font-bold">
                    {activeSlide.transition.duration ?? 0.6}s
                  </span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="2.0"
                  step="0.1"
                  value={activeSlide.transition.duration ?? 0.6}
                  onChange={(e) =>
                    updateSlideTransition(activeSlide.id, {
                      ...activeSlide.transition,
                      duration: Number(e.target.value),
                    })
                  }
                  className="w-full accent-emerald-800 cursor-pointer"
                />
              </div>

              {/* Preview Transition Button */}
              <button
                type="button"
                onClick={handlePreviewSlideTransition}
                className="w-full py-1.5 bg-emerald-800 hover:bg-emerald-700 active:scale-[0.99] text-white rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold shadow-2xs transition cursor-pointer"
                title="Preview transition on slide viewport"
              >
                <Play className="size-3.5 fill-white" />
                <span>Preview Transition</span>
              </button>
            </>
          )}
        </div>

        {/* Presenter Speaker Notes */}
        <div className="space-y-2 pt-2 border-t border-slate-200">
          <label className="text-[11px] font-semibold text-slate-600">
            Speaker Notes (Presenter View)
          </label>
          <textarea
            value={activeSlide.notes || ''}
            onChange={(e) => updateSlideNotes(activeSlide.id, e.target.value)}
            rows={5}
            placeholder="Notes visible in Presenter Console during live presentation..."
            className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 text-xs focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 resize-none leading-relaxed"
          />
        </div>
      </aside>
    );
  }

  // ELEMENT PROPERTIES: Multi-tab layout
  return (
    <aside
      style={{ width: `${inspectorWidth}px` }}
      className="bg-white border-l border-slate-200 flex flex-col shrink-0 text-slate-700 text-xs select-none overflow-hidden relative transition-all duration-75"
    >
      {/* Left Resize Drag Handle */}
      <div
        onMouseDown={handleResizeMouseDown}
        onDoubleClick={() => setInspectorWidth(320)}
        title="Drag left/right to resize inspector (Double-click to reset to 320px)"
        className="absolute left-0 top-0 bottom-0 w-1.5 -ml-0.5 cursor-ew-resize hover:bg-emerald-500/80 active:bg-emerald-600 transition-colors z-20 group"
      >
        <div className="w-full h-full opacity-0 group-hover:opacity-100 bg-emerald-500 flex items-center justify-center" />
      </div>

      {/* Element Header with Click-to-Rename */}
      <div className="p-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/50">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[10px] font-mono font-bold text-emerald-900 bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.2 rounded uppercase tracking-wider">
              {selectedElement.type}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              [X: {Math.round(selectedElement.x)}, Y: {Math.round(selectedElement.y)}]
            </span>
          </div>

          {selectedElementIds.length > 1 ? (
            <div className="font-semibold text-slate-800 text-xs py-0.5">
              {selectedElementIds.length} elements selected
            </div>
          ) : (
            <div className="relative group flex items-center">
              <input
                type="text"
                value={selectedElement.name}
                onChange={(e) => updateElement(selectedElement.id, { name: e.target.value })}
                placeholder="Name this element..."
                className="w-full font-bold text-slate-900 text-xs bg-white hover:bg-slate-100/70 focus:bg-white border border-slate-200 hover:border-slate-300 focus:border-emerald-600 rounded px-2 py-1 transition outline-none pr-6 truncate shadow-2xs"
                title="Click to rename element"
              />
              <Edit2 className="size-3 text-slate-400 absolute right-2 pointer-events-none group-hover:text-emerald-700 transition" />
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Quick Width Toggle: Compact (240px) vs Standard (320px) */}
          <button
            onClick={() => setInspectorWidth(inspectorWidth === 240 ? 320 : 240)}
            title={inspectorWidth === 240 ? "Switch to Standard Width (320px)" : "Switch to Compact Width (240px)"}
            className="px-1.5 py-0.5 text-[10px] font-mono text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded border border-slate-200 cursor-pointer"
          >
            {inspectorWidth}px
          </button>
          <button
            onClick={() => duplicateSelectedElements()}
            className="size-7 rounded-lg flex items-center justify-center hover:bg-slate-200/70 text-slate-600 hover:text-emerald-800 transition cursor-pointer"
            title="Duplicate Element (Ctrl+D)"
            aria-label="Duplicate Element"
          >
            <Copy className="size-3.5" />
          </button>
          <button
            onClick={() => deleteSelectedElements()}
            className="size-7 rounded-lg flex items-center justify-center hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition cursor-pointer"
            title="Delete Element (Del / Backspace)"
            aria-label="Delete Element"
          >
            <Trash2 className="size-3.5" />
          </button>
          {/* Collapse Button */}
          <button
            onClick={() => setInspectorCollapsed(true)}
            title="Collapse Inspector (Ctrl+])"
            className="size-7 rounded-lg flex items-center justify-center hover:bg-slate-200/70 text-slate-500 hover:text-slate-800 transition cursor-pointer"
          >
            <PanelRightClose className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Tabs Strip */}
      <div className="flex items-center border-b border-slate-200 bg-slate-50 px-2 text-xs">
        <button
          onClick={() => setActiveTab('style')}
          className={cn(
            'flex-1 py-2 text-center font-medium border-b-2 transition cursor-pointer',
            activeTab === 'style'
              ? 'text-emerald-950 border-emerald-700 font-semibold bg-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 border-transparent'
          )}
        >
          Style & Layout
        </button>
        <button
          onClick={() => setActiveTab('animations')}
          className={cn(
            'flex-1 py-2 text-center font-medium border-b-2 transition cursor-pointer',
            activeTab === 'animations'
              ? 'text-emerald-950 border-emerald-700 font-semibold bg-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 border-transparent'
          )}
        >
          Animations ({selectedElement.animations.length})
        </button>
        <button
          onClick={() => setActiveTab('hooks')}
          className={cn(
            'flex-1 py-2 text-center font-medium border-b-2 transition cursor-pointer',
            activeTab === 'hooks'
              ? 'text-emerald-950 border-emerald-700 font-semibold bg-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 border-transparent'
          )}
        >
          Triggers ({selectedElement.interactiveHooks.length})
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {activeTab === 'style' && (
          <>
            {/* Position & Size */}
            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider font-mono">
                Transform Coordinates
              </span>
              <div className="grid grid-cols-2 gap-2 tabular-nums">
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-slate-400 text-[11px] font-medium">X</span>
                  <input
                    type="number"
                    value={selectedElement.x}
                    onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
                    className="w-16 bg-transparent text-right text-slate-800 text-xs font-mono font-medium"
                  />
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-slate-400 text-[11px] font-medium">Y</span>
                  <input
                    type="number"
                    value={selectedElement.y}
                    onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
                    className="w-16 bg-transparent text-right text-slate-800 text-xs font-mono font-medium"
                  />
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-slate-400 text-[11px] font-medium">Width</span>
                  <input
                    type="number"
                    value={selectedElement.width}
                    onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })}
                    className="w-16 bg-transparent text-right text-slate-800 text-xs font-mono font-medium"
                  />
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-slate-400 text-[11px] font-medium">Height</span>
                  <input
                    type="number"
                    value={selectedElement.height}
                    onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })}
                    className="w-16 bg-transparent text-right text-slate-800 text-xs font-mono font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Opacity & Layer Blending */}
            <div className="space-y-2.5 border-t border-slate-200 pt-3">
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider font-mono">
                Appearance & Blending
              </span>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Opacity</span>
                  <span className="font-mono text-slate-800 font-semibold">
                    {Math.round((selectedElement.opacity ?? 1) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={selectedElement.opacity ?? 1}
                  onChange={(e) => updateElement(selectedElement.id, { opacity: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-700 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-500 font-medium">Blend Mode</span>
                  <select
                    value={selectedElement.blendMode || 'normal'}
                    onChange={(e) =>
                      updateElement(selectedElement.id, { blendMode: e.target.value as LayerBlendMode })
                    }
                    className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-slate-800 text-xs font-medium capitalize focus:border-emerald-600"
                  >
                    <option value="normal">Normal</option>
                    <option value="multiply">Multiply</option>
                    <option value="screen">Screen</option>
                    <option value="overlay">Overlay</option>
                    <option value="darken">Darken</option>
                    <option value="lighten">Lighten</option>
                    <option value="color-dodge">Color Dodge</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Layer Order & Visibility */}
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider font-mono">
                Layer Arrangement
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => bringElementForward(selectedElement.id)}
                  className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-center gap-1.5 text-xs text-slate-700 font-medium transition"
                >
                  <ArrowUp className="size-3" /> Up
                </button>
                <button
                  onClick={() => sendElementBackward(selectedElement.id)}
                  className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-center gap-1.5 text-xs text-slate-700 font-medium transition"
                >
                  <ArrowDown className="size-3" /> Down
                </button>
                <button
                  onClick={() => updateElement(selectedElement.id, { isHidden: !selectedElement.isHidden })}
                  className={cn(
                    'px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs transition border',
                    selectedElement.isHidden
                      ? 'bg-rose-50 text-rose-700 border-rose-300'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  )}
                  title="Toggle Visibility"
                  aria-label="Toggle Visibility"
                >
                  {selectedElement.isHidden ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
            </div>

            {/* Text Typography */}
            {selectedElement.type === 'text' && (
              <div className="space-y-3 border-t border-slate-200 pt-3">
                <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider font-mono">
                  Typography
                </span>
                <textarea
                  value={(selectedElement as TextElement).content}
                  onChange={(e) => updateElement(selectedElement.id, { content: e.target.value })}
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-800 text-xs focus:bg-white focus:border-cyan-500 leading-relaxed"
                />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-500">Size (px)</span>
                    <input
                      type="number"
                      value={(selectedElement as TextElement).fontSize}
                      onChange={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-800 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500">Color</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={(selectedElement as TextElement).textColor || '#0f172a'}
                        onChange={(e) => updateElement(selectedElement.id, { textColor: e.target.value })}
                        className="size-7 rounded-lg border border-slate-300 bg-transparent cursor-pointer"
                      />
                      <span className="font-mono text-slate-600 text-xs">{(selectedElement as TextElement).textColor}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Shape Properties */}
            {selectedElement.type === 'shape' && (() => {
              const shapeEl = selectedElement as ShapeElement;
              const isGradient = shapeEl.fillType === 'gradient' && shapeEl.gradient;
              const currentStrokeStyle = shapeEl.strokeStyle || 'solid';

              return (
                <div className="space-y-3.5 border-t border-slate-200 pt-3">
                  <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider font-mono">
                    Shape Styling
                  </span>

                  {/* Fill Mode Switcher */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-500 font-medium">Shape Fill</span>
                      <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[10px] font-medium">
                        <button
                          type="button"
                          onClick={() => updateElement(selectedElement.id, { fillType: 'solid' })}
                          className={cn(
                            'px-2 py-0.5 rounded transition',
                            !isGradient
                              ? 'bg-white shadow-xs text-slate-800 font-semibold'
                              : 'text-slate-500 hover:text-slate-800'
                          )}
                        >
                          Solid
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateElement(selectedElement.id, {
                              fillType: 'gradient',
                              gradient: shapeEl.gradient || {
                                type: 'linear',
                                angle: 135,
                                startColor: shapeEl.fillColor || '#064e3b',
                                endColor: '#047857',
                              },
                            })
                          }
                          className={cn(
                            'px-2 py-0.5 rounded transition',
                            isGradient
                              ? 'bg-emerald-700 text-white font-semibold shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                          )}
                        >
                          Gradient
                        </button>
                      </div>
                    </div>

                    {!isGradient ? (
                      <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                        <input
                          type="color"
                          value={shapeEl.fillColor || '#047857'}
                          onChange={(e) => updateElement(selectedElement.id, { fillColor: e.target.value })}
                          className="size-7 rounded-lg border border-slate-300 bg-transparent cursor-pointer"
                        />
                        <span className="font-mono text-slate-700 text-xs">{shapeEl.fillColor || '#047857'}</span>
                      </div>
                    ) : (
                      <div className="space-y-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[10px] text-slate-500 font-medium">Type</span>
                          <div className="flex bg-slate-200/80 p-0.5 rounded-md text-[10px] font-medium">
                            <button
                              type="button"
                              onClick={() =>
                                updateElement(selectedElement.id, {
                                  gradient: { ...shapeEl.gradient!, type: 'linear' },
                                })
                              }
                              className={cn(
                                'px-2 py-0.5 rounded transition',
                                shapeEl.gradient?.type === 'linear'
                                  ? 'bg-white text-slate-800 shadow-xs font-semibold'
                                  : 'text-slate-600'
                              )}
                            >
                              Linear
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateElement(selectedElement.id, {
                                  gradient: { ...shapeEl.gradient!, type: 'radial' },
                                })
                              }
                              className={cn(
                                'px-2 py-0.5 rounded transition',
                                shapeEl.gradient?.type === 'radial'
                                  ? 'bg-white text-slate-800 shadow-xs font-semibold'
                                  : 'text-slate-600'
                              )}
                            >
                              Radial
                            </button>
                          </div>
                        </div>

                        {shapeEl.gradient?.type === 'linear' && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                              <span>Angle</span>
                              <span className="font-mono">{shapeEl.gradient.angle}°</span>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="360"
                              step="5"
                              value={shapeEl.gradient.angle}
                              onChange={(e) =>
                                updateElement(selectedElement.id, {
                                  gradient: { ...shapeEl.gradient!, angle: Number(e.target.value) },
                                })
                              }
                              className="w-full accent-emerald-700 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                            />
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div>
                            <span className="text-[10px] text-slate-500 block mb-1">Start Color</span>
                            <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200">
                              <input
                                type="color"
                                value={shapeEl.gradient?.startColor || '#064e3b'}
                                onChange={(e) =>
                                  updateElement(selectedElement.id, {
                                    gradient: { ...shapeEl.gradient!, startColor: e.target.value },
                                  })
                                }
                                className="size-6 rounded border border-slate-300 cursor-pointer bg-transparent"
                              />
                              <span className="text-[10px] font-mono text-slate-600 truncate">
                                {shapeEl.gradient?.startColor}
                              </span>
                            </div>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block mb-1">End Color</span>
                            <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200">
                              <input
                                type="color"
                                value={shapeEl.gradient?.endColor || '#047857'}
                                onChange={(e) =>
                                  updateElement(selectedElement.id, {
                                    gradient: { ...shapeEl.gradient!, endColor: e.target.value },
                                  })
                                }
                                className="size-6 rounded border border-slate-300 cursor-pointer bg-transparent"
                              />
                              <span className="text-[10px] font-mono text-slate-600 truncate">
                                {shapeEl.gradient?.endColor}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5 pt-1 border-t border-slate-200/60">
                          <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider">
                            Presets
                          </span>
                          <div className="grid grid-cols-3 gap-1">
                            {CVSU_GRADIENT_PRESETS.map((p) => (
                              <button
                                key={p.name}
                                type="button"
                                onClick={() =>
                                  updateElement(selectedElement.id, {
                                    fillType: 'gradient',
                                    gradient: { ...p.gradient },
                                  })
                                }
                                style={{
                                  background: `linear-gradient(${p.gradient.angle}deg, ${p.gradient.startColor}, ${p.gradient.endColor})`,
                                }}
                                className="h-5 rounded border border-white/40 shadow-xs hover:scale-105 transition text-[8px] font-semibold text-white flex items-center justify-center drop-shadow-sm px-1 truncate"
                                title={p.name}
                              >
                                {p.name.replace('CvSU ', '')}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Stroke Styling */}
                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <span className="text-[10px] text-slate-500 font-medium block">Stroke & Border</span>

                    {/* Pattern Switcher */}
                    <div className="grid grid-cols-4 gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[10px] font-medium">
                      {(['solid', 'dashed', 'dotted', 'none'] as StrokeStyleType[]).map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => updateElement(selectedElement.id, { strokeStyle: style })}
                          className={cn(
                            'py-1 rounded capitalize transition text-center',
                            currentStrokeStyle === style
                              ? 'bg-white shadow-xs text-emerald-800 font-semibold'
                              : 'text-slate-600 hover:text-slate-900'
                          )}
                        >
                          {style}
                        </button>
                      ))}
                    </div>

                    {currentStrokeStyle !== 'none' && (
                      <div className="space-y-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                        {/* Stroke Width */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                            <span>Stroke Width</span>
                            <span className="font-mono text-slate-800 font-semibold">{shapeEl.strokeWidth ?? 1}px</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="20"
                            step="1"
                            value={shapeEl.strokeWidth ?? 1}
                            onChange={(e) =>
                              updateElement(selectedElement.id, { strokeWidth: Number(e.target.value) })
                            }
                            className="w-full accent-emerald-700 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                          />
                        </div>

                        {/* Stroke Color */}
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] text-slate-500 font-medium">Stroke Color</span>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="color"
                              value={shapeEl.strokeColor || '#334155'}
                              onChange={(e) => updateElement(selectedElement.id, { strokeColor: e.target.value })}
                              className="size-6 rounded-md border border-slate-300 bg-transparent cursor-pointer"
                            />
                            <span className="font-mono text-slate-700 text-xs">
                              {shapeEl.strokeColor || '#334155'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Corner Radius (for rectangle shapes) */}
                  {(shapeEl.shapeType === 'rectangle' || shapeEl.shapeType === 'rounded_rectangle') && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-200">
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                        <span>Corner Radius</span>
                        <span className="font-mono text-slate-800 font-semibold">{shapeEl.borderRadius ?? 0}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="60"
                        step="2"
                        value={shapeEl.borderRadius ?? 0}
                        onChange={(e) =>
                          updateElement(selectedElement.id, { borderRadius: Number(e.target.value) })
                        }
                        className="w-full accent-emerald-700 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Icon Properties */}
            {selectedElement.type === 'icon' && (() => {
              const iconEl = selectedElement as IconElement;
              const currentStyle = iconEl.iconStyle || 'solid';

              return (
                <div className="space-y-3.5 border-t border-slate-200 pt-3">
                  <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider font-mono">
                    Icon Styling
                  </span>

                  {/* Solid vs Regular Switcher */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-500 font-medium block">Icon Style Variant</span>
                    <div className="grid grid-cols-2 gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => updateElement(selectedElement.id, { iconStyle: 'solid' })}
                        className={cn(
                          'py-1 rounded flex items-center justify-center gap-1.5 transition',
                          currentStyle === 'solid'
                            ? 'bg-emerald-700 text-white font-semibold shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        )}
                      >
                        <span>◼</span> Solid Fill
                      </button>
                      <button
                        type="button"
                        onClick={() => updateElement(selectedElement.id, { iconStyle: 'regular' })}
                        className={cn(
                          'py-1 rounded flex items-center justify-center gap-1.5 transition',
                          currentStyle === 'regular'
                            ? 'bg-emerald-700 text-white font-semibold shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        )}
                      >
                        <span>◻</span> Outline
                      </button>
                    </div>
                  </div>

                  {/* Color Picker & Swatches */}
                  <div className="space-y-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-500 font-medium">Icon Color</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={iconEl.color || '#0284c7'}
                          onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
                          className="size-6 rounded-md border border-slate-300 bg-transparent cursor-pointer"
                        />
                        <span className="font-mono text-slate-700 text-xs">{iconEl.color || '#0284c7'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      {['#047857', '#d97706', '#0284c7', '#1e293b', '#e11d48', '#ffffff'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateElement(selectedElement.id, { color: c })}
                          style={{ backgroundColor: c }}
                          className={cn(
                            'size-5 rounded border transition hover:scale-110',
                            iconEl.color === c ? 'border-emerald-600 ring-2 ring-emerald-500/40' : 'border-slate-300'
                          )}
                          title={c}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Scrollable Frame Properties */}
            {selectedElement.type === 'frame' && (() => {
              const frameEl = selectedElement as FrameElement;

              return (
                <div className="space-y-3.5 border-t border-slate-200 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider font-mono">
                      Scroll Frame Container
                    </span>
                    <span className="text-[9px] font-mono text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      {(frameEl.children || []).length} Children
                    </span>
                  </div>

                  {/* Primary Call to Action: Open Dedicated Frame Editor */}
                  <button
                    type="button"
                    onClick={() => openFrameEditor(frameEl.id)}
                    className="w-full py-2.5 px-3 bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-98 cursor-pointer"
                  >
                    <Maximize2 className="size-4" />
                    <span>Open in Frame Editor</span>
                    <span className="text-emerald-200 font-mono text-xs">↗</span>
                  </button>

                  {/* Scroll Direction */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-500 font-medium block">Scroll Behavior</span>
                    <div className="grid grid-cols-3 gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-medium">
                      {(['vertical', 'horizontal', 'both'] as ScrollDirection[]).map((dir) => (
                        <button
                          key={dir}
                          type="button"
                          onClick={() => updateElement(frameEl.id, { scrollDirection: dir })}
                          className={cn(
                            'py-1 rounded capitalize text-center transition',
                            frameEl.scrollDirection === dir
                              ? 'bg-emerald-700 text-white font-semibold shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          )}
                        >
                          {dir === 'vertical' ? '↕ Vert' : dir === 'horizontal' ? '↔ Horiz' : '⤢ Both'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Virtual Dimensions */}
                  <div className="space-y-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                    <span className="text-[10px] text-slate-500 font-medium block">Virtual Content Canvas</span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-400">Content W</span>
                        <input
                          type="number"
                          value={frameEl.contentWidth}
                          onChange={(e) => updateElement(frameEl.id, { contentWidth: Number(e.target.value) })}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-mono text-slate-800 text-xs mt-0.5"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400">Content H</span>
                        <input
                          type="number"
                          value={frameEl.contentHeight}
                          onChange={(e) => updateElement(frameEl.id, { contentHeight: Number(e.target.value) })}
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-mono text-slate-800 text-xs mt-0.5"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Corner Radius & Border */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                      <span>Corner Radius</span>
                      <span className="font-mono text-slate-800 font-semibold">{frameEl.borderRadius || 0}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="40"
                      value={frameEl.borderRadius || 0}
                      onChange={(e) => updateElement(frameEl.id, { borderRadius: Number(e.target.value) })}
                      className="w-full accent-emerald-700 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              );
            })()}

            {/* Image Element Properties */}
            {selectedElement.type === 'image' && (() => {
              const imgEl = selectedElement as ImageElement;
              const assetMeta = document.assets?.[imgEl.assetId];

              return (
                <div className="space-y-3.5 border-t border-slate-200 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider font-mono">
                      Image Properties
                    </span>
                    {assetMeta && (
                      <span className="text-[9px] font-mono text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        {(assetMeta.sizeBytes / 1024).toFixed(0)} KB
                      </span>
                    )}
                  </div>

                  {/* Asset Info Card */}
                  {assetMeta && (
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between text-slate-600 font-medium truncate">
                        <span className="truncate max-w-[180px]">{assetMeta.originalName}</span>
                        <span className="text-[9px] uppercase px-1 py-0.2 bg-slate-200 text-slate-700 rounded font-mono">
                          {assetMeta.mimeType.split('/')[1] || 'img'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Asset ID: {imgEl.assetId.slice(0, 16)}...
                      </div>
                    </div>
                  )}

                  {/* Object Fit */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-500 font-medium block">Object Fit</span>
                    <div className="grid grid-cols-3 gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-medium">
                      {(['contain', 'cover', 'fill'] as const).map((fit) => (
                        <button
                          key={fit}
                          type="button"
                          onClick={() => updateElement(imgEl.id, { objectFit: fit })}
                          className={cn(
                            'py-1 rounded capitalize text-center transition cursor-pointer',
                            imgEl.objectFit === fit
                              ? 'bg-emerald-700 text-white font-semibold shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          )}
                        >
                          {fit}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Corner Radius */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                      <span>Corner Radius</span>
                      <span className="font-mono text-slate-800 font-semibold">{imgEl.borderRadius || 0}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="48"
                      value={imgEl.borderRadius || 0}
                      onChange={(e) => updateElement(imgEl.id, { borderRadius: Number(e.target.value) })}
                      className="w-full accent-emerald-700 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              );
            })()}

            {/* Media (Video / Audio) Element Properties */}
            {selectedElement.type === 'media' && (() => {
              const mediaEl = selectedElement as MediaElement;
              const assetMeta = document.assets?.[mediaEl.assetId];

              return (
                <div className="space-y-3.5 border-t border-slate-200 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider font-mono">
                      {mediaEl.mediaType === 'video' ? 'Video Player' : 'Audio Player'}
                    </span>
                    {assetMeta && (
                      <span className="text-[9px] font-mono text-cyan-800 bg-cyan-50 px-1.5 py-0.5 rounded border border-cyan-200">
                        {assetMeta.sizeBytes / (1024 * 1024) > 1
                          ? `${(assetMeta.sizeBytes / (1024 * 1024)).toFixed(1)} MB`
                          : `${(assetMeta.sizeBytes / 1024).toFixed(0)} KB`}
                      </span>
                    )}
                  </div>

                  {/* Asset Info Card */}
                  {assetMeta && (
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between text-slate-600 font-medium truncate">
                        <span className="truncate max-w-[180px]">{assetMeta.originalName}</span>
                        <span className="text-[9px] uppercase px-1 py-0.2 bg-slate-200 text-slate-700 rounded font-mono">
                          {assetMeta.mimeType.split('/')[1] || mediaEl.mediaType}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Asset ID: {mediaEl.assetId.slice(0, 16)}...
                      </div>
                    </div>
                  )}

                  {/* Playback Toggles */}
                  <div className="space-y-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                    <span className="text-[10px] text-slate-500 font-medium block">Playback Controls</span>

                    <label className="flex items-center justify-between p-1 hover:bg-white rounded transition cursor-pointer">
                      <span className="text-slate-700 font-medium">Auto-Play</span>
                      <input
                        type="checkbox"
                        checked={mediaEl.autoPlay}
                        onChange={(e) => updateElement(mediaEl.id, { autoPlay: e.target.checked })}
                        className="rounded accent-emerald-700 size-4 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between p-1 hover:bg-white rounded transition cursor-pointer">
                      <span className="text-slate-700 font-medium">Loop Playback</span>
                      <input
                        type="checkbox"
                        checked={mediaEl.loop}
                        onChange={(e) => updateElement(mediaEl.id, { loop: e.target.checked })}
                        className="rounded accent-emerald-700 size-4 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between p-1 hover:bg-white rounded transition cursor-pointer">
                      <span className="text-slate-700 font-medium">Show Native Controls</span>
                      <input
                        type="checkbox"
                        checked={mediaEl.showControls}
                        onChange={(e) => updateElement(mediaEl.id, { showControls: e.target.checked })}
                        className="rounded accent-emerald-700 size-4 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              );
            })()}

            {/* Interactive Element (Regex Input Field, Quiz Card, Action Button) */}
            {selectedElement.type === 'interactive' && (() => {
              const interEl = selectedElement as InteractiveInputElement;

              if (interEl.interactiveKind === 'input_field') {
                const rule = interEl.validationRule || { type: 'regex', expected: '^[a-zA-Z]+$', flags: 'i', shorthand: 'Has letters only' };
                const boundVar = interEl.variableBinding || `input_${interEl.id.slice(0, 6)}`;

                return (
                  <div className="space-y-3.5 border-t border-slate-200 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
                        <Atom className="size-3.5 text-emerald-700" />
                        <span>Regex Input Validator</span>
                      </span>
                      <span className="text-[9px] font-mono text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        {interEl.points || 1} pts
                      </span>
                    </div>

                    {/* Shorthand Meaning Highlight Card */}
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-emerald-800 uppercase tracking-wide">
                          Active Shorthand Rule
                        </span>
                        <code className="text-[10px] font-mono bg-white px-1.5 py-0.5 rounded text-emerald-950 border border-emerald-200">
                          {rule.expected || '.*'}
                        </code>
                      </div>
                      <div className="text-xs font-bold text-emerald-950">
                        "{rule.shorthand || 'Custom Pattern'}"
                      </div>
                      {rule.flags && (
                        <div className="text-[10px] text-emerald-700 font-mono">
                          Flags: <span className="font-bold">/{rule.flags}/</span>
                        </div>
                      )}
                    </div>

                    {/* Primary Button to Open Floating Regex Library Dialog */}
                    <button
                      type="button"
                      onClick={() => setIsRegexModalOpen(true)}
                      className="w-full py-2 px-3 bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-98 cursor-pointer"
                    >
                      <Sparkles className="size-3.5 text-amber-300" />
                      <span>Browse Regex Presets &amp; Builder</span>
                      <span className="text-emerald-200 font-mono text-xs">↗</span>
                    </button>

                    {/* Direct Quick Pattern Edit */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-medium">Pattern String</label>
                      <input
                        type="text"
                        value={rule.expected || ''}
                        onChange={(e) =>
                          updateElement(interEl.id, {
                            validationRule: {
                              ...rule,
                              type: 'regex',
                              expected: e.target.value,
                              shorthand: rule.shorthand || 'Custom Pattern',
                            },
                          })
                        }
                        placeholder="e.g. ^[0-9]+$"
                        className="w-full h-7 bg-white border border-slate-200 rounded px-2 font-mono text-xs text-slate-800"
                      />
                    </div>

                    {/* Placeholder & Variable Binding */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-500 font-medium">Placeholder</label>
                        <input
                          type="text"
                          value={interEl.placeholder || ''}
                          onChange={(e) => updateElement(interEl.id, { placeholder: e.target.value })}
                          className="w-full h-7 bg-white border border-slate-200 rounded px-2 text-xs text-slate-800 mt-0.5"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 font-medium">Variable Binding</label>
                        <input
                          type="text"
                          value={boundVar}
                          onChange={(e) => updateElement(interEl.id, { variableBinding: e.target.value })}
                          className="w-full h-7 bg-white border border-slate-200 rounded px-2 font-mono text-xs text-slate-800 mt-0.5"
                        />
                      </div>
                    </div>

                    {/* Feedback Messages */}
                    <div className="space-y-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                      <span className="text-[10px] text-slate-500 font-medium block">Formative Feedback Prompts</span>
                      <div>
                        <span className="text-[10px] text-emerald-700 font-semibold">On Match (Success Banner):</span>
                        <input
                          type="text"
                          value={interEl.feedbackOnSuccess || ''}
                          onChange={(e) => updateElement(interEl.id, { feedbackOnSuccess: e.target.value })}
                          placeholder="e.g. Correct! Great observation."
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800 mt-0.5"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-rose-700 font-semibold">On Mismatch (Failure Banner):</span>
                        <input
                          type="text"
                          value={interEl.feedbackOnFailure || ''}
                          onChange={(e) => updateElement(interEl.id, { feedbackOnFailure: e.target.value })}
                          placeholder="e.g. Incorrect, review the slide diagram."
                          className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-800 mt-0.5"
                        />
                      </div>
                    </div>

                    {/* Direct Quick Triggers Shortcut */}
                    <div className="space-y-1.5 pt-1 border-t border-slate-100">
                      <span className="text-[10px] text-slate-500 font-semibold block">Direct Trigger Bridges</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            addHook(interEl.id, {
                              id: crypto.randomUUID(),
                              name: 'On Correct (Pass)',
                              trigger: 'input_pass',
                              action: 'show_element',
                            });
                            setActiveTab('hooks');
                          }}
                          className="py-1 px-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-lg text-[10px] font-semibold text-center transition cursor-pointer"
                        >
                          + Hook on Match (Pass)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            addHook(interEl.id, {
                              id: crypto.randomUUID(),
                              name: 'On Wrong (Fail)',
                              trigger: 'input_fail',
                              action: 'play_animation',
                            });
                            setActiveTab('hooks');
                          }}
                          className="py-1 px-2 bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 rounded-lg text-[10px] font-semibold text-center transition cursor-pointer"
                        >
                          + Hook on Fail
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            {/* Table Matrix & Functions Inspector */}
            {selectedElement.type === 'table' && (() => {
              const tableEl = selectedElement as TableElement;
              const summaryRow = tableEl.summaryRow;

              const handleApplyTheme = (themeKey: Exclude<TableThemeType, 'custom'>) => {
                const preset = TABLE_THEME_PRESETS[themeKey];
                updateElement(tableEl.id, {
                  tableTheme: themeKey,
                  headerBgColor: preset.headerBgColor,
                  headerTextColor: preset.headerTextColor,
                  cellBgColor: preset.cellBgColor,
                  cellTextColor: preset.cellTextColor,
                  borderColor: preset.borderColor,
                  zebraStriping: preset.zebraStriping,
                  zebraColor: preset.zebraColor,
                });
              };

              const handleAddRow = (atTop = false) => {
                const newRow = Array.from({ length: tableEl.cols }, () => '');
                const newData = atTop ? [newRow, ...tableEl.data] : [...tableEl.data, newRow];
                updateElement(tableEl.id, {
                  rows: tableEl.rows + 1,
                  data: newData,
                  height: tableEl.height + 40,
                });
              };

              const handleDeleteRow = () => {
                if (tableEl.rows <= 1) return;
                const newData = tableEl.data.slice(0, -1);
                updateElement(tableEl.id, {
                  rows: tableEl.rows - 1,
                  data: newData,
                  height: Math.max(120, tableEl.height - 40),
                });
              };

              const handleAddCol = (atLeft = false) => {
                const newColName = `Col ${tableEl.cols + 1}`;
                const newHeaders = atLeft ? [newColName, ...tableEl.headers] : [...tableEl.headers, newColName];
                const newData = tableEl.data.map((row) => (atLeft ? ['', ...row] : [...row, '']));
                const newOps = tableEl.summaryRow?.operations
                  ? atLeft
                    ? ['none' as const, ...tableEl.summaryRow.operations]
                    : [...tableEl.summaryRow.operations, 'none' as const]
                  : undefined;

                updateElement(tableEl.id, {
                  cols: tableEl.cols + 1,
                  headers: newHeaders,
                  data: newData,
                  width: tableEl.width + 120,
                  ...(newOps && tableEl.summaryRow
                    ? { summaryRow: { ...tableEl.summaryRow, operations: newOps } }
                    : {}),
                });
              };

              const handleDeleteCol = () => {
                if (tableEl.cols <= 1) return;
                const newHeaders = tableEl.headers.slice(0, -1);
                const newData = tableEl.data.map((row) => row.slice(0, -1));
                const newOps = tableEl.summaryRow?.operations
                  ? tableEl.summaryRow.operations.slice(0, -1)
                  : undefined;

                updateElement(tableEl.id, {
                  cols: tableEl.cols - 1,
                  headers: newHeaders,
                  data: newData,
                  width: Math.max(220, tableEl.width - 120),
                  ...(newOps && tableEl.summaryRow
                    ? { summaryRow: { ...tableEl.summaryRow, operations: newOps } }
                    : {}),
                });
              };

              const handleCsvExport = () => {
                const csvStr = exportCsv(tableEl.headers, tableEl.data);
                const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = window.document.createElement('a');
                link.setAttribute('href', url);
                link.setAttribute('download', `${tableEl.name.replace(/\s+/g, '_')}_data.csv`);
                window.document.body.appendChild(link);
                link.click();
                window.document.body.removeChild(link);
                URL.revokeObjectURL(url);
              };

              const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (event) => {
                  const text = event.target?.result as string;
                  if (text) {
                    const { headers, data } = parseCsv(text);
                    updateElement(tableEl.id, {
                      rows: data.length,
                      cols: headers.length,
                      headers,
                      data,
                      summaryRow: {
                        enabled: false,
                        label: 'Total',
                        operations: Array.from({ length: headers.length }, () => 'none' as const),
                      },
                    });
                  }
                };
                reader.readAsText(file);
                e.target.value = '';
              };

              return (
                <div className="space-y-4 pt-3 border-t border-slate-200">
                  {/* Section Title */}
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <TableIcon className="size-3.5 text-emerald-700" />
                      <span>Table Matrix &amp; Functions</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                      {tableEl.cols} Cols &times; {tableEl.rows} Rows
                    </span>
                  </div>

                  {/* 1. Dimension Steppers & Operations */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
                      Matrix Structure
                    </span>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {/* Rows Control */}
                      <div className="p-2 bg-white border border-slate-200 rounded-lg space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                          <span>Rows: {tableEl.rows}</span>
                          <span className="text-[9px] text-slate-400">Horizontal</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                          <button
                            type="button"
                            onClick={() => handleAddRow(false)}
                            className="py-1 px-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded text-[10px] font-semibold flex items-center justify-center gap-0.5 transition cursor-pointer"
                            title="Add Row Below"
                          >
                            <Plus className="size-2.5" /> Row
                          </button>
                          <button
                            type="button"
                            onClick={handleDeleteRow}
                            disabled={tableEl.rows <= 1}
                            className="py-1 px-1 bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-200 rounded text-[10px] font-semibold flex items-center justify-center gap-0.5 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                            title="Delete Last Row"
                          >
                            <Minus className="size-2.5" /> Row
                          </button>
                        </div>
                      </div>

                      {/* Columns Control */}
                      <div className="p-2 bg-white border border-slate-200 rounded-lg space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                          <span>Cols: {tableEl.cols}</span>
                          <span className="text-[9px] text-slate-400">Vertical</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                          <button
                            type="button"
                            onClick={() => handleAddCol(false)}
                            className="py-1 px-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded text-[10px] font-semibold flex items-center justify-center gap-0.5 transition cursor-pointer"
                            title="Add Column Right"
                          >
                            <Plus className="size-2.5" /> Col
                          </button>
                          <button
                            type="button"
                            onClick={handleDeleteCol}
                            disabled={tableEl.cols <= 1}
                            className="py-1 px-1 bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-200 rounded text-[10px] font-semibold flex items-center justify-center gap-0.5 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                            title="Delete Last Column"
                          >
                            <Minus className="size-2.5" /> Col
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2. Academic Theme Presets */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">
                      CvSU Academic Themes
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                      {(
                        [
                          { key: 'cvsu_emerald', name: 'Emerald', bg: '#065f46' },
                          { key: 'modern_slate', name: 'Slate', bg: '#1e293b' },
                          { key: 'clean_indigo', name: 'Indigo', bg: '#4f46e5' },
                          { key: 'vibrant_crimson', name: 'Crimson', bg: '#be123c' },
                          { key: 'minimal_outline', name: 'Minimal', bg: '#e2e8f0' },
                        ] as const
                      ).map((theme) => (
                        <button
                          key={theme.key}
                          type="button"
                          onClick={() => handleApplyTheme(theme.key)}
                          className={cn(
                            'p-1.5 rounded-lg border text-left transition cursor-pointer flex items-center gap-1.5',
                            tableEl.tableTheme === theme.key
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold shadow-2xs ring-1 ring-emerald-500/30'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          )}
                        >
                          <span
                            className="size-3 rounded-full shrink-0 border border-black/10"
                            style={{ backgroundColor: theme.bg }}
                          />
                          <span className="truncate">{theme.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3. Formatting & Colors */}
                  <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-3">
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
                      Color &amp; Border Styling
                    </span>

                    {/* Header Colors */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500">Header Background</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={tableEl.headerBgColor || '#065f46'}
                            onChange={(e) => updateElement(tableEl.id, { headerBgColor: e.target.value })}
                            className="size-7 rounded cursor-pointer border border-slate-300"
                          />
                          <span className="text-[10px] font-mono text-slate-600 truncate">
                            {tableEl.headerBgColor}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500">Header Text</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={tableEl.headerTextColor || '#ffffff'}
                            onChange={(e) => updateElement(tableEl.id, { headerTextColor: e.target.value })}
                            className="size-7 rounded cursor-pointer border border-slate-300"
                          />
                          <span className="text-[10px] font-mono text-slate-600 truncate">
                            {tableEl.headerTextColor || '#ffffff'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Cell Colors */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500">Cell Background</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={tableEl.cellBgColor || '#ffffff'}
                            onChange={(e) => updateElement(tableEl.id, { cellBgColor: e.target.value })}
                            className="size-7 rounded cursor-pointer border border-slate-300"
                          />
                          <span className="text-[10px] font-mono text-slate-600 truncate">
                            {tableEl.cellBgColor || '#ffffff'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500">Cell Text</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={tableEl.cellTextColor || '#0f172a'}
                            onChange={(e) => updateElement(tableEl.id, { cellTextColor: e.target.value })}
                            className="size-7 rounded cursor-pointer border border-slate-300"
                          />
                          <span className="text-[10px] font-mono text-slate-600 truncate">
                            {tableEl.cellTextColor || '#0f172a'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Zebra Striping */}
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={Boolean(tableEl.zebraStriping)}
                            onChange={(e) => updateElement(tableEl.id, { zebraStriping: e.target.checked })}
                            className="accent-emerald-700 rounded cursor-pointer"
                          />
                          <span>Alternating Row Striping</span>
                        </label>
                        {tableEl.zebraStriping && (
                          <input
                            type="color"
                            value={tableEl.zebraColor || '#f8fafc'}
                            onChange={(e) => updateElement(tableEl.id, { zebraColor: e.target.value })}
                            className="size-5 rounded cursor-pointer border border-slate-300"
                            title="Stripe Color"
                          />
                        )}
                      </div>
                    </div>

                    {/* Borders & Padding */}
                    <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500">Border Width ({tableEl.borderWidth ?? 1}px)</label>
                        <div className="flex items-center gap-1">
                          {[0, 1, 2].map((w) => (
                            <button
                              key={w}
                              type="button"
                              onClick={() => updateElement(tableEl.id, { borderWidth: w })}
                              className={cn(
                                'flex-1 py-1 rounded text-[10px] font-bold border transition cursor-pointer text-center',
                                (tableEl.borderWidth ?? 1) === w
                                  ? 'bg-emerald-800 text-white border-emerald-900 shadow-2xs'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                              )}
                            >
                              {w === 0 ? 'None' : `${w}px`}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500">Cell Padding ({tableEl.cellPadding ?? 10}px)</label>
                        <input
                          type="range"
                          min="4"
                          max="20"
                          step="2"
                          value={tableEl.cellPadding ?? 10}
                          onChange={(e) => updateElement(tableEl.id, { cellPadding: Number(e.target.value) })}
                          className="w-full accent-emerald-700 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Alignment */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-[10px] text-slate-500">Text Alignment</span>
                      <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                        {(['left', 'center', 'right'] as TableAlignment[]).map((align) => (
                          <button
                            key={align}
                            type="button"
                            onClick={() => updateElement(tableEl.id, { textAlign: align })}
                            className={cn(
                              'p-1 rounded transition cursor-pointer',
                              (tableEl.textAlign || 'left') === align
                                ? 'bg-white text-emerald-900 shadow-2xs font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                            )}
                            title={`Align ${align}`}
                          >
                            {align === 'left' && <AlignLeft className="size-3.5" />}
                            {align === 'center' && <AlignCenter className="size-3.5" />}
                            {align === 'right' && <AlignRight className="size-3.5" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 4. Dynamic Calculation Summary Row (Σ) */}
                  <div className="p-3 bg-amber-50/70 border border-amber-200/90 rounded-xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-amber-950">
                        <Sigma className="size-3.5 text-amber-600" />
                        <span>Calculation Row (Σ)</span>
                      </label>
                      <input
                        type="checkbox"
                        checked={Boolean(summaryRow?.enabled)}
                        onChange={(e) => {
                          const enabled = e.target.checked;
                          const operations =
                            summaryRow?.operations || Array.from({ length: tableEl.cols }, () => 'none' as const);
                          updateElement(tableEl.id, {
                            summaryRow: {
                              enabled,
                              label: summaryRow?.label || 'Total',
                              operations,
                            },
                            height: enabled ? tableEl.height + 40 : Math.max(120, tableEl.height - 40),
                          });
                        }}
                        className="accent-amber-600 rounded cursor-pointer"
                      />
                    </div>

                    {summaryRow?.enabled && (
                      <div className="space-y-2 pt-1 border-t border-amber-200/60 text-xs">
                        <div className="flex items-center gap-2">
                          <label className="text-[10px] font-semibold text-slate-600 shrink-0">Label:</label>
                          <input
                            type="text"
                            value={summaryRow.label || 'Total'}
                            onChange={(e) =>
                              updateElement(tableEl.id, {
                                summaryRow: { ...summaryRow, label: e.target.value },
                              })
                            }
                            placeholder="e.g. Total, Average"
                            className="h-6 flex-1 bg-white border border-amber-300 rounded px-1.5 text-xs font-semibold text-slate-800"
                          />
                        </div>

                        {/* Per-column formula operations */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold text-slate-600 block">
                            Column Operations:
                          </span>
                          <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                            {tableEl.headers.map((h, cIdx) => (
                              <div
                                key={cIdx}
                                className="flex items-center justify-between bg-white border border-amber-200 rounded px-2 py-1 text-[11px]"
                              >
                                <span className="font-mono text-slate-700 truncate max-w-[120px]" title={h}>
                                  {h}
                                </span>
                                <select
                                  value={summaryRow.operations[cIdx] || 'none'}
                                  onChange={(e) => {
                                    const op = e.target.value as TableSummaryOperation;
                                    const updatedOps = [...summaryRow.operations];
                                    updatedOps[cIdx] = op;
                                    updateElement(tableEl.id, {
                                      summaryRow: { ...summaryRow, operations: updatedOps },
                                    });
                                  }}
                                  className="h-5 bg-slate-50 border border-slate-200 rounded text-[10px] font-medium text-slate-800 px-1"
                                >
                                  <option value="none">None</option>
                                  <option value="sum">Sum (Σ)</option>
                                  <option value="avg">Average (x̄)</option>
                                  <option value="count">Count (N)</option>
                                  <option value="min">Min</option>
                                  <option value="max">Max</option>
                                </select>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 5. CSV Data Ingestion & Export */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
                      Tabular Data Exchange (CSV)
                    </span>

                    <input
                      id="property-inspector-csv-input"
                      type="file"
                      accept=".csv,text/csv,text/plain"
                      onChange={handleCsvImport}
                      className="hidden"
                    />

                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => window.document.getElementById('property-inspector-csv-input')?.click()}
                        className="py-1.5 px-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-800 text-[10px] font-semibold flex items-center justify-center gap-1 transition cursor-pointer shadow-2xs"
                        title="Import CSV spreadsheet into this table"
                      >
                        <Upload className="size-3 text-emerald-700" />
                        <span>Import CSV</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCsvExport}
                        className="py-1.5 px-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-800 text-[10px] font-semibold flex items-center justify-center gap-1 transition cursor-pointer shadow-2xs"
                        title="Download table data as a .csv file"
                      >
                        <Download className="size-3 text-emerald-700" />
                        <span>Export CSV</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </>
        )}

        {/* Animations Tab */}
        {activeTab === 'animations' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-emerald-700" />
                  <span>Animation Sequences</span>
                </span>
                <p className="text-[10px] text-slate-500">Entrance, Emphasis &amp; Exit Presets</p>
              </div>

              <div className="flex items-center gap-1.5">
                {(selectedElement.animations?.length ?? 0) > 0 && (
                  <button
                    onClick={() => {
                      if (!selectedElement) return;
                      const domEl = window.document.getElementById(`canvas-element-${selectedElement.id}`);
                      if (!domEl) return;
                      let acc = 0;
                      selectedElement.animations.forEach((a) => {
                        setTimeout(() => {
                          playElementAnimation(domEl, a.preset, {
                            duration: a.duration,
                            bezierCurve: a.bezierCurve,
                          });
                        }, acc * 1000);
                        acc += (a.duration || 0.6) + (a.delay || 0.1);
                      });
                    }}
                    className="inline-flex items-center gap-1 text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 px-2 py-0.5 rounded-md font-medium transition cursor-pointer"
                    title="Play all animations in sequence"
                  >
                    <Play className="size-2.5 fill-slate-700" /> Play All
                  </button>
                )}

                <button
                  onClick={() => setIsAnimModalOpen(true)}
                  className="inline-flex items-center gap-1 text-[10px] bg-emerald-800 hover:bg-emerald-700 text-white border border-emerald-900 px-2 py-0.5 rounded-md font-semibold transition cursor-pointer shadow-2xs"
                >
                  <Plus className="size-3" /> Add Preset
                </button>
              </div>
            </div>

            {(!selectedElement.animations || selectedElement.animations.length === 0) ? (
              <div className="p-4 bg-emerald-50/40 border border-dashed border-emerald-200 rounded-xl text-center space-y-2">
                <Sparkles className="size-6 text-emerald-600 mx-auto opacity-75" />
                <p className="text-slate-700 font-semibold text-xs">No keyframe animations assigned</p>
                <p className="text-[10px] text-slate-500 max-w-[220px] mx-auto leading-relaxed">
                  Choose from 19 educational presets across Entrance, Emphasis, and Exit categories.
                </p>
                <button
                  onClick={() => setIsAnimModalOpen(true)}
                  className="mt-1 inline-flex items-center gap-1.5 text-xs bg-emerald-800 hover:bg-emerald-700 text-white px-3 py-1 rounded-lg font-medium shadow-2xs transition cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  <span>Open Preset Gallery</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedElement.animations.map((anim) => {
                  const meta = ANIMATION_PRESETS_CATALOG.find((p) => p.preset === anim.preset);
                  const category = anim.category || meta?.category || 'entrance';

                  return (
                    <div
                      key={anim.id}
                      className="p-2.5 bg-slate-50 hover:bg-white border border-slate-200 hover:border-emerald-300 rounded-xl shadow-xs transition space-y-2"
                    >
                      {/* Animation Header */}
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={cn(
                              'text-[9px] font-bold px-1.5 py-0.2 rounded uppercase font-mono tracking-wider border shrink-0',
                              category === 'entrance'
                                ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                : category === 'emphasis'
                                ? 'bg-amber-100 text-amber-900 border-amber-300'
                                : 'bg-rose-100 text-rose-900 border-rose-300'
                            )}
                          >
                            {category}
                          </span>
                          <span className="font-bold text-slate-800 text-xs truncate">
                            {meta?.name || anim.preset.replace(/_/g, ' ')}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {/* Dedicated Preview Button on Each Animation Card */}
                          <button
                            type="button"
                            onClick={() => {
                              const domEl = window.document.getElementById(`canvas-element-${selectedElement.id}`);
                              if (domEl) {
                                playElementAnimation(domEl, anim.preset, {
                                  duration: anim.duration,
                                  bezierCurve: anim.bezierCurve,
                                });
                              }
                            }}
                            className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded font-semibold transition cursor-pointer"
                            title="Preview this animation on canvas"
                          >
                            <Play className="size-2.5 fill-emerald-800 text-emerald-800" />
                            <span>Preview</span>
                          </button>

                          <button
                            onClick={() => removeAnimation(selectedElement.id, anim.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition cursor-pointer"
                            title="Remove Animation"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Timing & Trigger Selection */}
                      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                        <div>
                          <label className="text-slate-500 font-medium block mb-0.5">Start Timing</label>
                          <select
                            value={anim.trigger}
                            onChange={(e) =>
                              updateAnimation(selectedElement.id, anim.id, {
                                trigger: e.target.value as AnimationTimingMode,
                              })
                            }
                            className="w-full bg-white border border-slate-200 rounded px-1.5 py-1 text-slate-800 font-medium focus:border-emerald-600"
                          >
                            <option value="on_slide_enter">On Slide Enter</option>
                            <option value="on_click">On Click</option>
                            <option value="with_previous">With Previous (Simultaneous)</option>
                            <option value="after_previous">After Previous (Sequential)</option>
                            <option value="on_hover">On Hover</option>
                            <option value="hook">Trigger Hook Cue</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-slate-500 font-medium block mb-0.5">Bézier Easing</label>
                          <select
                            value={
                              BEZIER_EASING_PRESETS.find((b) => b.curve === anim.bezierCurve)?.id ||
                              'ease_out_smooth'
                            }
                            onChange={(e) => {
                              const b = BEZIER_EASING_PRESETS.find((preset) => preset.id === e.target.value);
                              if (b) {
                                updateAnimation(selectedElement.id, anim.id, {
                                  bezierCurve: b.curve,
                                  easing: b.gsapEase,
                                });
                              }
                            }}
                            className="w-full bg-white border border-slate-200 rounded px-1.5 py-1 text-slate-800 font-medium focus:border-emerald-600"
                          >
                            {BEZIER_EASING_PRESETS.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Duration & Delay Inputs */}
                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 text-[10px]">
                        <div className="flex items-center justify-between bg-white border border-slate-200 rounded px-2 py-0.5">
                          <span className="text-slate-500">Duration</span>
                          <div className="flex items-center gap-0.5">
                            <input
                              type="number"
                              min="0.1"
                              max="5.0"
                              step="0.1"
                              value={anim.duration}
                              onChange={(e) =>
                                updateAnimation(selectedElement.id, anim.id, {
                                  duration: Math.max(0.1, Number(e.target.value)),
                                })
                              }
                              className="w-10 text-right font-mono font-bold text-slate-800 outline-none"
                            />
                            <span className="text-slate-400">s</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between bg-white border border-slate-200 rounded px-2 py-0.5">
                          <span className="text-slate-500">Delay</span>
                          <div className="flex items-center gap-0.5">
                            <input
                              type="number"
                              min="0"
                              max="5.0"
                              step="0.1"
                              value={anim.delay}
                              onChange={(e) =>
                                updateAnimation(selectedElement.id, anim.id, {
                                  delay: Math.max(0, Number(e.target.value)),
                                })
                              }
                              className="w-10 text-right font-mono font-bold text-slate-800 outline-none"
                            />
                            <span className="text-slate-400">s</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Interactive Triggers Tab */}
        {activeTab === 'hooks' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Zap className="size-3.5 text-amber-500" />
                  <span>Event Action Triggers</span>
                </span>
                <p className="text-[10px] text-slate-500">Multi-action chains &amp; visual conditions</p>
              </div>
              <button
                onClick={() => {
                  const otherElements = activeSlide?.elements.filter((el) => el.id !== selectedElement.id) || [];
                  const newId = `hook_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
                  addHook(selectedElement.id, {
                    id: newId,
                    name: 'Action Trigger',
                    trigger: 'click',
                    event: 'click',
                    action: 'toggle_visibility',
                    targetElementId: otherElements[0]?.id || '',
                  });
                  setEditingHookId(newId);
                }}
                className="inline-flex items-center gap-1 text-[10px] bg-emerald-800 hover:bg-emerald-700 text-white border border-emerald-900 px-2 py-0.5 rounded-md font-semibold transition cursor-pointer shadow-2xs"
              >
                <Plus className="size-3" /> New Trigger
              </button>
            </div>

            {(!selectedElement.interactiveHooks || selectedElement.interactiveHooks.length === 0) ? (
              <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center space-y-1.5">
                <Zap className="size-6 text-amber-500 mx-auto opacity-75" />
                <p className="text-slate-600 font-semibold text-xs">No event triggers configured</p>
                <p className="text-[10px] text-slate-400 max-w-[220px] mx-auto leading-relaxed">
                  Attach clicks, double-clicks, hovers, holds, key presses, or condition matches to create interactive logic.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedElement.interactiveHooks.map((h) => {
                  const isEditing = editingHookId === h.id;
                  const currentTrigger = h.trigger || h.event || 'click';
                  const allSlideElements = activeSlide?.elements || [];
                  const targetEl = activeSlide?.elements.find((el) => el.id === h.targetElementId);

                  const handleUpdate = (updates: Partial<InteractiveHook>) => {
                    const updatedHooks = selectedElement.interactiveHooks.map((item) =>
                      item.id === h.id
                        ? {
                            ...item,
                            ...updates,
                            trigger: updates.trigger || item.trigger || item.event || 'click',
                            event: updates.trigger || item.trigger || item.event || 'click',
                          }
                        : item
                    );
                    updateElement(selectedElement.id, { interactiveHooks: updatedHooks });
                  };

                  return (
                    <div
                      key={h.id}
                      className={cn(
                        'bg-white border rounded-xl overflow-hidden transition shadow-xs',
                        isEditing ? 'border-emerald-700 ring-2 ring-emerald-500/20' : 'border-slate-200'
                      )}
                    >
                      {/* Trigger Header Row with Live Test Preview Button */}
                      <div className="p-2.5 flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70">
                        <div className="flex items-center gap-1.5 truncate">
                          <Zap className="size-3.5 text-amber-500 shrink-0" />
                          <span className="font-semibold text-slate-800 text-xs truncate">{h.name}</span>
                          {h.chainProgressionMode === 'step_by_click' && h.chainSteps && h.chainSteps.length > 0 && (
                            <span className="text-[9px] font-mono font-bold text-cyan-800 bg-cyan-100/80 border border-cyan-300 px-1.5 py-0.2 rounded shrink-0">
                              👆 Click Stepper
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {/* Dedicated Live Test Preview Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              executeHook(h);
                            }}
                            className="inline-flex items-center gap-1 text-[10px] bg-amber-50 hover:bg-amber-100 active:scale-95 text-amber-900 border border-amber-300 px-2 py-0.5 rounded font-semibold transition cursor-pointer"
                            title="Test this trigger and its actions immediately on canvas"
                          >
                            <Play className="size-2.5 fill-amber-700 text-amber-700" />
                            <span>
                              {h.chainProgressionMode === 'step_by_click' && h.chainSteps && h.chainSteps.length > 0
                                ? `Test (${(Number(runtimeVariables[`__hook_step_${h.id}`] || 0) % h.chainSteps.length) + 1}/${h.chainSteps.length})`
                                : 'Test'}
                            </span>
                          </button>

                          <button
                            onClick={() => setEditingHookId(isEditing ? null : h.id)}
                            className="p-1 hover:bg-slate-200 text-slate-500 rounded hover:text-emerald-800 transition cursor-pointer"
                            title={isEditing ? 'Collapse' : 'Edit Configuration'}
                          >
                            {isEditing ? <ChevronUp className="size-3.5" /> : <Edit2 className="size-3" />}
                          </button>
                          <button
                            onClick={() => removeHook(selectedElement.id, h.id)}
                            className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition cursor-pointer"
                            title="Delete Trigger"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </div>
                      </div>

                      {/* Summary Banner (Collapsed) */}
                      {!isEditing && (
                        <div className="px-2.5 py-2 text-[10px] text-slate-600 flex flex-wrap items-center gap-1 bg-slate-50/40">
                          <span className="text-slate-400 font-medium">When:</span>
                          <span className="bg-emerald-50 text-emerald-900 border border-emerald-200 px-1.5 py-0.2 rounded font-mono font-medium">
                            {currentTrigger}
                          </span>

                          {h.conditionalRule && (
                            <span className="bg-amber-50 text-amber-900 border border-amber-200 px-1.5 py-0.2 rounded font-mono font-medium">
                              {h.conditionalRule.compound && h.conditionalRule.compound.conditions?.length > 1 ? (
                                <>
                                  IF ({h.conditionalRule.compound.conditions.length} rules with {h.conditionalRule.compound.combinator})
                                </>
                              ) : (
                                <>
                                  IF {h.conditionalRule.variableName || h.conditionalRule.compound?.conditions[0]?.variableName}{' '}
                                  {h.conditionalRule.operator || h.conditionalRule.compound?.conditions[0]?.operator} &quot;
                                  {h.conditionalRule.targetValue || h.conditionalRule.compound?.conditions[0]?.targetValue}&quot;
                                </>
                              )}
                            </span>
                          )}

                          <span className="text-slate-400">➔</span>

                          {h.chainSteps && h.chainSteps.length > 0 ? (
                            <span className="bg-blue-50 text-blue-900 border border-blue-200 px-1.5 py-0.2 rounded font-mono font-medium">
                              {h.chainSteps.length} Steps ({h.chainSteps.reduce((acc, s) => acc + s.actions.length, 0)} Actions)
                            </span>
                          ) : (
                            <>
                              <span className="bg-slate-200 text-slate-800 px-1.5 py-0.2 rounded font-mono">
                                {h.action.replace(/_/g, ' ')}
                              </span>
                              {targetEl && (
                                <span className="text-slate-700 font-medium truncate max-w-[120px]">
                                  &ldquo;{targetEl.id === selectedElement.id ? `${targetEl.name} (Self)` : targetEl.name}&rdquo;
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      )}

                      {/* Detailed Editor (Expanded) */}
                      {isEditing && (
                        <div className="p-3 space-y-3 text-xs bg-white">
                          {/* Trigger Name */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-semibold text-slate-500">Trigger Name</label>
                            <input
                              type="text"
                              value={h.name}
                              onChange={(e) => handleUpdate({ name: e.target.value })}
                              placeholder="e.g. Reveal Concept Answer"
                              className="w-full h-7 bg-slate-50 border border-slate-200 rounded px-2 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                            />
                          </div>

                          {/* When (Event Trigger) */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-semibold text-slate-500">When (Input Event)</label>
                            <select
                              value={currentTrigger}
                              onChange={(e) =>
                                handleUpdate({
                                  trigger: e.target.value as UniversalTriggerEvent,
                                  event: e.target.value as UniversalTriggerEvent,
                                })
                              }
                              className="w-full h-7 bg-slate-50 border border-slate-200 rounded px-2 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                            >
                              <optgroup label="Pointer Events">
                                <option value="click">Single Click / Tap</option>
                                <option value="double_click">Double Click</option>
                                <option value="hover_enter">Mouse Enter (Hover)</option>
                                <option value="hover_leave">Mouse Leave</option>
                                <option value="hold">Press &amp; Hold (Long Press)</option>
                              </optgroup>
                              <optgroup label="Keyboard Events">
                                <option value="key_press">Keyboard Key Press</option>
                              </optgroup>
                              <optgroup label="Form Controls &amp; Inputs">
                                <option value="input_change">Input Value Changed</option>
                                <option value="input_submit">Input Enter / Submitted</option>
                                <option value="input_pass">Regex Matched / Correct Response (Pass)</option>
                                <option value="input_fail">Regex Mismatch / Incorrect Response (Fail)</option>
                              </optgroup>
                              <optgroup label="Conditional Statements">
                                <option value="condition_match">Value / Regex Match (Condition)</option>
                              </optgroup>
                              <optgroup label="View Lifecycle">
                                <option value="in_view">Slide Enters View</option>
                              </optgroup>
                            </select>
                          </div>

                          {/* Trigger Parameters (Contextual) */}
                          {currentTrigger === 'key_press' && (
                            <div className="space-y-1">
                              <label className="text-[10px] font-semibold text-slate-500">Trigger Key</label>
                              <input
                                type="text"
                                value={h.triggerConfig?.key || 'Enter'}
                                onChange={(e) =>
                                  handleUpdate({
                                    triggerConfig: { ...h.triggerConfig, key: e.target.value },
                                  })
                                }
                                placeholder="e.g. Enter, Space, ArrowRight, H"
                                className="w-full h-7 bg-slate-50 border border-slate-200 rounded px-2 text-xs font-mono text-slate-800"
                              />
                            </div>
                          )}

                          {currentTrigger === 'hold' && (
                            <div className="space-y-1">
                              <label className="text-[10px] font-semibold text-slate-500">Hold Duration</label>
                              <select
                                value={h.triggerConfig?.holdDurationMs || 600}
                                onChange={(e) =>
                                  handleUpdate({
                                    triggerConfig: { ...h.triggerConfig, holdDurationMs: Number(e.target.value) },
                                  })
                                }
                                className="w-full h-7 bg-slate-50 border border-slate-200 rounded px-2 text-xs"
                              >
                                <option value={400}>400ms (Fast Hold)</option>
                                <option value={600}>600ms (Standard Hold)</option>
                                <option value={1000}>1000ms (1 Second)</option>
                                <option value={1500}>1500ms (Long Hold)</option>
                              </select>
                            </div>
                          )}

                          {/* Visual Condition Rule (No Code Macros) */}
                          <div className="space-y-1.5 pt-1 border-t border-slate-100">
                            {h.conditionalRule ? (
                              <div className="p-2.5 bg-emerald-50/60 border border-emerald-300 rounded-xl space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold text-emerald-950 flex items-center gap-1">
                                    <Split className="size-3 text-emerald-700" />
                                    <span>Visual Conditional Logic</span>
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setTargetHookForCondition(h);
                                        setIsConditionModalOpen(true);
                                      }}
                                      className="text-[10px] font-semibold text-emerald-800 hover:underline cursor-pointer"
                                    >
                                      Edit
                                    </button>
                                    <span className="text-slate-300">|</span>
                                    <button
                                      type="button"
                                      onClick={() => handleUpdate({ conditionalRule: undefined })}
                                      className="text-[10px] text-rose-600 hover:underline cursor-pointer"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>

                                <div className="text-[11px] font-mono text-emerald-950 bg-white p-2 rounded border border-emerald-200/80 space-y-0.5">
                                  <div>
                                    <strong className="text-emerald-800">IF</strong>{' '}
                                    {h.conditionalRule.compound && h.conditionalRule.compound.conditions?.length > 1 ? (
                                      <span className="bg-purple-50 text-purple-900 border border-purple-200 px-1 py-0.2 rounded font-mono font-bold">
                                        {h.conditionalRule.compound.conditions.length} Rules ({h.conditionalRule.compound.combinator})
                                      </span>
                                    ) : (
                                      <>
                                        <span className="bg-emerald-100/70 px-1 rounded">
                                          {h.conditionalRule.variableName || h.conditionalRule.compound?.conditions[0]?.variableName}
                                        </span>{' '}
                                        <span className="font-bold text-emerald-700">
                                          {h.conditionalRule.operator || h.conditionalRule.compound?.conditions[0]?.operator}
                                        </span>{' '}
                                        <span className="bg-slate-100 px-1 rounded">
                                          &quot;{h.conditionalRule.targetValue || h.conditionalRule.compound?.conditions[0]?.targetValue}&quot;
                                        </span>
                                      </>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-700 pl-2 border-l-2 border-emerald-600">
                                    ➔ <strong>THEN:</strong>{' '}
                                    {h.conditionalRule.onMatchActions?.length
                                      ? `${h.conditionalRule.onMatchActions.length} action(s)`
                                      : h.conditionalRule.onMatchAction?.replace(/_/g, ' ') || 'show element'}
                                  </div>
                                  {(h.conditionalRule.onMismatchActions?.length || h.conditionalRule.onMismatchAction) && (
                                    <div className="text-[10px] text-slate-500 pl-2 border-l-2 border-slate-300">
                                      ➔ <strong>ELSE:</strong>{' '}
                                      {h.conditionalRule.onMismatchActions?.length
                                        ? `${h.conditionalRule.onMismatchActions.length} action(s)`
                                        : h.conditionalRule.onMismatchAction?.replace(/_/g, ' ') || 'hide element'}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setTargetHookForCondition(h);
                                  setIsConditionModalOpen(true);
                                }}
                                className="w-full py-1.5 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 rounded-lg text-[11px] text-emerald-900 font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
                              >
                                <Split className="size-3.5 text-emerald-700" />
                                <span>Configure Visual Condition (IF/THEN/ELSE)...</span>
                              </button>
                            )}
                          </div>

                          {/* Multi-Action Trigger Chaining (Simultaneous & Sequential) */}
                          <div className="space-y-2 pt-2 border-t border-slate-100">
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="text-[10px] font-bold text-slate-700 flex items-center gap-1">
                                  <Layers className="size-3 text-emerald-700" />
                                  <span>Action Chain Steps</span>
                                </span>
                                <p className="text-[9px] text-slate-400">
                                  A step can run 2+ simultaneous actions at once
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  const steps = h.chainSteps || [];
                                  const newStep: ActionChainStep = {
                                    id: `step_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                                    name: `Step ${steps.length + 1}`,
                                    executionMode: 'simultaneous',
                                    delayMs: 0,
                                    actions: [
                                      {
                                        id: `act_${Date.now()}_1`,
                                        action: h.action || 'show_element',
                                        targetElementId: h.targetElementId || allSlideElements[0]?.id || '',
                                        actionPayload: h.actionPayload,
                                      },
                                    ],
                                  };
                                  handleUpdate({ chainSteps: [...steps, newStep] });
                                }}
                                className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded font-medium transition cursor-pointer"
                              >
                                <Plus className="size-3" /> Add Step
                              </button>
                            </div>

                            {/* Progression Mode Selector */}
                            <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                              <label className="text-[10px] font-semibold text-slate-600 block">
                                Progression Mode
                              </label>
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleUpdate({ chainProgressionMode: 'all_at_once' })}
                                  className={cn(
                                    'py-1 px-1.5 rounded-lg border text-[10px] font-semibold transition cursor-pointer text-center',
                                    (h.chainProgressionMode || 'all_at_once') === 'all_at_once'
                                      ? 'bg-emerald-800 text-white border-emerald-900 shadow-2xs'
                                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                  )}
                                >
                                  ⚡ All at Once (1 Click)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdate({ chainProgressionMode: 'step_by_click' })}
                                  className={cn(
                                    'py-1 px-1.5 rounded-lg border text-[10px] font-semibold transition cursor-pointer text-center',
                                    h.chainProgressionMode === 'step_by_click'
                                      ? 'bg-emerald-800 text-white border-emerald-900 shadow-2xs'
                                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                  )}
                                >
                                  👆 Click-by-Click Stepper
                                </button>
                              </div>

                              {h.chainProgressionMode === 'step_by_click' && (
                                <div className="pt-1 flex items-center justify-between text-[10px]">
                                  <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(h.chainLoop)}
                                      onChange={(e) => handleUpdate({ chainLoop: e.target.checked })}
                                      className="accent-emerald-800 rounded"
                                    />
                                    <span>Loop sequence on finish</span>
                                  </label>
                                  <span className="text-[9px] text-emerald-800 font-mono bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                    Click 1 ➔ 2 ➔ 3...
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Chain Steps List */}
                            {h.chainSteps && h.chainSteps.length > 0 ? (
                              <div className="space-y-2.5">
                                {h.chainSteps.map((step, stepIdx) => (
                                  <div
                                    key={step.id}
                                    className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 shadow-2xs"
                                  >
                                    <div className="flex items-center justify-between gap-1 text-[10px]">
                                      <div className="flex items-center gap-1.5 font-bold text-slate-800">
                                        <span className="size-4 bg-emerald-800 text-white rounded-full flex items-center justify-center text-[9px]">
                                          {stepIdx + 1}
                                        </span>
                                        <span>
                                          {h.chainProgressionMode === 'step_by_click'
                                            ? `Click ${stepIdx + 1} Actions`
                                            : `Step ${stepIdx + 1}`}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-1">
                                        <select
                                          value={step.executionMode}
                                          onChange={(e) => {
                                            const updated = h.chainSteps!.map((s) =>
                                              s.id === step.id
                                                ? { ...s, executionMode: e.target.value as any }
                                                : s
                                            );
                                            handleUpdate({ chainSteps: updated });
                                          }}
                                          className="h-6 bg-white border border-slate-200 rounded px-1 text-[10px] font-medium text-emerald-900"
                                          title="Simultaneous runs all actions together; Sequential runs step-by-step"
                                        >
                                          <option value="simultaneous">⚡ Simultaneous (All at once)</option>
                                          <option value="sequence">➔ Sequential (Step-by-step)</option>
                                        </select>

                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updated = h.chainSteps!.filter((s) => s.id !== step.id);
                                            handleUpdate({ chainSteps: updated });
                                          }}
                                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                                          title="Delete step"
                                        >
                                          <Trash2 className="size-3" />
                                        </button>
                                      </div>
                                    </div>

                                    {/* Pre-delay */}
                                    <div className="flex items-center justify-between text-[10px] bg-white border border-slate-200 rounded px-2 py-1">
                                      <span className="text-slate-500 flex items-center gap-1">
                                        <Clock className="size-3 text-slate-400" />
                                        <span>Pre-delay before step</span>
                                      </span>
                                      <div className="flex items-center gap-1">
                                        <input
                                          type="number"
                                          min="0"
                                          max="10000"
                                          step="100"
                                          value={step.delayMs || 0}
                                          onChange={(e) => {
                                            const updated = h.chainSteps!.map((s) =>
                                              s.id === step.id ? { ...s, delayMs: Number(e.target.value) } : s
                                            );
                                            handleUpdate({ chainSteps: updated });
                                          }}
                                          className="w-12 text-right font-mono font-bold text-slate-800 outline-none"
                                        />
                                        <span className="text-slate-400">ms</span>
                                      </div>
                                    </div>

                                    {/* Condition Gate (Unless condition is met, this step will not be triggered) */}
                                    <div className="p-2 bg-white border border-slate-200 rounded-lg space-y-1.5">
                                      <div className="flex items-center justify-between text-[10px]">
                                        <span className="font-bold text-slate-700 flex items-center gap-1">
                                          <Lock className="size-3 text-amber-600" />
                                          <span>Step Condition Gate</span>
                                        </span>
                                        {step.conditionGate ? (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const updated = h.chainSteps!.map((s) =>
                                                s.id === step.id
                                                  ? { ...s, conditionGate: undefined, gateFailureAction: undefined }
                                                  : s
                                              );
                                              handleUpdate({ chainSteps: updated });
                                            }}
                                            className="text-[10px] text-rose-600 hover:underline cursor-pointer"
                                          >
                                            Remove Gate
                                          </button>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const defaultGate: SingleCondition = {
                                                id: `gate_${Date.now()}`,
                                                variableName: 'score',
                                                operator: 'greater_or_equal',
                                                targetValue: '10',
                                              };
                                              const updated = h.chainSteps!.map((s) =>
                                                s.id === step.id ? { ...s, conditionGate: defaultGate } : s
                                              );
                                              handleUpdate({ chainSteps: updated });
                                            }}
                                            className="text-[10px] text-amber-800 font-semibold hover:underline flex items-center gap-0.5 cursor-pointer"
                                          >
                                            <Plus className="size-2.5" /> Require Condition
                                          </button>
                                        )}
                                      </div>

                                      {step.conditionGate ? (
                                        <div className="space-y-1.5 text-[10px]">
                                          <div className="bg-amber-50/80 border border-amber-200/90 rounded p-1.5 space-y-1">
                                            <span className="text-[9px] font-bold text-amber-900 uppercase tracking-wider block">
                                              🔒 Block step UNLESS:
                                            </span>

                                            {'combinator' in step.conditionGate ? (
                                              <div className="text-[10px] text-amber-950 font-mono">
                                                Compound: {(step.conditionGate as CompoundCondition).conditions.length} rules ({(step.conditionGate as CompoundCondition).combinator})
                                              </div>
                                            ) : (
                                              <div className="grid grid-cols-3 gap-1">
                                                <input
                                                  type="text"
                                                  value={(step.conditionGate as SingleCondition).variableName}
                                                  onChange={(e) => {
                                                    const updatedGate = {
                                                      ...(step.conditionGate as SingleCondition),
                                                      variableName: e.target.value,
                                                    };
                                                    const updated = h.chainSteps!.map((s) =>
                                                      s.id === step.id ? { ...s, conditionGate: updatedGate } : s
                                                    );
                                                    handleUpdate({ chainSteps: updated });
                                                  }}
                                                  placeholder="Variable"
                                                  className="h-6 bg-white border border-amber-300 rounded px-1 text-[10px] font-mono text-slate-800"
                                                />
                                                <select
                                                  value={(step.conditionGate as SingleCondition).operator}
                                                  onChange={(e) => {
                                                    const updatedGate = {
                                                      ...(step.conditionGate as SingleCondition),
                                                      operator: e.target.value as any,
                                                    };
                                                    const updated = h.chainSteps!.map((s) =>
                                                      s.id === step.id ? { ...s, conditionGate: updatedGate } : s
                                                    );
                                                    handleUpdate({ chainSteps: updated });
                                                  }}
                                                  className="h-6 bg-white border border-amber-300 rounded px-0.5 text-[10px] text-slate-800"
                                                >
                                                  <option value="equals">== (Equals)</option>
                                                  <option value="not_equals">!= (Not Equals)</option>
                                                  <option value="greater_than">&gt; (Greater)</option>
                                                  <option value="less_than">&lt; (Less)</option>
                                                  <option value="greater_or_equal">&gt;= (At Least)</option>
                                                  <option value="less_or_equal">&lt;= (At Most)</option>
                                                  <option value="contains">contains</option>
                                                  <option value="regex_match">regex</option>
                                                </select>
                                                <input
                                                  type="text"
                                                  value={(step.conditionGate as SingleCondition).targetValue}
                                                  onChange={(e) => {
                                                    const updatedGate = {
                                                      ...(step.conditionGate as SingleCondition),
                                                      targetValue: e.target.value,
                                                    };
                                                    const updated = h.chainSteps!.map((s) =>
                                                      s.id === step.id ? { ...s, conditionGate: updatedGate } : s
                                                    );
                                                    handleUpdate({ chainSteps: updated });
                                                  }}
                                                  placeholder="Target"
                                                  className="h-6 bg-white border border-amber-300 rounded px-1 text-[10px] font-mono text-slate-800"
                                                />
                                              </div>
                                            )}
                                          </div>

                                          {/* Remediation feedback action if gate blocks */}
                                          <div className="flex items-center gap-1 text-[9px] text-slate-600">
                                            <span className="shrink-0">If blocked:</span>
                                            <select
                                              value={step.gateFailureAction?.action || ''}
                                              onChange={(e) => {
                                                const val = e.target.value as UniversalActionType | '';
                                                const updatedGateFail = val
                                                  ? {
                                                      id: `fail_${Date.now()}`,
                                                      action: val,
                                                      targetElementId:
                                                        step.gateFailureAction?.targetElementId ||
                                                        allSlideElements[0]?.id ||
                                                        '',
                                                    }
                                                  : undefined;
                                                const updated = h.chainSteps!.map((s) =>
                                                  s.id === step.id
                                                    ? { ...s, gateFailureAction: updatedGateFail }
                                                    : s
                                                );
                                                handleUpdate({ chainSteps: updated });
                                              }}
                                              className="h-5 bg-slate-50 border border-slate-200 rounded px-1 text-[9px] text-slate-700 flex-1"
                                            >
                                              <option value="">(None - Just Block)</option>
                                              <option value="show_element">Show Element (Hint Card)</option>
                                              <option value="play_animation">Play Animation (Shake)</option>
                                            </select>

                                            {step.gateFailureAction && (
                                              <select
                                                value={step.gateFailureAction.targetElementId || ''}
                                                onChange={(e) => {
                                                  const updatedGateFail = {
                                                    ...step.gateFailureAction!,
                                                    targetElementId: e.target.value,
                                                  };
                                                  const updated = h.chainSteps!.map((s) =>
                                                    s.id === step.id
                                                      ? { ...s, gateFailureAction: updatedGateFail }
                                                      : s
                                                  );
                                                  handleUpdate({ chainSteps: updated });
                                                }}
                                                className="h-5 bg-slate-50 border border-slate-200 rounded px-1 text-[9px] text-slate-700 flex-1"
                                              >
                                                <option value="">-- Target --</option>
                                                {allSlideElements.map((el) => (
                                                  <option key={el.id} value={el.id}>
                                                    {el.name}
                                                  </option>
                                                ))}
                                              </select>
                                            )}
                                          </div>
                                        </div>
                                      ) : (
                                        <p className="text-[9px] text-slate-400">
                                          Step runs unconditionally. Click &ldquo;Require Condition&rdquo; to gate execution.
                                        </p>
                                      )}
                                    </div>

                                    {/* Sub-Actions inside this Step */}
                                    <div className="space-y-1.5">
                                      <div className="text-[10px] font-semibold text-slate-600 flex items-center justify-between">
                                        <span>Actions in this step ({step.actions.length})</span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const newSub: SubAction = {
                                              id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                                              action: 'show_element',
                                              targetElementId: allSlideElements[0]?.id || '',
                                            };
                                            const updated = h.chainSteps!.map((s) =>
                                              s.id === step.id ? { ...s, actions: [...s.actions, newSub] } : s
                                            );
                                            handleUpdate({ chainSteps: updated });
                                          }}
                                          className="text-[10px] text-emerald-800 font-semibold hover:underline flex items-center gap-0.5 cursor-pointer"
                                        >
                                          <Plus className="size-2.5" /> Add Simultaneous Action
                                        </button>
                                      </div>

                                      {step.actions.map((sub, subIdx) => (
                                        <div
                                          key={sub.id}
                                          className="p-1.5 bg-white border border-slate-200 rounded-lg space-y-1"
                                        >
                                          <div className="flex items-center justify-between gap-1">
                                            <span className="text-[9px] font-mono font-bold text-slate-400">
                                              #{subIdx + 1}
                                            </span>
                                            <select
                                              value={sub.action}
                                              onChange={(e) => {
                                                const updatedActions = step.actions.map((a) =>
                                                  a.id === sub.id
                                                    ? { ...a, action: e.target.value as UniversalActionType }
                                                    : a
                                                );
                                                const updatedSteps = h.chainSteps!.map((s) =>
                                                  s.id === step.id ? { ...s, actions: updatedActions } : s
                                                );
                                                handleUpdate({ chainSteps: updatedSteps });
                                              }}
                                              className="flex-1 h-6 bg-slate-50 border border-slate-200 rounded px-1.5 text-[10px] font-medium text-slate-800"
                                            >
                                              <optgroup label="Visibility Actions">
                                                <option value="toggle_visibility">Toggle Visibility</option>
                                                <option value="show_element">Show Element</option>
                                                <option value="hide_element">Hide Element</option>
                                              </optgroup>
                                              <optgroup label="Animation Actions">
                                                <option value="play_animation">Play Animation</option>
                                              </optgroup>
                                              <optgroup label="Slide Navigation">
                                                <option value="navigate_slide">Navigate Slide</option>
                                              </optgroup>
                                              <optgroup label="Media Playback">
                                                <option value="play_media">Play Media (Video/Audio)</option>
                                                <option value="pause_media">Pause Media</option>
                                                <option value="toggle_media">Toggle Play/Pause</option>
                                                <option value="mute_media">Toggle Mute</option>
                                              </optgroup>
                                              <optgroup label="State &amp; Variables">
                                                <option value="set_variable">Set Variable</option>
                                                <option value="increment_variable">Increment Variable</option>
                                                <option value="toggle_variable">Toggle Variable</option>
                                              </optgroup>
                                            </select>

                                            {step.actions.length > 1 && (
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  const updatedActions = step.actions.filter((a) => a.id !== sub.id);
                                                  const updatedSteps = h.chainSteps!.map((s) =>
                                                    s.id === step.id ? { ...s, actions: updatedActions } : s
                                                  );
                                                  handleUpdate({ chainSteps: updatedSteps });
                                                }}
                                                className="p-0.5 text-slate-400 hover:text-rose-600 rounded"
                                                title="Remove action"
                                              >
                                                <Trash2 className="size-3" />
                                              </button>
                                            )}
                                          </div>

                                          {/* Target element dropdown */}
                                          {(sub.action === 'toggle_visibility' ||
                                            sub.action === 'show_element' ||
                                            sub.action === 'hide_element' ||
                                            sub.action === 'play_animation' ||
                                            sub.action === 'play_media' ||
                                            sub.action === 'pause_media' ||
                                            sub.action === 'toggle_media' ||
                                            sub.action === 'mute_media') && (
                                            <select
                                              value={sub.targetElementId || ''}
                                              onChange={(e) => {
                                                const updatedActions = step.actions.map((a) =>
                                                  a.id === sub.id ? { ...a, targetElementId: e.target.value } : a
                                                );
                                                const updatedSteps = h.chainSteps!.map((s) =>
                                                  s.id === step.id ? { ...s, actions: updatedActions } : s
                                                );
                                                handleUpdate({ chainSteps: updatedSteps });
                                              }}
                                              className="w-full h-6 bg-slate-50 border border-slate-200 rounded px-1.5 text-[10px] text-slate-700"
                                            >
                                              <option value="">-- Target Element --</option>
                                              {allSlideElements.map((el) => (
                                                <option key={el.id} value={el.id}>
                                                  {el.name} {el.id === selectedElement.id ? '(This)' : `(${el.type})`}
                                                </option>
                                              ))}
                                            </select>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              /* Standard Single Output Action */
                              <div className="space-y-2 bg-slate-50/70 p-2.5 rounded-xl border border-slate-200">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-semibold text-slate-500">
                                    Single Action (Then)
                                  </label>
                                  <select
                                    value={h.action}
                                    onChange={(e) => handleUpdate({ action: e.target.value as UniversalActionType })}
                                    className="w-full h-7 bg-white border border-slate-200 rounded px-2 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                                  >
                                    <optgroup label="Visibility Actions">
                                      <option value="toggle_visibility">Toggle Visibility (Show/Hide)</option>
                                      <option value="show_element">Show Element</option>
                                      <option value="hide_element">Hide Element</option>
                                    </optgroup>
                                    <optgroup label="Animation Actions">
                                      <option value="play_animation">Play Element Animation</option>
                                    </optgroup>
                                    <optgroup label="Slide Navigation">
                                      <option value="navigate_slide">Navigate to Slide</option>
                                    </optgroup>
                                    <optgroup label="Media Playback">
                                      <option value="play_media">Play Media (Video/Audio)</option>
                                      <option value="pause_media">Pause Media</option>
                                      <option value="toggle_media">Toggle Play/Pause</option>
                                      <option value="mute_media">Toggle Mute</option>
                                    </optgroup>
                                    <optgroup label="State &amp; Variables">
                                      <option value="set_variable">Set Variable Value</option>
                                      <option value="increment_variable">Increment Number Variable</option>
                                      <option value="toggle_variable">Toggle Boolean Variable</option>
                                      <option value="reset_slide">Reset Current Slide</option>
                                    </optgroup>
                                  </select>
                                </div>

                                {/* Target Element on Slide */}
                                {(h.action === 'toggle_visibility' ||
                                  h.action === 'show_element' ||
                                  h.action === 'hide_element' ||
                                  h.action === 'play_animation' ||
                                  h.action === 'play_media' ||
                                  h.action === 'pause_media' ||
                                  h.action === 'toggle_media' ||
                                  h.action === 'mute_media') && (
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-semibold text-slate-500">Target Element</label>
                                    <select
                                      value={h.targetElementId || ''}
                                      onChange={(e) => handleUpdate({ targetElementId: e.target.value })}
                                      className="w-full h-8 bg-white border border-slate-200 rounded px-2 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                                    >
                                      <option value="">-- Select Element --</option>
                                      {allSlideElements.map((el) => {
                                        const isSelf = el.id === selectedElement.id;
                                        return (
                                          <option key={el.id} value={el.id}>
                                            {el.name} {isSelf ? '(This Element)' : `(${el.type})`} • [X: {Math.round(el.x)}, Y: {Math.round(el.y)}]
                                          </option>
                                        );
                                      })}
                                    </select>
                                  </div>
                                )}

                                {/* Slide Destination */}
                                {h.action === 'navigate_slide' && (
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-semibold text-slate-500">Destination</label>
                                    <select
                                      value={h.actionPayload?.navigationTarget || 'next'}
                                      onChange={(e) =>
                                        handleUpdate({
                                          actionPayload: { ...h.actionPayload, navigationTarget: e.target.value as any },
                                        })
                                      }
                                      className="w-full h-7 bg-white border border-slate-200 rounded px-2 text-xs text-slate-800"
                                    >
                                      <option value="next">Next Slide</option>
                                      <option value="prev">Previous Slide</option>
                                      <option value="first">First Slide</option>
                                      <option value="last">Last Slide</option>
                                      <optgroup label="Specific Slides">
                                        {document.slides.map((s, sIdx) => (
                                          <option key={s.id} value={s.id}>
                                            Slide {sIdx + 1}: {s.title || 'Untitled'}
                                          </option>
                                        ))}
                                      </optgroup>
                                    </select>
                                  </div>
                                )}

                                {/* Variables */}
                                {(h.action === 'set_variable' ||
                                  h.action === 'increment_variable' ||
                                  h.action === 'toggle_variable') && (
                                  <div className="space-y-1.5 p-2 bg-white rounded-lg border border-slate-200">
                                    <label className="text-[10px] font-semibold text-slate-600">Variable Name</label>
                                    <input
                                      type="text"
                                      value={h.actionPayload?.variableName || ''}
                                      onChange={(e) =>
                                        handleUpdate({
                                          actionPayload: { ...h.actionPayload, variableName: e.target.value },
                                        })
                                      }
                                      placeholder="e.g. score, attempts, revealed"
                                      className="w-full h-7 bg-slate-50 border border-slate-200 rounded px-2 text-xs font-mono"
                                    />
                                    {h.action === 'set_variable' && (
                                      <input
                                        type="text"
                                        value={String(h.actionPayload?.variableValue ?? '')}
                                        onChange={(e) =>
                                          handleUpdate({
                                            actionPayload: { ...h.actionPayload, variableValue: e.target.value },
                                          })
                                        }
                                        placeholder="Value to assign (e.g. 10, true)"
                                        className="w-full h-7 bg-slate-50 border border-slate-200 rounded px-2 text-xs"
                                      />
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Done & Test Trigger Action Bar */}
                          <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => executeHook(h)}
                                className="inline-flex items-center gap-1.5 text-xs bg-amber-50 hover:bg-amber-100 active:scale-95 text-amber-900 border border-amber-300 px-3 py-1 rounded-lg font-semibold transition cursor-pointer"
                              >
                                <Play className="size-3 fill-amber-700 text-amber-700" />
                                <span>
                                  {h.chainProgressionMode === 'step_by_click' && h.chainSteps && h.chainSteps.length > 0
                                    ? `Test Click ${(Number(runtimeVariables[`__hook_step_${h.id}`] || 0) % h.chainSteps.length) + 1} of ${h.chainSteps.length}`
                                    : 'Test Trigger'}
                                </span>
                              </button>

                              {h.chainProgressionMode === 'step_by_click' && h.chainSteps && h.chainSteps.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setVariable(`__hook_step_${h.id}`, 0)}
                                  className="text-[10px] text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
                                  title="Reset sequence counter back to Click 1"
                                >
                                  Reset to 1
                                </button>
                              )}
                            </div>

                            <button
                              onClick={() => setEditingHookId(null)}
                              className="inline-flex items-center gap-1 text-xs bg-emerald-800 hover:bg-emerald-700 text-white px-3 py-1 rounded-lg font-semibold transition cursor-pointer border border-emerald-900 shadow-2xs"
                            >
                              <Check className="size-3" />
                              <span>Done</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Preset Modal for Keyframe Animations */}
      <AnimationPresetModal
        isOpen={isAnimModalOpen}
        onClose={() => setIsAnimModalOpen(false)}
        selectedElementId={selectedElement?.id}
        selectedElementName={selectedElement?.name}
        onAddAnimation={(anim) => {
          if (selectedElement) {
            addAnimation(selectedElement.id, anim);
          }
        }}
      />

      {/* Visual Condition Rule Builder Modal (No Code Macros) */}
      <ConditionBuilderModal
        isOpen={isConditionModalOpen}
        onClose={() => {
          setIsConditionModalOpen(false);
          setTargetHookForCondition(null);
        }}
        initialRule={targetHookForCondition?.conditionalRule}
        onSaveRule={(rule) => {
          if (selectedElement && targetHookForCondition) {
            updateHook(selectedElement.id, targetHookForCondition.id, {
              conditionalRule: rule,
            });
          }
        }}
      />

      {/* Floating Regex Pattern Library & Shorthand Builder Dialog */}
      <MovableRegexLibraryDialog
        isOpen={isRegexModalOpen}
        onClose={() => setIsRegexModalOpen(false)}
        currentPattern={(selectedElement as any)?.validationRule?.expected}
        currentFlags={(selectedElement as any)?.validationRule?.flags || 'i'}
        currentShorthand={(selectedElement as any)?.validationRule?.shorthand}
        onSelectPattern={(pattern, flags, shorthand, patternName) => {
          if (selectedElement) {
            updateElement(selectedElement.id, {
              validationRule: {
                type: 'regex',
                expected: pattern,
                flags,
                shorthand,
                patternName,
              },
            });
          }
        }}
      />
    </aside>
  );
};
