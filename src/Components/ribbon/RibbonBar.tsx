import React, { useState, useEffect, useRef } from 'react';
import {
  useDocumentStore,
  RibbonTab,
} from '../../store/useDocumentStore';
import {
  Play,
  RotateCcw,
  RotateCw,
  Plus,
  Trash2,
  Copy,
  Type,
  CheckSquare,
  MousePointer,
  HelpCircle,
  Save,
  Home,
  Monitor,
  Tv,
  ChevronDown,
  ChevronUp,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  ArrowUpToLine,
  ArrowDownToLine,
  Layers,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Info,
  FileDown,
  FileSpreadsheet,
  FilePlus,
  Palette,
  Maximize2,
  Image as ImageIcon,
  Video,
  Volume2,
  FolderOpen,
} from 'lucide-react';
import {
  SlideTransitionType,
  SlideTransition,
  ShapeType,
  TextElement,
  ShapeElement,
  AnimationPreset,
  TableThemeType,
} from '../../types/schema';
import { cn } from '../../utils/cn';
import { ShapesDropdownMenu } from './ShapesDropdownMenu';
import { TableDropdownMenu } from './TableDropdownMenu';
import { TABLE_THEME_PRESETS } from '../../utils/tableFormulaEvaluator';
import { MovableIconPickerDialog } from '../dialogs/MovableIconPickerDialog';
import { AnimationPresetModal } from '../dialogs/AnimationPresetModal';
import { IconDefinition } from '../../data/iconLibrary';
import { fetchSystemAndPresetFonts } from '../../utils/fontManager';
import { WindowControls } from '../common/WindowControls';
import {
  playElementAnimation,
  playSlideTransitionPreview,
  BEZIER_EASING_PRESETS,
} from '../../utils/animationEngine';

