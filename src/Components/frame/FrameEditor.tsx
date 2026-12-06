import React, { useState, useEffect, useRef } from 'react';
import { useDocumentStore } from '../../store/useDocumentStore';
import {
  FrameElement,
  SlideElement,
  TextElement,
  ShapeElement,
  IconElement,
  ImageElement,
  ScrollDirection,
  GradientConfig,
} from '../../types/schema';
import {
  ArrowLeft,
  Eye,
  Edit3,
  Trash2,
  Copy,
  Layers,
  Square,
  Type,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { ShapeRenderer } from '../canvas/ShapeRenderer';
import { MovableIconPickerDialog } from '../dialogs/MovableIconPickerDialog';
import { mediaRegistry } from '../../utils/mediaRegistry';
import { cn } from '../../utils/cn';

interface TransformState {
  type: 'drag' | 'resize';
  elementId: string;
  startX: number;
  startY: number;
  initX: number;
  initY: number;
  initWidth: number;
  initHeight: number;
  handle?: string;
}

const CVSU_FRAME_GRADIENTS: { name: string; gradient: GradientConfig }[] = [
  { name: 'CvSU Emerald', gradient: { type: 'linear', angle: 135, startColor: '#064e3b', endColor: '#047857' } },
  { name: 'CvSU Gold', gradient: { type: 'linear', angle: 135, startColor: '#92400e', endColor: '#f59e0b' } },
  { name: 'Deep Slate', gradient: { type: 'linear', angle: 135, startColor: '#0f172a', endColor: '#334155' } },
  { name: 'Ocean Cyan', gradient: { type: 'linear', angle: 135, startColor: '#0e7490', endColor: '#06b6d4' } },
  { name: 'Amber Sunset', gradient: { type: 'linear', angle: 135, startColor: '#78350f', endColor: '#d97706' } },
  { name: 'Crimson Rose', gradient: { type: 'linear', angle: 135, startColor: '#881337', endColor: '#e11d48' } },
];

export const FrameEditor: React.FC = () => {
  const {
    document,
    activeSlideId,
    editingFrameId,
    closeFrameEditor,
    updateFrameProperty,
    addFrameChild,
    updateFrameChild,
    deleteFrameChild,
    duplicateFrameChild,
    registerMediaAsset,
  } = useDocumentStore();

  const imageInputRef = useRef<HTMLInputElement>(null);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [isTestScrollMode, setIsTestScrollMode] = useState<boolean>(false);
  const [editorZoom, setEditorZoom] = useState<number>(0.85);
  const [showIconPicker, setShowIconPicker] = useState<boolean>(false);
  const [activeTransform, setActiveTransform] = useState<TransformState | null>(null);

  // Live test scroll position tracking
  const [testScrollPos, setTestScrollPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const activeSlide = document.slides.find((s) => s.id === activeSlideId);
  const frame = activeSlide?.elements.find(
    (el) => el.id === editingFrameId && el.type === 'frame'
  ) as FrameElement | undefined;

  const selectedChild = frame?.children.find((c) => c.id === selectedChildId);

  // Keyboard hotkeys for Frame Editor (Esc to exit, Delete to delete element, Arrow keys to nudge)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (window.document.activeElement?.tagName || '').toLowerCase();
      const isInput = activeTag === 'input' || activeTag === 'textarea' || window.document.activeElement?.getAttribute('contenteditable') === 'true';

      if (e.key === 'Escape') {
        if (selectedChildId) {
          setSelectedChildId(null);
        } else {
          closeFrameEditor();
        }
        return;
      }

      if (isInput) return;

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedChildId && editingFrameId) {
        e.preventDefault();
        deleteFrameChild(editingFrameId, selectedChildId);
        setSelectedChildId(null);
        return;
      }

      if (e.key === 'd' && (e.ctrlKey || e.metaKey) && selectedChildId && editingFrameId) {
        e.preventDefault();
        duplicateFrameChild(editingFrameId, selectedChildId);
        return;
      }

      // Nudge engine inside frame
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && selectedChild && editingFrameId) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        let dx = 0;
        let dy = 0;
        if (e.key === 'ArrowUp') dy = -step;
        if (e.key === 'ArrowDown') dy = step;
        if (e.key === 'ArrowLeft') dx = -step;
        if (e.key === 'ArrowRight') dx = step;

        updateFrameChild(editingFrameId, selectedChild.id, {
          x: Math.max(0, selectedChild.x + dx),
          y: Math.max(0, selectedChild.y + dy),
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedChildId, selectedChild, editingFrameId, closeFrameEditor, deleteFrameChild, duplicateFrameChild, updateFrameChild]);

  // Mouse drag & resize handler for elements inside the frame
  const handlePointerDown = (e: React.PointerEvent, child: SlideElement, handle?: string) => {
    e.stopPropagation();
    setSelectedChildId(child.id);

    if (isTestScrollMode) return;

    setActiveTransform({
      type: handle ? 'resize' : 'drag',
      elementId: child.id,
      startX: e.clientX,
      startY: e.clientY,
      initX: child.x,
      initY: child.y,
      initWidth: child.width,
      initHeight: child.height,
      handle,
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!activeTransform || !editingFrameId || !frame) return;

    const dx = (e.clientX - activeTransform.startX) / editorZoom;
    const dy = (e.clientY - activeTransform.startY) / editorZoom;

    if (activeTransform.type === 'drag') {
      const newX = Math.round(Math.max(0, Math.min(frame.contentWidth - activeTransform.initWidth, activeTransform.initX + dx)));
      const newY = Math.round(Math.max(0, Math.min(frame.contentHeight - activeTransform.initHeight, activeTransform.initY + dy)));
      updateFrameChild(editingFrameId, activeTransform.elementId, { x: newX, y: newY });
    } else if (activeTransform.type === 'resize' && activeTransform.handle) {
      let newW = activeTransform.initWidth;
      let newH = activeTransform.initHeight;
      let newX = activeTransform.initX;
      let newY = activeTransform.initY;

      if (activeTransform.handle.includes('e')) newW = Math.max(20, activeTransform.initWidth + dx);
      if (activeTransform.handle.includes('s')) newH = Math.max(20, activeTransform.initHeight + dy);
      if (activeTransform.handle.includes('w')) {
        const potentialW = activeTransform.initWidth - dx;
        if (potentialW > 20) {
          newW = potentialW;
          newX = activeTransform.initX + dx;
        }
      }
      if (activeTransform.handle.includes('n')) {
        const potentialH = activeTransform.initHeight - dy;
        if (potentialH > 20) {
          newH = potentialH;
          newY = activeTransform.initY + dy;
        }
      }

      updateFrameChild(editingFrameId, activeTransform.elementId, {
        x: Math.round(newX),
        y: Math.round(newY),
        width: Math.round(newW),
        height: Math.round(newH),
      });
    }
  };

  const handlePointerUp = () => {
    setActiveTransform(null);
  };

  if (!frame || !activeSlide || !editingFrameId) {
    return (
      <div className="w-screen h-dvh flex flex-col items-center justify-center bg-slate-900 text-white gap-4">
        <p className="text-lg">No active scrollable frame found for editing.</p>
        <button
          onClick={closeFrameEditor}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-semibold transition"
        >
          Return to Presentation Workspace
        </button>
      </div>
    );
  }

  // Quick insertion helpers for Frame children
  const handleAddText = (kind: 'heading' | 'body' | 'card') => {
    const currentCount = frame.children.length;
    const yOffset = currentCount * 70 + 40;

    if (kind === 'heading') {
      addFrameChild(editingFrameId, {
        name: 'Frame Heading',
        type: 'text',
        x: 40,
        y: yOffset,
        width: Math.min(frame.contentWidth - 80, 520),
        height: 60,
        rotation: 0,
        opacity: 1,
        isLocked: false,
        isHidden: false,
        animations: [],
        interactiveHooks: [],
        content: 'Scrollable Frame Heading',
        fontSize: 28,
        fontFamily: 'Inter',
        fontWeight: 'bold',
        fontStyle: 'normal',
        textAlign: 'left',
        textColor: '#0f172a',
      });
    } else if (kind === 'body') {
      addFrameChild(editingFrameId, {
        name: 'Frame Body',
        type: 'text',
        x: 40,
        y: yOffset,
        width: Math.min(frame.contentWidth - 80, 480),
        height: 90,
        rotation: 0,
        opacity: 1,
        isLocked: false,
        isHidden: false,
        animations: [],
        interactiveHooks: [],
        content: 'This text resides inside the scrollable container. In presentation mode, users can smoothly scroll vertically or horizontally to review long academic passages, step-by-step procedures, or multi-part content.',
        fontSize: 15,
        fontFamily: 'Inter',
        fontWeight: 'normal',
        fontStyle: 'normal',
        textAlign: 'left',
        textColor: '#334155',
      });
    } else if (kind === 'card') {
      // Add a styled card box
      addFrameChild(editingFrameId, {
        name: 'Info Card Container',
        type: 'shape',
        shapeType: 'rounded_rectangle',
        x: 30,
        y: yOffset,
        width: Math.min(frame.contentWidth - 60, 500),
        height: 140,
        rotation: 0,
        opacity: 1,
        isLocked: false,
        isHidden: false,
        animations: [],
        interactiveHooks: [],
        fillColor: '#ffffff',
        fillType: 'solid',
        strokeColor: '#cbd5e1',
        strokeWidth: 1,
        strokeStyle: 'solid',
        borderRadius: 16,
      });
    }
  };

  const handleAddShape = (shapeType: 'rounded_rectangle' | 'circle' | 'star') => {
    const currentCount = frame.children.length;
    const yOffset = currentCount * 80 + 50;

    addFrameChild(editingFrameId, {
      name: `Shape ${shapeType}`,
      type: 'shape',
      shapeType,
      x: 50,
      y: yOffset,
      width: shapeType === 'circle' ? 100 : 200,
      height: 100,
      rotation: 0,
      opacity: 1,
      isLocked: false,
      isHidden: false,
      animations: [],
      interactiveHooks: [],
      fillColor: '#047857',
      fillType: 'gradient',
      gradient: {
        type: 'linear',
        angle: 135,
        startColor: '#064e3b',
        endColor: '#047857',
      },
      strokeColor: '#ffffff',
      strokeWidth: 2,
      strokeStyle: 'solid',
      borderRadius: 12,
    });
  };

  const handleSelectIcon = (icon: any) => {
    const isSolid = (icon.className || '').includes('fa-solid');
    addFrameChild(editingFrameId, {
      name: `${icon.label || icon.id} Icon`,
      type: 'icon',
      iconName: icon.id,
      className: icon.className,
      iconStyle: icon.iconStyle || (isSolid ? 'solid' : 'regular'),
      x: 60,
      y: 60,
      width: 64,
      height: 64,
      rotation: 0,
      opacity: 1,
      isLocked: false,
      isHidden: false,
      animations: [],
      interactiveHooks: [],
      color: '#0284c7',
    });
    setShowIconPicker(false);
  };

  const handleImageFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && frame) {
      const assetMeta = await registerMediaAsset(file);
      const currentCount = frame.children.length;
      const yOffset = currentCount * 80 + 50;
      addFrameChild(editingFrameId, {
        name: file.name.replace(/\.[^/.]+$/, ''),
        type: 'image',
        assetId: assetMeta.id,
        objectFit: 'contain',
        borderRadius: 8,
        x: 40,
        y: yOffset,
        width: 320,
        height: 240,
        rotation: 0,
        opacity: 1,
        isLocked: false,
        isHidden: false,
        animations: [],
        interactiveHooks: [],
      });
      e.target.value = '';
    }
  };

  return (
    <div
      className="w-screen h-dvh flex flex-col bg-slate-900 text-slate-100 overflow-hidden select-none"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Top Header & Ergonomic Action Bar */}
      <header className="h-14 bg-slate-950 border-b border-slate-800 px-4 flex items-center justify-between shrink-0 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={closeFrameEditor}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold rounded-lg text-xs transition border border-slate-700 active:scale-95"
            title="Exit Frame Editor (Esc)"
          >
            <ArrowLeft className="size-4" />
            <span>Save &amp; Return to Slide</span>
          </button>

          <div className="h-5 w-px bg-slate-800" />

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Slide:</span>
            <span className="text-slate-200 font-medium truncate max-w-48">{activeSlide.title}</span>
            <span className="text-slate-600">/</span>
            <span className="text-emerald-400 font-semibold">Frame Container:</span>
            <input
              type="text"
              value={frame.name}
              onChange={(e) => updateFrameProperty(editingFrameId, { name: e.target.value })}
              className="bg-slate-900 border border-slate-700 hover:border-slate-600 focus:border-emerald-500 rounded px-2 py-0.5 text-xs text-white font-medium outline-none"
            />
          </div>
        </div>

        {/* Scroll Mode & Canvas Dimension Controls */}
        <div className="flex items-center gap-4">
          {/* Scroll Direction Switcher */}
          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs">
            <span className="text-slate-400 text-[10px] px-1 font-semibold uppercase">Scroll:</span>
            {(['vertical', 'horizontal', 'both'] as ScrollDirection[]).map((dir) => (
              <button
                key={dir}
                onClick={() => updateFrameProperty(editingFrameId, { scrollDirection: dir })}
                className={cn(
                  'px-2 py-0.5 rounded capitalize font-medium transition text-xs',
                  frame.scrollDirection === dir
                    ? 'bg-emerald-600 text-white shadow-xs font-semibold'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                {dir === 'vertical' ? '↕ Vertical' : dir === 'horizontal' ? '↔ Horizontal' : '⤢ Both'}
              </button>
            ))}
          </div>

          {/* Test Scroll vs Design Mode Switcher */}
          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setIsTestScrollMode(false)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1 rounded font-medium transition',
                !isTestScrollMode ? 'bg-cyan-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              )}
            >
              <Edit3 className="size-3.5" />
              <span>Design Canvas</span>
            </button>
            <button
              onClick={() => setIsTestScrollMode(true)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1 rounded font-medium transition',
                isTestScrollMode ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              )}
            >
              <Eye className="size-3.5" />
              <span>Test Scroll Mode</span>
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800 text-xs text-slate-300">
            <button
              onClick={() => setEditorZoom((z) => Math.max(0.3, z - 0.1))}
              className="px-1.5 py-0.5 hover:bg-slate-800 rounded font-bold"
            >
              -
            </button>
            <span className="font-mono text-[11px] w-10 text-center">{Math.round(editorZoom * 100)}%</span>
            <button
              onClick={() => setEditorZoom((z) => Math.min(2.0, z + 0.1))}
              className="px-1.5 py-0.5 hover:bg-slate-800 rounded font-bold"
            >
              +
            </button>
            <button
              onClick={() => setEditorZoom(0.85)}
              className="text-[10px] text-slate-400 hover:text-white ml-1 px-1 rounded hover:bg-slate-800"
              title="Reset Zoom"
            >
              1:1
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Station */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Frame Element Palette & Layer Stack */}
        <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col shrink-0 z-20">
          <div className="p-3 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono">
              Insert into Frame
            </span>
          </div>

          {/* Insertion Buttons */}
          <div className="p-3 grid grid-cols-2 gap-2 border-b border-slate-800/80">
            <button
              onClick={() => handleAddText('heading')}
              className="flex items-center gap-2 p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-200 transition font-medium"
            >
              <Type className="size-3.5 text-cyan-400" />
              <span>+ Heading</span>
            </button>
            <button
              onClick={() => handleAddText('body')}
              className="flex items-center gap-2 p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-200 transition font-medium"
            >
              <Type className="size-3.5 text-slate-400" />
              <span>+ Paragraph</span>
            </button>
            <button
              onClick={() => handleAddText('card')}
              className="flex items-center gap-2 p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-200 transition font-medium"
            >
              <Square className="size-3.5 text-amber-400" />
              <span>+ Card Box</span>
            </button>
            <button
              onClick={() => handleAddShape('rounded_rectangle')}
              className="flex items-center gap-2 p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-200 transition font-medium"
            >
              <Square className="size-3.5 text-emerald-400" />
              <span>+ Rounded Shape</span>
            </button>
            <button
              onClick={() => handleAddShape('circle')}
              className="flex items-center gap-2 p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-200 transition font-medium"
            >
              <div className="size-3.5 rounded-full border border-emerald-400" />
              <span>+ Circle</span>
            </button>
            <button
              onClick={() => setShowIconPicker(true)}
              className="flex items-center gap-2 p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-200 transition font-medium"
            >
              <Sparkles className="size-3.5 text-pink-400" />
              <span>+ FontAwesome</span>
            </button>
            <button
              onClick={() => imageInputRef.current?.click()}
              className="flex items-center gap-2 p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-200 transition font-medium cursor-pointer col-span-2 justify-center"
            >
              <ImageIcon className="size-3.5 text-emerald-400" />
              <span>+ Image File</span>
            </button>
          </div>

          {/* Quick Virtual Size Presets */}
          <div className="p-3 border-b border-slate-800">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mb-2 font-mono">
              Virtual Canvas Presets
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-[10px]">
              <button
                onClick={() => updateFrameProperty(editingFrameId, { contentWidth: 600, contentHeight: 2400, scrollDirection: 'vertical' })}
                className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-slate-300 font-medium text-center"
              >
                Tall Feed<br /><span className="text-[9px] text-slate-500 font-mono">600x2400</span>
              </button>
              <button
                onClick={() => updateFrameProperty(editingFrameId, { contentWidth: 2600, contentHeight: 600, scrollDirection: 'horizontal' })}
                className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-slate-300 font-medium text-center"
              >
                Wide Strip<br /><span className="text-[9px] text-slate-500 font-mono">2600x600</span>
              </button>
              <button
                onClick={() => updateFrameProperty(editingFrameId, { contentWidth: 1800, contentHeight: 1800, scrollDirection: 'both' })}
                className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-slate-300 font-medium text-center"
              >
                2D Board<br /><span className="text-[9px] text-slate-500 font-mono">1800x1800</span>
              </button>
            </div>
          </div>

          {/* Frame Child Elements Tree */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-800 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Layers className="size-3.5 text-cyan-400" />
                <span>Frame Children ({frame.children.length})</span>
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {frame.children.map((child, idx) => (
                <div
                  key={child.id}
                  onClick={() => setSelectedChildId(child.id)}
                  className={cn(
                    'flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer border transition',
                    selectedChildId === child.id
                      ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                      : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:bg-slate-900'
                  )}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-mono text-[10px] text-slate-500">#{idx + 1}</span>
                    <span className="truncate font-medium">{child.name}</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateFrameChild(editingFrameId, child.id);
                      }}
                      className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
                      title="Duplicate"
                    >
                      <Copy className="size-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteFrameChild(editingFrameId, child.id);
                        if (selectedChildId === child.id) setSelectedChildId(null);
                      }}
                      className="p-1 hover:bg-rose-950 text-slate-400 hover:text-rose-400 rounded"
                      title="Delete"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </div>
                </div>
              ))}

              {frame.children.length === 0 && (
                <div className="p-4 text-center text-slate-500 text-xs italic">
                  Frame has no elements yet. Use the buttons above to add content!
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Center: Dedicated Canvas Station */}
        <main
          className="flex-1 bg-slate-950/80 overflow-auto relative flex items-center justify-center p-12"
          onClick={() => setSelectedChildId(null)}
        >
          {!isTestScrollMode ? (
            /* DESIGN MODE: Unconstrained Virtual Content Workspace */
            <div
              style={{
                transform: `scale(${editorZoom})`,
                transformOrigin: 'top center',
                width: `${frame.contentWidth}px`,
                height: `${frame.contentHeight}px`,
                backgroundColor: frame.backgroundColor || '#ffffff',
                ...(frame.backgroundGradient
                  ? {
                      background:
                        frame.backgroundGradient.type === 'linear'
                          ? `linear-gradient(${frame.backgroundGradient.angle}deg, ${frame.backgroundGradient.startColor}, ${frame.backgroundGradient.endColor})`
                          : `radial-gradient(circle, ${frame.backgroundGradient.startColor}, ${frame.backgroundGradient.endColor})`,
                    }
                  : {}),
              }}
              className="relative shadow-2xl border border-slate-700 transition-all duration-75 select-none"
            >
              {/* Visible Viewport Mask Guide (Above the fold indicator) */}
              <div
                style={{
                  width: `${frame.width}px`,
                  height: `${frame.height}px`,
                }}
                className="absolute top-0 left-0 border-2 border-dashed border-cyan-400/90 pointer-events-none z-50 bg-cyan-500/5 shadow-inner"
              >
                <div className="absolute top-2 left-2 bg-cyan-600/90 text-white text-[10px] font-mono px-2 py-0.5 rounded shadow font-semibold">
                  Initial Viewport Bounds ({frame.width} × {frame.height}px)
                </div>
                <div className="absolute bottom-2 right-2 bg-slate-900/80 text-cyan-300 text-[9px] font-mono px-1.5 py-0.5 rounded border border-cyan-500/30">
                  Fold Boundary
                </div>
              </div>

              {/* Render Children Elements inside Frame */}
              {frame.children.map((child) => {
                const isSelected = selectedChildId === child.id;

                return (
                  <div
                    key={child.id}
                    onPointerDown={(e) => handlePointerDown(e, child)}
                    style={{
                      position: 'absolute',
                      left: `${child.x}px`,
                      top: `${child.y}px`,
                      width: `${child.width}px`,
                      height: `${child.height}px`,
                      transform: `rotate(${child.rotation || 0}deg)`,
                      opacity: child.opacity ?? 1,
                      mixBlendMode: child.blendMode || 'normal',
                      zIndex: child.zIndex || 1,
                    }}
                    className={cn(
                      'cursor-move',
                      isSelected ? 'ring-2 ring-emerald-500 ring-offset-2 ring-offset-slate-900' : 'hover:ring-1 hover:ring-cyan-400/60'
                    )}
                  >
                    {/* Render Child Content */}
                    {child.type === 'text' && (
                      <div
                        style={{
                          fontSize: `${(child as TextElement).fontSize}px`,
                          fontFamily: (child as TextElement).fontFamily,
                          fontWeight: (child as TextElement).fontWeight,
                          color: (child as TextElement).textColor,
                          textAlign: (child as TextElement).textAlign,
                          lineHeight: (child as TextElement).lineHeight || 1.25,
                        }}
                        className="w-full h-full select-none"
                      >
                        {(child as TextElement).content}
                      </div>
                    )}

                    {child.type === 'shape' && (
                      <ShapeRenderer element={child as ShapeElement} />
                    )}

                    {child.type === 'image' && (() => {
                      const imgEl = child as ImageElement;
                      const media = mediaRegistry.getAsset(imgEl.assetId);
                      return (
                        <img
                          src={media?.objectUrl}
                          alt={child.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: imgEl.objectFit || 'contain',
                            borderRadius: `${imgEl.borderRadius || 0}px`,
                          }}
                          className="select-none pointer-events-none"
                        />
                      );
                    })()}

                    {child.type === 'icon' && (() => {
                      const iconEl = child as IconElement;
                      const baseName = (iconEl.iconName || 'star').replace(/^(fa-(solid|regular)\s+fa-|fa-)/, '');
                      const stylePrefix = iconEl.iconStyle === 'regular' ? 'fa-regular' : 'fa-solid';
                      const iconClass = iconEl.className
                        ? iconEl.className.replace(/fa-(regular|solid)/, stylePrefix)
                        : `${stylePrefix} fa-${baseName}`;

                      return (
                        <div
                          style={{ color: iconEl.color || '#0284c7' }}
                          className="w-full h-full flex items-center justify-center select-none"
                        >
                          <i
                            className={iconClass}
                            style={{
                              fontSize: `${Math.min(child.width, child.height) * 0.8}px`,
                              lineHeight: 1,
                            }}
                          />
                        </div>
                      );
                    })()}

                    {/* Resize Handles (When element is selected) */}
                    {isSelected && (
                      <>
                        {['nw', 'ne', 'se', 'sw', 'n', 's', 'e', 'w'].map((handle) => (
                          <div
                            key={handle}
                            onPointerDown={(e) => handlePointerDown(e, child, handle)}
                            className={cn(
                              'absolute size-2.5 bg-emerald-400 border border-white rounded-full shadow-xs cursor-pointer z-50',
                              handle === 'nw' && '-top-1.5 -left-1.5 cursor-nwse-resize',
                              handle === 'ne' && '-top-1.5 -right-1.5 cursor-nesw-resize',
                              handle === 'se' && '-bottom-1.5 -right-1.5 cursor-nwse-resize',
                              handle === 'sw' && '-bottom-1.5 -left-1.5 cursor-nesw-resize',
                              handle === 'n' && '-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize',
                              handle === 's' && '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize',
                              handle === 'e' && 'top-1/2 -right-1.5 -translate-y-1/2 cursor-ew-resize',
                              handle === 'w' && 'top-1/2 -left-1.5 -translate-y-1/2 cursor-ew-resize'
                            )}
                          />
                        ))}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            /* TEST SCROLL MODE: Exact Viewport Interactive Simulator */
            <div className="flex flex-col items-center gap-3">
              <div className="text-xs text-slate-400 flex items-center gap-3 font-mono bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                <span>Viewport: {frame.width} × {frame.height}px</span>
                <span>•</span>
                <span>Virtual Content: {frame.contentWidth} × {frame.contentHeight}px</span>
                <span>•</span>
                <span className="text-emerald-400">Scroll: X={testScrollPos.x}px, Y={testScrollPos.y}px</span>
              </div>

              <div
                style={{
                  width: `${frame.width}px`,
                  height: `${frame.height}px`,
                  borderRadius: `${frame.borderRadius || 0}px`,
                  border: `${frame.borderWidth || 1}px solid ${frame.borderColor || '#334155'}`,
                  overflowY: frame.scrollDirection === 'vertical' || frame.scrollDirection === 'both' ? 'auto' : 'hidden',
                  overflowX: frame.scrollDirection === 'horizontal' || frame.scrollDirection === 'both' ? 'auto' : 'hidden',
                }}
                onScroll={(e) => {
                  const target = e.currentTarget;
                  setTestScrollPos({ x: target.scrollLeft, y: target.scrollTop });
                }}
                className="bg-white shadow-2xl relative"
              >
                {/* Inner Content Area */}
                <div
                  style={{
                    width: `${frame.contentWidth}px`,
                    height: `${frame.contentHeight}px`,
                    backgroundColor: frame.backgroundColor || '#ffffff',
                    ...(frame.backgroundGradient
                      ? {
                          background:
                            frame.backgroundGradient.type === 'linear'
                              ? `linear-gradient(${frame.backgroundGradient.angle}deg, ${frame.backgroundGradient.startColor}, ${frame.backgroundGradient.endColor})`
                              : `radial-gradient(circle, ${frame.backgroundGradient.startColor}, ${frame.backgroundGradient.endColor})`,
                        }
                      : {}),
                  }}
                  className="relative"
                >
                  {frame.children.map((child) => (
                    <div
                      key={child.id}
                      style={{
                        position: 'absolute',
                        left: `${child.x}px`,
                        top: `${child.y}px`,
                        width: `${child.width}px`,
                        height: `${child.height}px`,
                        transform: `rotate(${child.rotation || 0}deg)`,
                        opacity: child.opacity ?? 1,
                        mixBlendMode: child.blendMode || 'normal',
                      }}
                    >
                      {child.type === 'text' && (
                        <div
                          style={{
                            fontSize: `${(child as TextElement).fontSize}px`,
                            fontFamily: (child as TextElement).fontFamily,
                            fontWeight: (child as TextElement).fontWeight,
                            color: (child as TextElement).textColor,
                            textAlign: (child as TextElement).textAlign,
                            lineHeight: (child as TextElement).lineHeight || 1.25,
                          }}
                          className="w-full h-full select-text"
                        >
                          {(child as TextElement).content}
                        </div>
                      )}

                      {child.type === 'shape' && (
                        <ShapeRenderer element={child as ShapeElement} />
                      )}

                      {child.type === 'image' && (() => {
                        const imgEl = child as ImageElement;
                        const media = mediaRegistry.getAsset(imgEl.assetId);
                        return (
                          <img
                            src={media?.objectUrl}
                            alt={child.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: imgEl.objectFit || 'contain',
                              borderRadius: `${imgEl.borderRadius || 0}px`,
                            }}
                            className="select-none pointer-events-none"
                          />
                        );
                      })()}

                      {child.type === 'icon' && (() => {
                        const iconEl = child as IconElement;
                        const baseName = (iconEl.iconName || 'star').replace(/^(fa-(solid|regular)\s+fa-|fa-)/, '');
                        const stylePrefix = iconEl.iconStyle === 'regular' ? 'fa-regular' : 'fa-solid';
                        const iconClass = iconEl.className
                          ? iconEl.className.replace(/fa-(regular|solid)/, stylePrefix)
                          : `${stylePrefix} fa-${baseName}`;

                        return (
                          <div
                            style={{ color: iconEl.color || '#0284c7' }}
                            className="w-full h-full flex items-center justify-center"
                          >
                            <i
                              className={iconClass}
                              style={{
                                fontSize: `${Math.min(child.width, child.height) * 0.8}px`,
                                lineHeight: 1,
                              }}
                            />
                          </div>
                        );
                      })()}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Right Side: Properties Inspector for Frame or Selected Child */}
        <aside className="w-80 bg-slate-950 border-l border-slate-800 flex flex-col shrink-0 z-20 overflow-y-auto p-4 space-y-4">
          {selectedChild ? (
            /* Selected Element Inspector */
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider font-mono">
                  {selectedChild.name}
                </span>
                <span className="text-[10px] text-slate-500 font-mono capitalize">{selectedChild.type}</span>
              </div>

              {/* Coordinates */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 uppercase font-semibold font-mono">Coordinates &amp; Size</span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-900 border border-slate-800 rounded px-2 py-1 flex items-center justify-between">
                    <span className="text-slate-500">X</span>
                    <input
                      type="number"
                      value={selectedChild.x}
                      onChange={(e) => updateFrameChild(editingFrameId, selectedChild.id, { x: Number(e.target.value) })}
                      className="w-16 bg-transparent text-right font-mono text-white text-xs outline-none"
                    />
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded px-2 py-1 flex items-center justify-between">
                    <span className="text-slate-500">Y</span>
                    <input
                      type="number"
                      value={selectedChild.y}
                      onChange={(e) => updateFrameChild(editingFrameId, selectedChild.id, { y: Number(e.target.value) })}
                      className="w-16 bg-transparent text-right font-mono text-white text-xs outline-none"
                    />
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded px-2 py-1 flex items-center justify-between">
                    <span className="text-slate-500">W</span>
                    <input
                      type="number"
                      value={selectedChild.width}
                      onChange={(e) => updateFrameChild(editingFrameId, selectedChild.id, { width: Number(e.target.value) })}
                      className="w-16 bg-transparent text-right font-mono text-white text-xs outline-none"
                    />
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded px-2 py-1 flex items-center justify-between">
                    <span className="text-slate-500">H</span>
                    <input
                      type="number"
                      value={selectedChild.height}
                      onChange={(e) => updateFrameChild(editingFrameId, selectedChild.id, { height: Number(e.target.value) })}
                      className="w-16 bg-transparent text-right font-mono text-white text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Text Properties */}
              {selectedChild.type === 'text' && (
                <div className="space-y-3 border-t border-slate-800 pt-3">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold font-mono">Typography</span>
                  <textarea
                    value={(selectedChild as TextElement).content}
                    onChange={(e) => updateFrameChild(editingFrameId, selectedChild.id, { content: e.target.value })}
                    rows={4}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white outline-none focus:border-cyan-500"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-slate-500">Font Size (px)</span>
                      <input
                        type="number"
                        value={(selectedChild as TextElement).fontSize}
                        onChange={(e) => updateFrameChild(editingFrameId, selectedChild.id, { fontSize: Number(e.target.value) })}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500">Text Color</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <input
                          type="color"
                          value={(selectedChild as TextElement).textColor || '#0f172a'}
                          onChange={(e) => updateFrameChild(editingFrameId, selectedChild.id, { textColor: e.target.value })}
                          className="size-7 rounded border border-slate-700 bg-transparent cursor-pointer"
                        />
                        <span className="text-xs font-mono text-slate-400">{(selectedChild as TextElement).textColor}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Shape Properties */}
              {selectedChild.type === 'shape' && (
                <div className="space-y-3 border-t border-slate-800 pt-3">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold font-mono">Shape Style</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-slate-500">Fill Color</span>
                      <input
                        type="color"
                        value={(selectedChild as ShapeElement).fillColor}
                        onChange={(e) => updateFrameChild(editingFrameId, selectedChild.id, { fillColor: e.target.value })}
                        className="w-full h-8 rounded border border-slate-700 bg-transparent cursor-pointer"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500">Stroke Color</span>
                      <input
                        type="color"
                        value={(selectedChild as ShapeElement).strokeColor}
                        onChange={(e) => updateFrameChild(editingFrameId, selectedChild.id, { strokeColor: e.target.value })}
                        className="w-full h-8 rounded border border-slate-700 bg-transparent cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Image Properties */}
              {selectedChild.type === 'image' && (
                <div className="space-y-3 border-t border-slate-800 pt-3">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold font-mono">Image Style</span>
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-500 font-medium block">Object Fit</span>
                    <div className="grid grid-cols-3 gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-xs">
                      {(['contain', 'cover', 'fill'] as const).map((fit) => (
                        <button
                          key={fit}
                          type="button"
                          onClick={() => updateFrameChild(editingFrameId, selectedChild.id, { objectFit: fit })}
                          className={cn(
                            'py-1 rounded capitalize text-center transition cursor-pointer',
                            (selectedChild as ImageElement).objectFit === fit
                              ? 'bg-emerald-700 text-white font-semibold'
                              : 'text-slate-400 hover:text-white'
                          )}
                        >
                          {fit}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500">Corner Radius (px)</span>
                    <input
                      type="number"
                      value={(selectedChild as ImageElement).borderRadius || 0}
                      onChange={(e) => updateFrameChild(editingFrameId, selectedChild.id, { borderRadius: Number(e.target.value) })}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Opacity & Blend Mode */}
              <div className="space-y-2 border-t border-slate-800 pt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Opacity</span>
                  <span className="font-mono text-white">{Math.round((selectedChild.opacity ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={selectedChild.opacity ?? 1}
                  onChange={(e) => updateFrameChild(editingFrameId, selectedChild.id, { opacity: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          ) : (
            /* Frame Container Global Properties */
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-2">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider font-mono">
                  Frame Container Settings
                </span>
                <p className="text-[10px] text-slate-400">Viewport &amp; Virtual Scroll Boundaries</p>
              </div>

              {/* Viewport Dimensions (Visible window on slide) */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 uppercase font-semibold font-mono">
                  Viewport Window (On Slide)
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-slate-500">Width</span>
                    <input
                      type="number"
                      value={frame.width}
                      onChange={(e) => updateFrameProperty(editingFrameId, { width: Number(e.target.value) })}
                      className="w-16 bg-transparent text-right font-mono text-white text-xs outline-none"
                    />
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-slate-500">Height</span>
                    <input
                      type="number"
                      value={frame.height}
                      onChange={(e) => updateFrameProperty(editingFrameId, { height: Number(e.target.value) })}
                      className="w-16 bg-transparent text-right font-mono text-white text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Virtual Content Dimensions (Inner scrollable workspace) */}
              <div className="space-y-2 border-t border-slate-800 pt-3">
                <span className="text-[10px] text-slate-400 uppercase font-semibold font-mono">
                  Virtual Content Canvas Size
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-slate-500">Content W</span>
                    <input
                      type="number"
                      value={frame.contentWidth}
                      onChange={(e) => updateFrameProperty(editingFrameId, { contentWidth: Number(e.target.value) })}
                      className="w-16 bg-transparent text-right font-mono text-white text-xs outline-none"
                    />
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-slate-500">Content H</span>
                    <input
                      type="number"
                      value={frame.contentHeight}
                      onChange={(e) => updateFrameProperty(editingFrameId, { contentHeight: Number(e.target.value) })}
                      className="w-16 bg-transparent text-right font-mono text-white text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Frame Background Color & Gradients */}
              <div className="space-y-2 border-t border-slate-800 pt-3">
                <span className="text-[10px] text-slate-400 uppercase font-semibold font-mono">
                  Frame Background
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={frame.backgroundColor || '#ffffff'}
                    onChange={(e) => updateFrameProperty(editingFrameId, { backgroundColor: e.target.value, backgroundGradient: undefined })}
                    className="size-8 rounded border border-slate-700 bg-transparent cursor-pointer"
                  />
                  <span className="text-xs font-mono text-slate-300">{frame.backgroundColor || '#ffffff'}</span>
                </div>

                <div className="space-y-1.5 pt-1">
                  <span className="text-[9px] text-slate-500 font-semibold uppercase">Academic Presets</span>
                  <div className="grid grid-cols-3 gap-1">
                    {CVSU_FRAME_GRADIENTS.map((p) => (
                      <button
                        key={p.name}
                        onClick={() => updateFrameProperty(editingFrameId, { backgroundGradient: { ...p.gradient } })}
                        style={{
                          background: `linear-gradient(${p.gradient.angle}deg, ${p.gradient.startColor}, ${p.gradient.endColor})`,
                        }}
                        className="h-5 rounded text-[8px] font-semibold text-white truncate px-1 shadow-xs hover:scale-105 transition"
                        title={p.name}
                      >
                        {p.name.replace('CvSU ', '')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Frame Borders & Corner Radius */}
              <div className="space-y-2 border-t border-slate-800 pt-3">
                <span className="text-[10px] text-slate-400 uppercase font-semibold font-mono">
                  Borders &amp; Corner Radius
                </span>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Corner Radius</span>
                    <span className="font-mono text-white">{frame.borderRadius || 0}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    value={frame.borderRadius || 0}
                    onChange={(e) => updateFrameProperty(editingFrameId, { borderRadius: Number(e.target.value) })}
                    className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Border Width</span>
                    <span className="font-mono text-white">{frame.borderWidth || 1}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={frame.borderWidth || 1}
                    onChange={(e) => updateFrameProperty(editingFrameId, { borderWidth: Number(e.target.value) })}
                    className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* FontAwesome Icon Picker Dialog (Modal) */}
      {showIconPicker && (
        <MovableIconPickerDialog
          isOpen={showIconPicker}
          onClose={() => setShowIconPicker(false)}
          onSelectIcon={handleSelectIcon}
        />
      )}

      {/* Hidden Image Ingestion Input */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
        className="hidden"
        onChange={handleImageFileSelected}
      />
    </div>
  );
};