export const RibbonBar: React.FC = () => {
  const {
    document,
    activeRibbonTab,
    setRibbonTab,
    setView,
    undo,
    redo,
    history,
    addSlide,
    deleteSlide,
    duplicateSlide,
    activeSlideId,
    addElement,
    selectedElementIds,
    updateElement,
    bringElementForward,
    sendElementBackward,
    bringElementToFront,
    sendElementToBack,
    updateSlideBackground,
    updateSlideTransition,
    addAnimation,
    startPresentation,
    updateManifest,
    registerMediaAsset,
    loadKqsFile,
    mediaLoadProgress,
  } = useDocumentStore();

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const kqsInputRef = useRef<HTMLInputElement>(null);

  const [isRibbonCollapsed, setIsRibbonCollapsed] = useState(false);
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const [isAnimPresetModalOpen, setIsAnimPresetModalOpen] = useState(false);
  const [availableFonts, setAvailableFonts] = useState<string[]>([]);

  // Fetch available fonts on mount
  useEffect(() => {
    fetchSystemAndPresetFonts().then((fonts) => setAvailableFonts(fonts));
  }, []);

  // Throttled background color updates via rAF to avoid compositor chokes
  const bgRafRef = useRef<number | null>(null);
  const handleSlideBackgroundChange = (color: string) => {
    if (bgRafRef.current) cancelAnimationFrame(bgRafRef.current);
    bgRafRef.current = requestAnimationFrame(() => {
      if (activeSlideId) {
        updateSlideBackground(activeSlideId, color);
      }
    });
  };

  const activeSlide = document.slides.find((s) => s.id === activeSlideId);
  const selectedElementId = selectedElementIds[0];
  const selectedElement = activeSlide?.elements.find((el) => el.id === selectedElementId);

  const handleImageFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const assetMeta = await registerMediaAsset(file);
      addElement({
        name: file.name.replace(/\.[^/.]+$/, ''),
        type: 'image',
        assetId: assetMeta.id,
        objectFit: 'contain',
        borderRadius: 8,
        x: 340,
        y: 180,
        width: 480,
        height: 360,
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

  const handleVideoFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const assetMeta = await registerMediaAsset(file);
      addElement({
        name: file.name.replace(/\.[^/.]+$/, ''),
        type: 'media',
        mediaType: 'video',
        assetId: assetMeta.id,
        autoPlay: false,
        loop: false,
        showControls: true,
        x: 320,
        y: 180,
        width: 640,
        height: 360,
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

  const handleAudioFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const assetMeta = await registerMediaAsset(file);
      addElement({
        name: file.name.replace(/\.[^/.]+$/, ''),
        type: 'media',
        mediaType: 'audio',
        assetId: assetMeta.id,
        autoPlay: false,
        loop: false,
        showControls: true,
        x: 340,
        y: 240,
        width: 440,
        height: 120,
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

  const handleKqsFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await loadKqsFile(file);
      e.target.value = '';
    }
  };

  // Helper for adding text
  const handleAddText = () => {
    addElement({
      name: 'Text Box',
      type: 'text',
      content: 'Click or double click to type',
      x: 350,
      y: 350,
      width: 440,
      height: 90,
      rotation: 0,
      opacity: 1,
      isLocked: false,
      isHidden: false,
      fontSize: 32,
      fontFamily: 'Inter, sans-serif',
      fontWeight: 'normal',
      fontStyle: 'normal',
      textAlign: 'left',
      verticalAlign: 'top',
      textColor: '#0f172a',
      animations: [],
      interactiveHooks: [],
    });
  };

  // Helper for adding shape from dropdown
  const handleSelectShape = (shapeType: ShapeType) => {
    const isRect = shapeType === 'rectangle' || shapeType === 'rounded_rectangle';
    addElement({
      name: shapeType.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      type: 'shape',
      shapeType,
      fillColor: '#e0f2fe',
      strokeColor: '#2563eb',
      strokeWidth: 2,
      borderRadius: shapeType === 'rounded_rectangle' ? 16 : 0,
      x: 350,
      y: 350,
      width: 220,
      height: isRect ? 140 : 220,
      rotation: 0,
      opacity: 1,
      isLocked: false,
      isHidden: false,
      animations: [],
      interactiveHooks: [],
    });
  };

  // Helper for adding icon from modal
  const handleSelectIcon = (icon: IconDefinition & { iconStyle?: 'solid' | 'regular' }) => {
    const isSolid = icon.className.includes('fa-solid');
    addElement({
      name: `${icon.label} Icon`,
      type: 'icon',
      iconName: icon.id,
      className: icon.className,
      iconStyle: icon.iconStyle || (isSolid ? 'solid' : 'regular'),
      color: '#1d4ed8',
      x: 380,
      y: 350,
      width: 140,
      height: 140,
      rotation: 0,
      opacity: 1,
      isLocked: false,
      isHidden: false,
      animations: [],
      interactiveHooks: [],
    });
  };

  // Helper for adding interactive components
  const handleAddInteractiveInput = () => {
    addElement({
      name: 'Interactive Input Field',
      type: 'interactive',
      interactiveKind: 'input_field',
      placeholder: 'Student answer here...',
      defaultValue: '',
      variableBinding: 'ans_var',
      points: 1,
      validationRule: {
        type: 'regex',
        expected: '^[a-zA-Z]+$',
        flags: 'i',
        shorthand: 'Has letters only (no numbers or symbols)',
        patternName: 'Letters Only',
      },
      feedbackOnSuccess: '✅ Correct response!',
      feedbackOnFailure: '❌ Please check your answer.',
      x: 300,
      y: 400,
      width: 560,
      height: 70,
      rotation: 0,
      opacity: 1,
      isLocked: false,
      isHidden: false,
      animations: [],
      interactiveHooks: [],
    });
  };

  const handleAddInteractiveButton = () => {
    addElement({
      name: 'Interactive Action Button',
      type: 'interactive',
      interactiveKind: 'button',
      label: '⚡ Trigger Action',
      variant: 'primary',
      action: { type: 'trigger_hook' },
      x: 350,
      y: 450,
      width: 280,
      height: 60,
      rotation: 0,
      opacity: 1,
      isLocked: false,
      isHidden: false,
      animations: [],
      interactiveHooks: [],
    });
  };

  const handleAddQuiz = () => {
    addElement({
      name: 'Interactive Quiz Card',
      type: 'interactive',
      interactiveKind: 'quiz_card',
      question: 'Which component stores energy in chloroplasts?',
      options: [
        { id: '1', text: 'Stroma', isCorrect: false },
        { id: '2', text: 'ATP & NADPH', isCorrect: true },
        { id: '3', text: 'Ribosome', isCorrect: false },
      ],
      points: 10,
      showFeedbackImmediately: true,
      explanation: 'Light-dependent reactions yield ATP & NADPH in the thylakoid membranes.',
      x: 250,
      y: 250,
      width: 640,
      height: 380,
      rotation: 0,
      opacity: 1,
      isLocked: false,
      isHidden: false,
      animations: [],
      interactiveHooks: [],
    });
  };

  const handleInsertTable = (options: {
    rows: number;
    cols: number;
    headers?: string[];
    data?: string[][];
    theme?: TableThemeType;
  }) => {
    const themeKey = options.theme && options.theme !== 'custom' ? options.theme : 'cvsu_emerald';
    const themePreset = TABLE_THEME_PRESETS[themeKey];

    const cols = options.cols || 3;
    const rows = options.rows || 3;
    const headers = options.headers || Array.from({ length: cols }, (_, i) => `Col ${i + 1}`);
    const data =
      options.data || Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''));

    const width = Math.min(Math.max(480, cols * 140), 1050);
    const height = Math.min(Math.max(200, (rows + 1) * 44), 600);

    addElement({
      name: `Table (${cols}×${rows})`,
      type: 'table',
      rows,
      cols,
      headers,
      data,
      headerBgColor: themePreset.headerBgColor,
      headerTextColor: themePreset.headerTextColor,
      cellBgColor: themePreset.cellBgColor,
      cellTextColor: themePreset.cellTextColor,
      borderColor: themePreset.borderColor,
      borderWidth: 1,
      cellPadding: 10,
      zebraStriping: themePreset.zebraStriping,
      zebraColor: themePreset.zebraColor,
      textAlign: 'left',
      tableTheme: themeKey,
      summaryRow: {
        enabled: false,
        label: 'Total',
        operations: Array.from({ length: cols }, () => 'none'),
      },
      x: 240,
      y: 200,
      width,
      height,
      rotation: 0,
      opacity: 1,
      isLocked: false,
      isHidden: false,
      animations: [],
      interactiveHooks: [],
    });
  };

  const handleAddScrollFrame = () => {
    addElement({
      name: 'Scrollable Frame',
      type: 'frame',
      x: 320,
      y: 120,
      width: 540,
      height: 640,
      rotation: 0,
      opacity: 1,
      isLocked: false,
      isHidden: false,
      animations: [],
      interactiveHooks: [],
      contentWidth: 540,
      contentHeight: 1800,
      scrollDirection: 'vertical',
      backgroundColor: '#ffffff',
      borderColor: '#94a3b8',
      borderWidth: 1,
      borderRadius: 16,
      showScrollbars: true,
      children: [
        {
          id: `el_${Date.now()}_1`,
          name: 'Frame Header',
          type: 'text',
          x: 32,
          y: 32,
          width: 476,
          height: 50,
          rotation: 0,
          opacity: 1,
          zIndex: 1,
          isLocked: false,
          isHidden: false,
          animations: [],
          interactiveHooks: [],
          content: 'Scrollable Content Frame',
          fontSize: 26,
          fontFamily: 'Inter',
          fontWeight: 'bold',
          fontStyle: 'normal',
          textAlign: 'left',
          textColor: '#0f172a',
        },
        {
          id: `el_${Date.now()}_2`,
          name: 'Intro Text',
          type: 'text',
          x: 32,
          y: 90,
          width: 476,
          height: 120,
          rotation: 0,
          opacity: 1,
          zIndex: 2,
          isLocked: false,
          isHidden: false,
          animations: [],
          interactiveHooks: [],
          content: 'This frame enables clean vertical, horizontal, or bidirectional scrolling. Double-click this frame to open the dedicated Frame Editor where you can design unconstrained content without zoom conflicts.',
          fontSize: 15,
          fontFamily: 'Inter',
          fontWeight: 'normal',
          fontStyle: 'normal',
          textAlign: 'left',
          textColor: '#475569',
        },
        {
          id: `el_${Date.now()}_3`,
          name: 'Step 1 Card',
          type: 'shape',
          shapeType: 'rounded_rectangle',
          x: 32,
          y: 230,
          width: 476,
          height: 160,
          rotation: 0,
          opacity: 1,
          zIndex: 3,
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
          borderRadius: 16,
        },
      ],
    });
  };

  const tabs: { id: RibbonTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'files', label: 'Files' },
    { id: 'insert', label: 'Insert' },
    { id: 'transitions', label: 'Transitions' },
    { id: 'animations', label: 'Animations' },
    { id: 'functions', label: 'Functions' },
    { id: 'presentation', label: 'Presentation' },
    { id: 'review', label: 'Review' },
  ];

  return (
    <header className="bg-[#f4f7fc] border-b border-slate-200 text-slate-800 select-none flex flex-col shrink-0 shadow-xl shadow-slate-900/[0.08] z-30">
      {/* Subtle Academic Heritage Top Accent Line (CvSU Green & Gold) */}
      <div className="h-1 w-full bg-gradient-to-r from-blue-950 via-blue-700 to-sky-400 shrink-0" />

      {/* Top Application Bar & Frameless Window Titlebar */}
      <div
        className="h-11 px-5 flex items-center justify-between border-b border-slate-200/80 text-xs bg-white select-none"
        data-tauri-drag-region
      >
        {/* Left: Brand Identity & Title */}
        <div className="flex items-center gap-2.5 shrink-0" data-tauri-drag-region="false">
          <button
            onClick={() => setView('home')}
            className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-blue-50 text-slate-900 font-semibold transition active:scale-[0.98] cursor-pointer"
            title="Go to Homepage (Recent Files & Templates)"
          >
            <span className="size-8 rounded-lg bg-gradient-to-br from-[#123b78] via-blue-700 to-indigo-600 text-white font-black flex items-center justify-center text-sm shadow-lg shadow-blue-900/25 border border-blue-500/40">
              K
            </span>
            <span className="text-slate-900 font-extrabold tracking-tight text-base">KinetiQ Slides</span>
          </button>

          <span className="text-slate-300">/</span>

          {/* Document Title with Clean Focus Ring */}
          <input
            type="text"
            value={document.manifest.title}
            onChange={(e) => updateManifest({ title: e.target.value })}
            className="bg-slate-50 hover:bg-blue-50 focus:bg-white text-slate-800 px-3 py-1.5 rounded-lg font-semibold border border-slate-200 focus:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/20 w-64 text-xs transition truncate"
            placeholder="Presentation Title"
          />
        </div>

        {/* Center: Draggable Spacer */}
        <div className="flex-1 h-full min-w-4" data-tauri-drag-region />

        {/* Media Loading / Hydration Status Indicator */}
        {mediaLoadProgress && (
          <div className="flex items-center gap-2 bg-blue-50 text-blue-800 border border-blue-300 px-3 py-0.5 rounded-full text-[11px] font-mono animate-pulse shadow-xs mr-2">
            <span className="size-2 rounded-full bg-blue-600 animate-ping" />
            <span>Hydrating media ({mediaLoadProgress.loaded}/{mediaLoadProgress.total})...</span>
          </div>
        )}

        {/* Right: Quick Access, Present CTA & Windows 10 Controls */}
        <div className="flex items-center gap-1.5 h-full shrink-0" data-tauri-drag-region="false">
          <button
            onClick={() => setView('backstage')}
            className="size-8 rounded-lg flex items-center justify-center hover:bg-blue-50 text-slate-600 hover:text-blue-800 transition cursor-pointer"
            title="Save / Backstage (Ctrl+S)"
          >
            <Save className="size-3.5" />
          </button>
          <button
            onClick={undo}
            disabled={history.past.length === 0}
            className={cn(
               'size-8 rounded-lg flex items-center justify-center transition cursor-pointer',
              history.past.length > 0
                ? 'hover:bg-slate-200/70 text-slate-600 hover:text-slate-900'
                : 'text-slate-300 cursor-not-allowed opacity-40'
            )}
            title="Undo (Ctrl+Z)"
          >
            <RotateCcw className="size-3.5" />
          </button>
          <button
            onClick={redo}
            disabled={history.future.length === 0}
            className={cn(
               'size-8 rounded-lg flex items-center justify-center transition cursor-pointer',
              history.future.length > 0
                ? 'hover:bg-slate-200/70 text-slate-600 hover:text-slate-900'
                : 'text-slate-300 cursor-not-allowed opacity-40'
            )}
            title="Redo (Ctrl+Y)"
          >
            <RotateCw className="size-3.5" />
          </button>

          <span className="h-4 w-px bg-slate-200 mx-1" />

          {/* Academic Blue CTA Present Button */}
          <button
            onClick={() => startPresentation('fullscreen')}
            className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 bg-gradient-to-r from-blue-800 via-blue-700 to-indigo-700 text-white font-bold hover:from-blue-700 hover:to-indigo-600 active:scale-[0.98] transition text-xs cursor-pointer shadow-lg shadow-blue-900/25 border border-blue-600/50 mr-2"
          >
            <Play className="size-3" fill="currentColor" />
            <span>Present</span>
          </button>

          {/* Windows 10 Frameless Controls */}
          <WindowControls />
        </div>
      </div>

      {/* Ribbon Navigation Tabs Bar */}
      <nav className="h-9 flex items-center justify-between px-5 bg-[#142544] border-b border-[#0e1c35] text-xs shadow-inner">
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setRibbonTab(tab.id);
                if (isRibbonCollapsed) setIsRibbonCollapsed(false);
              }}
              className={cn(
                 'px-4 py-1.5 mx-0.5 transition text-xs font-bold rounded-lg border cursor-pointer',
                activeRibbonTab === tab.id
                  ? 'bg-white text-blue-900 border-white shadow-md shadow-black/10'
                  : 'text-slate-300 hover:text-white hover:bg-white/10 border-transparent hover:border-white/10'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Ribbon Collapse / Expand Toggle Button */}
        <button
          onClick={() => setIsRibbonCollapsed((prev) => !prev)}
          className="size-7 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
          title={isRibbonCollapsed ? 'Expand Ribbon (Ctrl+F1)' : 'Collapse Ribbon (Ctrl+F1)'}
        >
          {isRibbonCollapsed ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
        </button>
      </nav>

      {/* Ribbon Command Strip with Grouped Pods (Collapsible) */}
      {!isRibbonCollapsed && (
        <div className="w-full overflow-x-auto border-b border-slate-200 bg-gradient-to-b from-[#eaf0fa] via-[#f5f8fd] to-[#eef3fa] shadow-inner">
          {/* =========================================================================
              TAB: HOME (Primary Presentation Authoring Tools)
             ========================================================================= */}
          {activeRibbonTab === 'home' && (
            <div className="flex items-center gap-2.5 min-h-24 py-2 px-4 mx-2">
              {/* POD 1: SLIDES */}
              <div className="flex flex-col items-center justify-between h-full px-2.5 py-1 rounded-xl bg-white border border-white shadow-lg shadow-slate-900/[0.07] ring-1 ring-slate-200/80">
                <div className="flex items-center gap-1">
                  {/* Large New Slide */}
                  <button
                    onClick={() => addSlide()}
                    className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition-all duration-150 cursor-pointer min-w-18 h-16 hover:shadow-sm"
                    title="Add Blank Slide (Ctrl+M)"
                  >
                    <Plus className="size-6 text-blue-600" />
                    <span className="text-xs mt-1 font-medium">New Slide</span>
                  </button>

                  {/* Compact Duplicate & Delete */}
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => activeSlideId && duplicateSlide(activeSlideId)}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-slate-100 text-slate-700 text-[11px] transition cursor-pointer"
                      title="Duplicate Slide"
                    >
                      <Copy className="size-3.5 text-slate-500" />
                      <span>Duplicate</span>
                    </button>
                    <button
                      onClick={() => activeSlideId && deleteSlide(activeSlideId)}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-rose-50 text-slate-700 hover:text-rose-600 text-[11px] transition cursor-pointer"
                      title="Delete Slide"
                    >
                      <Trash2 className="size-3.5 text-slate-400 hover:text-rose-600" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
                <span className="text-[9px] text-blue-500 uppercase tracking-[0.2em] font-extrabold">Slides</span>
              </div>

              <div className="h-24 w-px bg-gradient-to-b from-transparent via-blue-200 to-transparent" />

              {/* POD 2: FONT & TYPOGRAPHY */}
              <div className="flex flex-col items-center justify-between h-full px-2.5 py-1 rounded-xl bg-white border border-white shadow-lg shadow-slate-900/[0.07] ring-1 ring-slate-200/80">
                <div className="flex flex-col gap-1.5">
                  {/* Row 1: Font Family & Size */}
                  <div className="flex items-center gap-1.5">
                    {/* Font Family Select */}
                    <select
                      value={selectedElement?.type === 'text' ? (selectedElement as TextElement).fontFamily : 'Inter, sans-serif'}
                      onChange={(e) => {
                        if (selectedElementId) {
                          updateElement(selectedElementId, { fontFamily: e.target.value });
                        }
                      }}
                      className="h-8 w-36 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-lg px-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500 cursor-pointer"
                      title="Font Family (System & Presets)"
                    >
                      {availableFonts.map((font) => (
                        <option key={font} value={font} style={{ fontFamily: font }}>
                          {font}
                        </option>
                      ))}
                    </select>

                    {/* Font Size Input */}
                    <input
                      type="number"
                      min={10}
                      max={120}
                      value={selectedElement?.type === 'text' ? (selectedElement as TextElement).fontSize : 32}
                      onChange={(e) => {
                        if (selectedElementId) {
                          updateElement(selectedElementId, { fontSize: Number(e.target.value) });
                        }
                      }}
                      className="h-8 w-14 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-lg px-1.5 text-xs text-slate-800 text-center font-mono focus:outline-none focus:border-blue-500"
                      title="Font Size (px)"
                    />

                    {/* Increase & Decrease Font Size */}
                    <button
                      onClick={() => {
                        if (selectedElement?.type === 'text') {
                          const current = (selectedElement as TextElement).fontSize || 32;
                          updateElement(selectedElementId, { fontSize: current + 2 });
                        }
                      }}
                      className="h-7 px-1.5 rounded-md hover:bg-slate-100 text-slate-700 font-bold text-xs transition cursor-pointer"
                      title="Increase Font Size"
                    >
                      A<sup>+</sup>
                    </button>
                    <button
                      onClick={() => {
                        if (selectedElement?.type === 'text') {
                          const current = (selectedElement as TextElement).fontSize || 32;
                          updateElement(selectedElementId, { fontSize: Math.max(10, current - 2) });
                        }
                      }}
                      className="h-7 px-1.5 rounded-md hover:bg-slate-100 text-slate-700 font-bold text-xs transition cursor-pointer"
                      title="Decrease Font Size"
                    >
                      A<sup>−</sup>
                    </button>
                  </div>

                  {/* Row 2: Styles, Underline, Strikethrough, Text Color */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        if (selectedElement?.type === 'text') {
                          const isBold = (selectedElement as TextElement).fontWeight === 'bold';
                          updateElement(selectedElementId, { fontWeight: isBold ? 'normal' : 'bold' });
                        }
                      }}
                      className={cn(
                        'size-7 rounded-md flex items-center justify-center transition cursor-pointer',
                        selectedElement?.type === 'text' && (selectedElement as TextElement).fontWeight === 'bold'
                          ? 'bg-blue-100 text-blue-900 font-bold'
                          : 'hover:bg-slate-100 text-slate-700'
                      )}
                      title="Bold (Ctrl+B)"
                    >
                      <Bold className="size-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        if (selectedElement?.type === 'text') {
                          const isItalic = (selectedElement as TextElement).fontStyle === 'italic';
                          updateElement(selectedElementId, { fontStyle: isItalic ? 'normal' : 'italic' });
                        }
                      }}
                      className={cn(
                        'size-7 rounded-md flex items-center justify-center transition cursor-pointer',
                        selectedElement?.type === 'text' && (selectedElement as TextElement).fontStyle === 'italic'
                          ? 'bg-blue-100 text-blue-800 font-bold'
                          : 'hover:bg-slate-100 text-slate-700'
                      )}
                      title="Italic (Ctrl+I)"
                    >
                      <Italic className="size-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        if (selectedElement?.type === 'text') {
                          const isUnder = (selectedElement as TextElement).underline;
                          updateElement(selectedElementId, { underline: !isUnder });
                        }
                      }}
                      className={cn(
                        'size-7 rounded-md flex items-center justify-center transition cursor-pointer',
                        selectedElement?.type === 'text' && (selectedElement as TextElement).underline
                          ? 'bg-blue-100 text-blue-800 font-bold'
                          : 'hover:bg-slate-100 text-slate-700'
                      )}
                      title="Underline (Ctrl+U)"
                    >
                      <Underline className="size-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        if (selectedElement?.type === 'text') {
                          const isStrike = (selectedElement as TextElement).strikethrough;
                          updateElement(selectedElementId, { strikethrough: !isStrike });
                        }
                      }}
                      className={cn(
                        'size-7 rounded-md flex items-center justify-center transition cursor-pointer',
                        selectedElement?.type === 'text' && (selectedElement as TextElement).strikethrough
                          ? 'bg-blue-100 text-blue-800 font-bold'
                          : 'hover:bg-slate-100 text-slate-700'
                      )}
                      title="Strikethrough"
                    >
                      <Strikethrough className="size-3.5" />
                    </button>

                    <span className="h-4 w-px bg-slate-200 mx-1" />

                    {/* Text Color Picker */}
                    <label
                      className="size-7 rounded-md hover:bg-slate-100 flex items-center justify-center relative cursor-pointer"
                      title="Text Color"
                    >
                      <span className="font-bold text-xs text-slate-800">A</span>
                      <span
                        className="absolute bottom-1 w-4 h-1 rounded-full border border-black/10"
                        style={{
                          backgroundColor:
                            selectedElement?.type === 'text' ? (selectedElement as TextElement).textColor : '#0f172a',
                        }}
                      />
                      <input
                        type="color"
                        value={selectedElement?.type === 'text' ? (selectedElement as TextElement).textColor : '#0f172a'}
                        onChange={(e) => {
                          if (selectedElementId) {
                            updateElement(selectedElementId, { textColor: e.target.value });
                          }
                        }}
                        className="sr-only"
                      />
                    </label>

                    {/* Text Box / Shape Background Fill */}
                    <label
                      className="size-7 rounded-md hover:bg-slate-100 flex items-center justify-center relative cursor-pointer"
                      title="Text Box Background Highlight"
                    >
                      <Palette className="size-3.5 text-slate-600" />
                      <input
                        type="color"
                        value={selectedElement?.type === 'text' ? (selectedElement as TextElement).backgroundColor || '#ffffff' : '#ffffff'}
                        onChange={(e) => {
                          if (selectedElementId) {
                            updateElement(selectedElementId, { backgroundColor: e.target.value });
                          }
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
                <span className="text-[9px] text-blue-500 uppercase tracking-[0.2em] font-extrabold">Font</span>
              </div>

              <div className="h-24 w-px bg-gradient-to-b from-transparent via-blue-200 to-transparent" />

              {/* POD 3: PARAGRAPH & ALIGNMENTS */}
              <div className="flex flex-col items-center justify-between h-full px-2.5 py-1 rounded-xl bg-white border border-white shadow-lg shadow-slate-900/[0.07] ring-1 ring-slate-200/80">
                <div className="flex flex-col gap-1.5">
                  {/* Horizontal Alignment */}
                  <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-lg border border-slate-200">
                    <button
                      onClick={() => selectedElementId && updateElement(selectedElementId, { textAlign: 'left' })}
                      className={cn(
                        'size-6.5 rounded flex items-center justify-center transition cursor-pointer',
                        selectedElement?.type === 'text' && (selectedElement as TextElement).textAlign === 'left'
                          ? 'bg-white text-blue-700 shadow-2xs font-bold'
                          : 'text-slate-600 hover:bg-slate-200/60'
                      )}
                      title="Align Left"
                    >
                      <AlignLeft className="size-3.5" />
                    </button>
                    <button
                      onClick={() => selectedElementId && updateElement(selectedElementId, { textAlign: 'center' })}
                      className={cn(
                        'size-6.5 rounded flex items-center justify-center transition cursor-pointer',
                        selectedElement?.type === 'text' && (selectedElement as TextElement).textAlign === 'center'
                          ? 'bg-white text-blue-700 shadow-2xs font-bold'
                          : 'text-slate-600 hover:bg-slate-200/60'
                      )}
                      title="Align Center"
                    >
                      <AlignCenter className="size-3.5" />
                    </button>
                    <button
                      onClick={() => selectedElementId && updateElement(selectedElementId, { textAlign: 'right' })}
                      className={cn(
                        'size-6.5 rounded flex items-center justify-center transition cursor-pointer',
                        selectedElement?.type === 'text' && (selectedElement as TextElement).textAlign === 'right'
                          ? 'bg-white text-blue-700 shadow-2xs font-bold'
                          : 'text-slate-600 hover:bg-slate-200/60'
                      )}
                      title="Align Right"
                    >
                      <AlignRight className="size-3.5" />
                    </button>
                    <button
                      onClick={() => selectedElementId && updateElement(selectedElementId, { textAlign: 'justify' })}
                      className={cn(
                        'size-6.5 rounded flex items-center justify-center transition cursor-pointer',
                        selectedElement?.type === 'text' && (selectedElement as TextElement).textAlign === 'justify'
                          ? 'bg-white text-blue-700 shadow-2xs font-bold'
                          : 'text-slate-600 hover:bg-slate-200/60'
                      )}
                      title="Justify"
                    >
                      <AlignJustify className="size-3.5" />
                    </button>
                  </div>

                  {/* Vertical Alignment */}
                  <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-lg border border-slate-200">
                    <button
                      onClick={() => selectedElementId && updateElement(selectedElementId, { verticalAlign: 'top' })}
                      className={cn(
                        'size-6.5 rounded flex items-center justify-center transition cursor-pointer',
                        selectedElement?.type === 'text' && (selectedElement as TextElement).verticalAlign === 'top'
                          ? 'bg-white text-blue-700 shadow-2xs font-bold'
                          : 'text-slate-600 hover:bg-slate-200/60'
                      )}
                      title="Vertical Align Top"
                    >
                      <ArrowUpToLine className="size-3.5" />
                    </button>
                    <button
                      onClick={() => selectedElementId && updateElement(selectedElementId, { verticalAlign: 'middle' })}
                      className={cn(
                        'size-6.5 rounded flex items-center justify-center transition cursor-pointer',
                        selectedElement?.type === 'text' && (selectedElement as TextElement).verticalAlign === 'middle'
                          ? 'bg-white text-blue-700 shadow-2xs font-bold'
                          : 'text-slate-600 hover:bg-slate-200/60'
                      )}
                      title="Vertical Align Middle"
                    >
                      <span className="text-[10px] font-bold">Mid</span>
                    </button>
                    <button
                      onClick={() => selectedElementId && updateElement(selectedElementId, { verticalAlign: 'bottom' })}
                      className={cn(
                        'size-6.5 rounded flex items-center justify-center transition cursor-pointer',
                        selectedElement?.type === 'text' && (selectedElement as TextElement).verticalAlign === 'bottom'
                          ? 'bg-white text-blue-700 shadow-2xs font-bold'
                          : 'text-slate-600 hover:bg-slate-200/60'
                      )}
                      title="Vertical Align Bottom"
                    >
                      <ArrowDownToLine className="size-3.5" />
                    </button>
                  </div>
                </div>
                <span className="text-[9px] text-blue-500 uppercase tracking-[0.2em] font-extrabold">Paragraph</span>
              </div>

              <div className="h-24 w-px bg-gradient-to-b from-transparent via-blue-200 to-transparent" />

              {/* POD 4: SHAPES & DRAWING (CATEGORIZED DROPDOWN) */}
              <div className="flex flex-col items-center justify-between h-full px-2.5 py-1 rounded-xl bg-white border border-white shadow-lg shadow-slate-900/[0.07] ring-1 ring-slate-200/80">
                <div className="flex items-center gap-1.5">
                  <ShapesDropdownMenu onSelectShape={handleSelectShape} />

                  {/* Quick Text Box Button */}
                  <button
                    onClick={handleAddText}
                    className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition-all duration-150 cursor-pointer min-w-18 h-16 hover:shadow-sm"
                    title="Insert Editable Text Box"
                  >
                    <Type className="size-6 text-blue-600" />
                    <span className="text-xs mt-1 font-medium">Text Box</span>
                  </button>
                </div>
                <span className="text-[9px] text-blue-500 uppercase tracking-[0.2em] font-extrabold">Drawing</span>
              </div>

              <div className="h-24 w-px bg-gradient-to-b from-transparent via-blue-200 to-transparent" />

              {/* POD 5: DYNAMIC FONTAWESOME ICONS */}
              <div className="flex flex-col items-center justify-between h-full px-2.5 py-1 rounded-xl bg-white border border-white shadow-lg shadow-slate-900/[0.07] ring-1 ring-slate-200/80">
                <button
                  onClick={() => setIsIconPickerOpen(true)}
                  className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition-all duration-150 cursor-pointer min-w-18 h-16 hover:shadow-sm"
                  title="Insert Scalable FontAwesome Vector Icon"
                >
                  <i className="fa-regular fa-star text-2xl text-blue-600" />
                  <span className="text-xs mt-1 font-medium">Icons</span>
                </button>
                <span className="text-[9px] text-blue-500 uppercase tracking-[0.2em] font-extrabold">Icons</span>
              </div>

              <div className="h-24 w-px bg-gradient-to-b from-transparent via-blue-200 to-transparent" />

              {/* POD 6: ARRANGE & LAYERING */}
              <div className="flex flex-col items-center justify-between h-full px-2.5 py-1 rounded-xl bg-white border border-white shadow-lg shadow-slate-900/[0.07] ring-1 ring-slate-200/80">
                <div className="flex flex-col gap-1 w-28">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => selectedElementId && bringElementForward(selectedElementId)}
                      disabled={!selectedElementId}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-1 rounded bg-white hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed border border-slate-200 text-[10px] text-slate-700 font-medium transition cursor-pointer"
                      title="Bring Forward"
                    >
                      <ArrowUp className="size-3 text-blue-600" />
                      <span>Forward</span>
                    </button>
                    <button
                      onClick={() => selectedElementId && bringElementToFront(selectedElementId)}
                      disabled={!selectedElementId}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-1 rounded bg-white hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed border border-slate-200 text-[10px] text-slate-700 font-medium transition cursor-pointer"
                      title="Bring to Top Layer"
                    >
                      <Layers className="size-3 text-blue-600" />
                      <span>Front</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => selectedElementId && sendElementBackward(selectedElementId)}
                      disabled={!selectedElementId}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-1 rounded bg-white hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed border border-slate-200 text-[10px] text-slate-700 font-medium transition cursor-pointer"
                      title="Send Backward"
                    >
                      <ArrowDown className="size-3 text-slate-500" />
                      <span>Back</span>
                    </button>
                    <button
                      onClick={() => selectedElementId && sendElementToBack(selectedElementId)}
                      disabled={!selectedElementId}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-1 rounded bg-white hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed border border-slate-200 text-[10px] text-slate-700 font-medium transition cursor-pointer"
                      title="Send to Bottom Layer"
                    >
                      <Layers className="size-3 text-slate-500" />
                      <span>Bottom</span>
                    </button>
                  </div>
                </div>
                <span className="text-[9px] text-blue-500 uppercase tracking-[0.2em] font-extrabold">Arrange</span>
              </div>

              <div className="h-24 w-px bg-gradient-to-b from-transparent via-blue-200 to-transparent" />

              {/* POD 7: DYNAMIC PROPERTIES & TRANSFORM (Contextual) */}
              <div className="flex flex-col items-center justify-between h-full px-2.5 py-1 rounded-xl bg-white border border-white shadow-lg shadow-slate-900/[0.07] ring-1 ring-slate-200/80">
                {selectedElement ? (
                  // Context A: Element Transform Properties
                  <div className="flex items-center gap-2.5 text-xs">
                    {/* Position: X & Y */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-mono w-3">X:</span>
                        <input
                          type="number"
                          value={selectedElement.x}
                          onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
                          className="h-6 w-14 bg-white border border-slate-200 rounded px-1 text-center font-mono text-[11px]"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-mono w-3">Y:</span>
                        <input
                          type="number"
                          value={selectedElement.y}
                          onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
                          className="h-6 w-14 bg-white border border-slate-200 rounded px-1 text-center font-mono text-[11px]"
                        />
                      </div>
                    </div>

                    {/* Dimensions: W & H */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-mono w-3">W:</span>
                        <input
                          type="number"
                          value={selectedElement.width}
                          onChange={(e) => updateElement(selectedElement.id, { width: Math.max(20, Number(e.target.value)) })}
                          className="h-6 w-14 bg-white border border-slate-200 rounded px-1 text-center font-mono text-[11px]"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-mono w-3">H:</span>
                        <input
                          type="number"
                          value={selectedElement.height}
                          onChange={(e) => updateElement(selectedElement.id, { height: Math.max(20, Number(e.target.value)) })}
                          className="h-6 w-14 bg-white border border-slate-200 rounded px-1 text-center font-mono text-[11px]"
                        />
                      </div>
                    </div>

                    {/* Rotation: Angle & Color */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-mono w-4">∠°:</span>
                        <input
                          type="number"
                          min={0}
                          max={360}
                          value={selectedElement.rotation}
                          onChange={(e) => updateElement(selectedElement.id, { rotation: Number(e.target.value) % 360 })}
                          className="h-6 w-12 bg-white border border-slate-200 rounded px-1 text-center font-mono text-[11px]"
                        />
                      </div>

                      {/* Color picker for Shape / Icon / Text */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-mono w-4">Clr:</span>
                        <label className="h-6 w-12 bg-white border border-slate-200 rounded flex items-center justify-center cursor-pointer p-0.5">
                          <span
                            className="w-full h-full rounded-xs border border-black/10"
                            style={{
                              backgroundColor:
                                (selectedElement as ShapeElement).fillColor ||
                                (selectedElement as TextElement).textColor ||
                                '#2563eb',
                            }}
                          />
                          <input
                            type="color"
                            value={
                              (selectedElement as ShapeElement).fillColor ||
                              (selectedElement as TextElement).textColor ||
                              '#2563eb'
                            }
                            onChange={(e) => {
                              if (selectedElement.type === 'shape') {
                                updateElement(selectedElement.id, { fillColor: e.target.value });
                              } else if (selectedElement.type === 'text') {
                                updateElement(selectedElement.id, { textColor: e.target.value });
                              } else if (selectedElement.type === 'icon') {
                                updateElement(selectedElement.id, { color: e.target.value });
                              }
                            }}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Context B: Slide Default Properties (Nothing selected)
                  <div className="flex items-center gap-3 text-xs h-full py-1">
                    {/* Slide Background Color & Quick Swatches */}
                    <div className="flex flex-col items-center">
                      <div className="flex items-center gap-1.5">
                        <label
                          className="size-7.5 rounded-lg bg-white border border-slate-200 flex items-center justify-center cursor-pointer shadow-2xs hover:scale-105 transition"
                          title="Custom Color Picker"
                        >
                          <span
                            className="size-4.5 rounded-md border border-slate-300"
                            style={{ backgroundColor: activeSlide?.backgroundColor || '#ffffff' }}
                          />
                          <input
                            type="color"
                            value={activeSlide?.backgroundColor || '#ffffff'}
                            onChange={(e) => handleSlideBackgroundChange(e.target.value)}
                            className="sr-only"
                          />
                        </label>

                        {/* Fast 1-Click Academic Palette Swatches (Zero lag) */}
                        <div className="grid grid-cols-3 gap-1">
                          {[
                            { color: '#ffffff', label: 'White' },
                            { color: '#f8fafc', label: 'Slate 50' },
                            { color: '#f1f5f9', label: 'Slate 100' },
                            { color: '#fffbeb', label: 'Warm Cream' },
                            { color: '#f0f9ff', label: 'Cool Sky' },
                            { color: '#0f172a', label: 'Dark Slate' },
                          ].map((swatch) => (
                            <button
                              key={swatch.color}
                              onClick={() => handleSlideBackgroundChange(swatch.color)}
                              className="size-3.5 rounded-full border border-slate-300 hover:scale-125 transition cursor-pointer"
                              style={{ backgroundColor: swatch.color }}
                              title={`Preset: ${swatch.label}`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-[10px] mt-1 text-slate-600 font-medium">BG Color</span>
                    </div>

                    {/* Slide Transition Selector */}
                    <div className="flex flex-col items-start gap-1">
                      <select
                        value={activeSlide?.transition.type || 'none'}
                        onChange={(e) =>
                          activeSlideId &&
                          updateSlideTransition(activeSlideId, {
                            type: e.target.value as SlideTransitionType,
                            duration: 0.5,
                            timingFunction: 'ease',
                          })
                        }
                        className="h-7 w-28 bg-white border border-slate-200 rounded-md px-2 text-[11px] text-slate-800 focus:outline-none focus:border-blue-500 cursor-pointer"
                        title="Slide Transition Effect"
                      >
                        <option value="none">Transition: None</option>
                        <option value="fade">Fade</option>
                        <option value="slide_left">Slide Left</option>
                        <option value="slide_right">Slide Right</option>
                        <option value="slide_up">Slide Up</option>
                        <option value="zoom">Zoom</option>
                        <option value="flip">Flip</option>
                      </select>
                      <span className="text-[10px] text-slate-400 font-mono">Aspect: 16:9 (1080p)</span>
                    </div>
                  </div>
                )}
                <span className="text-[9px] text-blue-500 uppercase tracking-[0.2em] font-extrabold">
                  {selectedElement ? 'Element Format' : 'Slide Properties'}
                </span>
              </div>
            </div>
          )}

          {/* =========================================================================
              TAB: FILES (Large-Icon / Bottom-Text Presentation Storage & Exports)
             ========================================================================= */}
          {activeRibbonTab === 'files' && (
            <div className="flex items-center gap-2.5 h-full py-1">
              {/* Home & Templates */}
              <button
                onClick={() => setView('home')}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition cursor-pointer min-w-20 h-16"
                title="Go to Master Template Gallery"
              >
                <Home className="size-6 text-blue-600" />
                <span className="text-xs mt-1 font-medium">Templates</span>
              </button>

              {/* Blank Presentation */}
              <button
                onClick={() => {
                  setView('workspace');
                }}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition cursor-pointer min-w-20 h-16"
                title="Create New Blank Document"
              >
                <FilePlus className="size-6 text-slate-600" />
                <span className="text-xs mt-1 font-medium">New Blank</span>
              </button>

              {/* Open Native .kqs File */}
              <button
                onClick={() => kqsInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition cursor-pointer min-w-20 h-16"
                title="Open Offline .kqs Presentation Container"
              >
                <FolderOpen className="size-6 text-blue-600" />
                <span className="text-xs mt-1 font-medium">Open .kqs</span>
              </button>

              <div className="h-14 w-px bg-slate-200" />

              {/* Save Native .kqs File */}
              <button
                onClick={() => setView('backstage')}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition cursor-pointer min-w-20 h-16"
                title="Package Offline .kqs Container"
              >
                <Save className="size-6 text-blue-600" />
                <span className="text-xs mt-1 font-medium">Save .kqs</span>
              </button>

              {/* Export PDF */}
              <button
                onClick={() => setView('backstage')}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-rose-700 transition cursor-pointer min-w-20 h-16"
                title="Export Slide Deck to PDF"
              >
                <FileDown className="size-6 text-rose-600" />
                <span className="text-xs mt-1 font-medium">Export PDF</span>
              </button>

              {/* Export PPTX */}
              <button
                onClick={() => setView('backstage')}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-amber-700 transition cursor-pointer min-w-20 h-16"
                title="Export Bare PowerPoint Presentation"
              >
                <FileSpreadsheet className="size-6 text-amber-600" />
                <span className="text-xs mt-1 font-medium">Export PPTX</span>
              </button>

              <div className="h-14 w-px bg-slate-200" />

              {/* Presentation Metadata */}
              <button
                onClick={() => setView('backstage')}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-indigo-700 transition cursor-pointer min-w-20 h-16"
                title="View Subject, Author, and ISO 25010 Metadata"
              >
                <Info className="size-6 text-indigo-600" />
                <span className="text-xs mt-1 font-medium">Info</span>
              </button>
            </div>
          )}

          {/* =========================================================================
              TAB: INSERT (Interactive Elements & Tables)
             ========================================================================= */}
          {activeRibbonTab === 'insert' && (
            <div className="flex items-center gap-2.5 h-full py-1">
              <button
                onClick={handleAddText}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition-all duration-150 cursor-pointer min-w-18 h-16 hover:shadow-sm"
              >
                <Type className="size-6 text-blue-600" />
                <span className="text-xs mt-1 font-medium">Text Box</span>
              </button>

              <ShapesDropdownMenu onSelectShape={handleSelectShape} />

              <button
                onClick={() => setIsIconPickerOpen(true)}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition-all duration-150 cursor-pointer min-w-18 h-16 hover:shadow-sm"
              >
                <i className="fa-regular fa-star text-2xl text-blue-600" />
                <span className="text-xs mt-1 font-medium">Icons</span>
              </button>

              <TableDropdownMenu onInsertTable={handleInsertTable} />

              <button
                onClick={handleAddScrollFrame}
                className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-blue-50 text-slate-800 hover:text-blue-800 transition cursor-pointer min-w-20 h-18 border border-transparent hover:border-blue-200"
                title="Insert a scrollable frame container (opens in dedicated Frame Editor)"
              >
                <Maximize2 className="size-6 text-blue-700" />
                <span className="text-xs mt-1 font-semibold text-blue-900">Scroll Frame</span>
              </button>

              <div className="h-14 w-px bg-slate-200" />

              {/* Media Ingestion Components */}
              <button
                onClick={() => imageInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition-all duration-150 cursor-pointer min-w-18 h-16 hover:shadow-sm"
                title="Insert Image (PNG, JPG, WebP, SVG, GIF)"
              >
                <ImageIcon className="size-6 text-blue-600" />
                <span className="text-xs mt-1 font-medium">Image</span>
              </button>

              <button
                onClick={() => videoInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition-all duration-150 cursor-pointer min-w-18 h-16 hover:shadow-sm"
                title="Insert Video (MP4, WebM, OGG)"
              >
                <Video className="size-6 text-blue-600" />
                <span className="text-xs mt-1 font-medium">Video</span>
              </button>

              <button
                onClick={() => audioInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-purple-700 transition cursor-pointer min-w-16 h-16"
                title="Insert Audio (MP3, WAV, OGG)"
              >
                <Volume2 className="size-6 text-purple-600" />
                <span className="text-xs mt-1 font-medium">Audio</span>
              </button>

              <div className="h-14 w-px bg-slate-200" />

              {/* Interactive STEM Components */}
              <button
                onClick={handleAddInteractiveInput}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition cursor-pointer min-w-20 h-16"
              >
                <CheckSquare className="size-6 text-blue-600" />
                <span className="text-xs mt-1 font-medium">Regex Input</span>
              </button>

              <button
                onClick={handleAddInteractiveButton}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition cursor-pointer min-w-20 h-16"
              >
                <MousePointer className="size-6 text-indigo-600" />
                <span className="text-xs mt-1 font-medium">Action Trigger</span>
              </button>

              <button
                onClick={handleAddQuiz}
                className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-blue-50 text-slate-700 hover:text-blue-800 transition cursor-pointer min-w-20 h-16"
              >
                <HelpCircle className="size-6 text-amber-600" />
                <span className="text-xs mt-1 font-medium">Quiz Card</span>
              </button>
            </div>
          )}

          {/* =========================================================================
              TAB: TRANSITIONS
             ========================================================================= */}
          {activeRibbonTab === 'transitions' && (
            <div className="flex items-center gap-2.5 h-full py-1">
              {/* Preview Button */}
              <button
                onClick={() => {
                  const viewportEl = window.document.getElementById('slide-viewport');
                  if (viewportEl && activeSlide && activeSlide.transition?.type !== 'none') {
                    playSlideTransitionPreview(viewportEl, activeSlide.transition);
                  }
                }}
                disabled={!activeSlide || !activeSlide.transition || activeSlide.transition.type === 'none'}
                className="flex flex-col items-center justify-center p-1.5 rounded-lg bg-gradient-to-br from-blue-800 to-indigo-700 hover:from-blue-700 hover:to-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed text-white transition cursor-pointer min-w-20 h-16 shadow-2xs"
                title={!activeSlide || activeSlide.transition?.type === 'none' ? 'Select a transition effect to preview' : 'Preview Slide Transition'}
              >
                <Play className="size-5 fill-white mb-1" />
                <span className="text-xs font-semibold">Preview</span>
              </button>

              <div className="h-14 w-px bg-slate-200" />

              {/* Transition Effects */}
              {(['none', 'fade', 'slide_left', 'slide_right', 'slide_up', 'zoom', 'flip'] as SlideTransitionType[]).map(
                (effect) => (
                  <button
                    key={effect}
                    onClick={() => {
                      if (!activeSlideId) return;
                      const currentTransition: SlideTransition = activeSlide?.transition || {
                        type: 'fade',
                        duration: 0.6,
                        timingFunction: 'ease',
                      };
                      const nextTransition: SlideTransition = {
                        ...currentTransition,
                        type: effect,
                        duration: currentTransition.duration || 0.6,
                        timingFunction: currentTransition.timingFunction || 'ease',
                      };
                      updateSlideTransition(activeSlideId, nextTransition);
                      if (effect !== 'none') {
                        const viewportEl = window.document.getElementById('slide-viewport');
                        if (viewportEl) {
                          playSlideTransitionPreview(viewportEl, nextTransition);
                        }
                      }
                    }}
                    className={cn(
                      'flex flex-col items-center justify-center p-2 rounded-xl transition cursor-pointer min-w-18 h-18 border',
                      activeSlide?.transition.type === effect
                        ? 'bg-blue-50 border-blue-600 text-blue-900 font-bold shadow-2xs'
                        : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                    )}
                  >
                    <Sparkles className="size-5 text-blue-700 mb-1" />
                    <span className="text-xs capitalize font-medium">{effect.replace(/_/g, ' ')}</span>
                  </button>
                )
              )}

              <div className="h-14 w-px bg-slate-200" />

              {/* Bézier Easing & Timing Pod */}
              <div className="flex flex-col justify-between h-18 py-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-500 font-medium">Easing:</span>
                  <select
                    value={
                      BEZIER_EASING_PRESETS.find(
                        (b) => b.curve === activeSlide?.transition.bezierCurve
                      )?.id || 'ease_out_smooth'
                    }
                    onChange={(e) => {
                      if (!activeSlideId) return;
                      const preset = BEZIER_EASING_PRESETS.find((b) => b.id === e.target.value);
                      if (preset && activeSlide) {
                        updateSlideTransition(activeSlideId, {
                          ...activeSlide.transition,
                          bezierCurve: preset.curve,
                        });
                      }
                    }}
                    className="h-6 bg-white border border-slate-200 rounded px-1 text-[11px] text-slate-800 font-medium"
                  >
                    {BEZIER_EASING_PRESETS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-500 font-medium">Duration:</span>
                  <select
                    value={activeSlide?.transition.duration ?? 0.6}
                    onChange={(e) => {
                      if (!activeSlideId || !activeSlide) return;
                      updateSlideTransition(activeSlideId, {
                        ...activeSlide.transition,
                        duration: Number(e.target.value),
                      });
                    }}
                    className="h-6 bg-white border border-slate-200 rounded px-1 text-[11px] text-slate-800 font-mono"
                  >
                    <option value={0.3}>0.3s (Fast)</option>
                    <option value={0.6}>0.6s (Standard)</option>
                    <option value={1.0}>1.0s (Smooth)</option>
                    <option value={1.5}>1.5s (Cinematic)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
              TAB: ANIMATIONS (Entrance, Emphasis, Exit Presets & Modal Gallery)
             ========================================================================= */}
          {activeRibbonTab === 'animations' && (
            <div className="flex items-center gap-2.5 h-full py-1 overflow-x-auto">
              {/* Preview Button Pod */}
              <button
                onClick={() => {
                  if (!selectedElementId) return;
                  const domEl = window.document.getElementById(`canvas-element-${selectedElementId}`);
                  if (domEl) {
                    const preset = selectedElement?.animations?.[0]?.preset || 'fade_in';
                    const dur = selectedElement?.animations?.[0]?.duration;
                    playElementAnimation(domEl, preset, { duration: dur });
                  }
                }}
                disabled={!selectedElementId}
                className="flex flex-col items-center justify-center p-1.5 rounded-lg bg-gradient-to-br from-blue-800 to-indigo-700 hover:from-blue-700 hover:to-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed text-white transition cursor-pointer min-w-20 h-16 shadow-2xs shrink-0"
                title={selectedElementId ? "Preview Animation on Selected Element" : "Select an element to preview"}
              >
                <Play className="size-5 fill-white mb-1" />
                <span className="text-xs font-semibold">Preview</span>
              </button>

              <div className="h-14 w-px bg-slate-200 shrink-0" />

              {/* Entrance Presets Pod */}
              <div className="flex flex-col justify-between h-18 shrink-0">
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'fade_in', label: 'Fade In' },
                    { id: 'slide_in_up', label: 'Fly Up' },
                    { id: 'slide_in_left', label: 'Fly Left' },
                    { id: 'zoom_in', label: 'Zoom In' },
                    { id: 'bounce_in', label: 'Bounce In' },
                  ].map((preset) => (
                    <button
                      key={preset.id}
                      disabled={!selectedElementId}
                      onClick={() => {
                        if (!selectedElementId) return;
                        addAnimation(selectedElementId, {
                          id: `anim_${Date.now()}`,
                          category: 'entrance',
                          preset: preset.id as AnimationPreset,
                          trigger: 'on_slide_enter',
                          duration: 0.6,
                          delay: 0.1,
                          easing: 'power2.out',
                          repeat: 0,
                        });
                        const domEl = window.document.getElementById(`canvas-element-${selectedElementId}`);
                        if (domEl) {
                          playElementAnimation(domEl, preset.id as AnimationPreset, { duration: 0.6 });
                        }
                      }}
                      className="px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 disabled:opacity-30 disabled:cursor-not-allowed border border-blue-200 text-blue-950 font-medium text-[11px] transition cursor-pointer"
                      title={`Add ${preset.label} (Entrance)`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <span className="text-[9px] text-blue-800 font-bold uppercase tracking-wider font-mono">
                  Entrance Presets
                </span>
              </div>

              <div className="h-14 w-px bg-slate-200 shrink-0" />

              {/* Emphasis Presets Pod */}
              <div className="flex flex-col justify-between h-18 shrink-0">
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'pulse', label: 'Pulse' },
                    { id: 'flash', label: 'Flash' },
                    { id: 'spin', label: '360° Spin' },
                    { id: 'shake', label: 'Shake' },
                    { id: 'bounce', label: 'Bounce' },
                  ].map((preset) => (
                    <button
                      key={preset.id}
                      disabled={!selectedElementId}
                      onClick={() => {
                        if (!selectedElementId) return;
                        addAnimation(selectedElementId, {
                          id: `anim_${Date.now()}`,
                          category: 'emphasis',
                          preset: preset.id as AnimationPreset,
                          trigger: 'on_click',
                          duration: 0.6,
                          delay: 0,
                          easing: 'power2.inOut',
                          repeat: 0,
                        });
                        const domEl = window.document.getElementById(`canvas-element-${selectedElementId}`);
                        if (domEl) {
                          playElementAnimation(domEl, preset.id as AnimationPreset, { duration: 0.6 });
                        }
                      }}
                      className="px-2.5 py-1 rounded-md bg-amber-50 hover:bg-amber-100 disabled:opacity-30 disabled:cursor-not-allowed border border-amber-200 text-amber-950 font-medium text-[11px] transition cursor-pointer"
                      title={`Add ${preset.label} (Emphasis)`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <span className="text-[9px] text-amber-800 font-bold uppercase tracking-wider font-mono">
                  Emphasis Presets
                </span>
              </div>

              <div className="h-14 w-px bg-slate-200 shrink-0" />

              {/* Exit Presets Pod */}
              <div className="flex flex-col justify-between h-18 shrink-0">
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'fade_out', label: 'Fade Out' },
                    { id: 'slide_out_down', label: 'Fly Down' },
                    { id: 'zoom_out', label: 'Zoom Out' },
                  ].map((preset) => (
                    <button
                      key={preset.id}
                      disabled={!selectedElementId}
                      onClick={() => {
                        if (!selectedElementId) return;
                        addAnimation(selectedElementId, {
                          id: `anim_${Date.now()}`,
                          category: 'exit',
                          preset: preset.id as AnimationPreset,
                          trigger: 'on_click',
                          duration: 0.6,
                          delay: 0,
                          easing: 'power2.in',
                          repeat: 0,
                        });
                        const domEl = window.document.getElementById(`canvas-element-${selectedElementId}`);
                        if (domEl) {
                          playElementAnimation(domEl, preset.id as AnimationPreset, { duration: 0.6 });
                        }
                      }}
                      className="px-2.5 py-1 rounded-md bg-rose-50 hover:bg-rose-100 disabled:opacity-30 disabled:cursor-not-allowed border border-rose-200 text-rose-950 font-medium text-[11px] transition cursor-pointer"
                      title={`Add ${preset.label} (Exit)`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <span className="text-[9px] text-rose-800 font-bold uppercase tracking-wider font-mono">
                  Exit Presets
                </span>
              </div>

              <div className="h-14 w-px bg-slate-200 shrink-0" />

              {/* Movable Preset Gallery Card Dialog Button */}
              <button
                onClick={() => setIsAnimPresetModalOpen(true)}
                disabled={!selectedElementId}
                className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed text-blue-900 border border-slate-200 hover:border-blue-300 transition cursor-pointer min-w-20 h-16 shadow-2xs shrink-0"
                title="Open Movable Preset Dialog Card"
              >
                <Sparkles className="size-6 text-blue-700" />
                <span className="text-xs mt-1 font-semibold">Preset Card</span>
              </button>
            </div>
          )}

          {/* =========================================================================
              TAB: PRESENTATION
             ========================================================================= */}
          {activeRibbonTab === 'presentation' && (
            <div className="flex items-center gap-2.5 h-full py-1">
              <button
                onClick={() => startPresentation('fullscreen')}
                className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-blue-50 text-blue-800 hover:text-blue-900 transition cursor-pointer min-w-20 h-18"
              >
                <Monitor className="size-6 text-blue-600" />
                <span className="text-xs mt-1 font-medium">Fullscreen</span>
              </button>

              <button
                onClick={() => startPresentation('presenter')}
                className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-indigo-50 text-indigo-800 hover:text-indigo-900 transition cursor-pointer min-w-20 h-18"
              >
                <Tv className="size-6 text-indigo-600" />
                <span className="text-xs mt-1 font-medium">Presenter View</span>
              </button>
            </div>
          )}

          {/* Other tabs placeholder */}
          {(activeRibbonTab === 'functions' || activeRibbonTab === 'review') && (
            <div className="flex items-center gap-2 text-xs text-slate-500 py-3">
              <Sparkles className="size-4 text-blue-600" />
              <span>
                {activeRibbonTab.charAt(0).toUpperCase() + activeRibbonTab.slice(1)} tools are configured in the Right
                Property Inspector.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Movable FontAwesome Icon Picker Dialog (Mini-calculator size, draggable) */}
      <MovableIconPickerDialog
        isOpen={isIconPickerOpen}
        onClose={() => setIsIconPickerOpen(false)}
        onSelectIcon={handleSelectIcon}
      />

      {/* Movable Keyframe Animation Preset Modal */}
      <AnimationPresetModal
        isOpen={isAnimPresetModalOpen}
        onClose={() => setIsAnimPresetModalOpen(false)}
        selectedElementId={selectedElementId}
        selectedElementName={selectedElement?.name}
        onAddAnimation={(anim) => {
          if (selectedElementId) {
            addAnimation(selectedElementId, anim);
          }
        }}
      />

      {/* Hidden File Ingestion Inputs for Progressive Media & .kqs Containers */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
        className="hidden"
        onChange={handleImageFileSelected}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/webm,video/ogg"
        className="hidden"
        onChange={handleVideoFileSelected}
      />
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/mp3,audio/wav,audio/ogg,audio/mpeg"
        className="hidden"
        onChange={handleAudioFileSelected}
      />
      <input
        ref={kqsInputRef}
        type="file"
        accept=".kqs,application/zip"
        className="hidden"
        onChange={handleKqsFileSelected}
      />
    </header>
  );
};



