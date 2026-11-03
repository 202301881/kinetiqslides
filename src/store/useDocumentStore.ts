import { create } from 'zustand';
import {
  PresentationDocument,
  Slide,
  SlideElement,
  FrameElement,
  ElementId,
  SlideId,
  AssetId,
  AssetMetadata,
  ElementAnimation,
  InteractiveHook,
  EngagementLogEntry,
  PresentationManifest,
  DocumentSettings,
  SlideTransition,
  GradientConfig,
  UniversalTriggerEvent,
  UniversalActionType,
  ActionPayload,
} from '../types/schema';
import { createDefaultDocument } from '../utils/defaultData';
import {
  hookMatchesEvent,
  evaluateConditionRule,
  evaluateConditionGate,
} from '../utils/triggerEngine';
import { playElementAnimation } from '../utils/animationEngine';
import { mediaRegistry } from '../utils/mediaRegistry';
import { importKqsPresentation } from '../utils/kqsArchiver';

export type AppView = 'workspace' | 'home' | 'backstage' | 'frame_editor';
export type RibbonTab =
  | 'home'
  | 'files'
  | 'insert'
  | 'transitions'
  | 'animations'
  | 'functions'
  | 'presentation'
  | 'review';

export type PresentationMode = 'off' | 'fullscreen' | 'presenter' | 'audience';

export type DistributiveOmit<T, K extends keyof any> = T extends any ? Omit<T, K> : never;

interface HistoryState {
  past: PresentationDocument[];
  future: PresentationDocument[];
}

export interface DocumentState {
  // 1. Core Document
  document: PresentationDocument;
  activeSlideId: SlideId;
  selectedElementIds: ElementId[];
  clipboard: SlideElement[];

  // 2. View & Navigation
  currentView: AppView;
  editingFrameId: ElementId | null;
  activeRibbonTab: RibbonTab;
  zoomLevel: number; // e.g. 0.7 = 70%
  isInspectorCollapsed: boolean;
  inspectorWidth: number; // default 320px, min 240px, max 480px

  // 3. Presentation Runtime
  presentationMode: PresentationMode;
  presentationSlideIndex: number;
  speakerTimerSeconds: number;
  isSpeakerTimerRunning: boolean;

  // 4. Dynamic Runtime State & Engagement
  runtimeVariables: Record<string, string | number | boolean>;
  engagementLogs: EngagementLogEntry[];

  // 5. History / Undo-Redo
  history: HistoryState;

  // 6. Media Hydration Status
  mediaLoadProgress: { loaded: number; total: number; activeAsset?: string } | null;

  // =====================
  // Actions
  // =====================

  // Navigation & View Actions
  setView: (view: AppView) => void;
  setRibbonTab: (tab: RibbonTab) => void;
  setZoomLevel: (zoom: number) => void;
  setInspectorCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  toggleInspectorCollapsed: () => void;
  setInspectorWidth: (width: number) => void;

  // Document Operations
  setDocument: (doc: PresentationDocument) => void;
  createNewDocument: (title?: string) => void;
  updateManifest: (manifest: Partial<PresentationManifest>) => void;
  updateSettings: (settings: Partial<DocumentSettings>) => void;
  undo: () => void;
  redo: () => void;
  loadKqsFile: (file: File | Blob) => Promise<void>;
  registerMediaAsset: (file: File | Blob, customName?: string) => Promise<AssetMetadata>;
  updateAsset: (assetId: AssetId, updates: Partial<AssetMetadata>) => void;

  // Slide Operations
  setActiveSlide: (slideId: SlideId) => void;
  addSlide: (afterIndex?: number) => void;
  deleteSlide: (slideId: SlideId) => void;
  duplicateSlide: (slideId: SlideId) => void;
  reorderSlides: (startIndex: number, endIndex: number) => void;
  updateSlide: (slideId: SlideId, updates: Partial<Slide>) => void;
  updateSlideBackground: (slideId: SlideId, color: string) => void;
  updateSlideGradient: (slideId: SlideId, gradient?: GradientConfig) => void;
  updateSlideTransition: (slideId: SlideId, transition: SlideTransition) => void;
  updateSlideNotes: (slideId: SlideId, notes: string) => void;

  // Element Operations
  setSelectedElements: (elementIds: ElementId[]) => void;
  toggleElementSelection: (elementId: ElementId, multi?: boolean) => void;
  clearSelection: () => void;
  addElement: (element: DistributiveOmit<SlideElement, 'id' | 'zIndex'>) => void;
  updateElement: (elementId: ElementId, updates: Partial<SlideElement>) => void;
  deleteSelectedElements: () => void;
  duplicateSelectedElements: () => void;
  copySelectedElements: () => void;
  cutSelectedElements: () => void;
  pasteElements: () => void;
  nudgeSelectedElements: (dx: number, dy: number) => void;
  selectAllElements: () => void;
  bringElementForward: (elementId: ElementId) => void;
  sendElementBackward: (elementId: ElementId) => void;
  bringElementToFront: (elementId: ElementId) => void;
  sendElementToBack: (elementId: ElementId) => void;

  // Frame Container & Frame Editor Actions
  openFrameEditor: (frameId: ElementId) => void;
  closeFrameEditor: () => void;
  updateFrameProperty: (frameId: ElementId, updates: Partial<FrameElement>) => void;
  addFrameChild: (frameId: ElementId, element: DistributiveOmit<SlideElement, 'id' | 'zIndex'>) => void;
  updateFrameChild: (frameId: ElementId, childId: ElementId, updates: Partial<SlideElement>) => void;
  deleteFrameChild: (frameId: ElementId, childId: ElementId) => void;
  duplicateFrameChild: (frameId: ElementId, childId: ElementId) => void;
  reorderFrameChildren: (frameId: ElementId, startIndex: number, endIndex: number) => void;

  // Animation & Hook Operations
  addAnimation: (elementId: ElementId, animation: ElementAnimation) => void;
  updateAnimation: (
    elementId: ElementId,
    animationId: string,
    updates: Partial<ElementAnimation>
  ) => void;
  removeAnimation: (elementId: ElementId, animationId: string) => void;
  addHook: (elementId: ElementId, hook: InteractiveHook) => void;
  updateHook: (
    elementId: ElementId,
    hookId: string,
    updates: Partial<InteractiveHook>
  ) => void;
  removeHook: (elementId: ElementId, hookId: string) => void;

  // Presentation Runtime Actions
  startPresentation: (mode: PresentationMode, fromSlideIndex?: number) => void;
  exitPresentation: () => void;
  nextSlide: () => void;
  prevSlide: () => void;
  goToSlideIndex: (index: number) => void;
  toggleSpeakerTimer: () => void;
  resetSpeakerTimer: () => void;
  tickSpeakerTimer: () => void;

  // Dynamic Variable & Engagement Actions
  setVariable: (key: string, value: string | number | boolean) => void;
  logEngagement: (entry: Omit<EngagementLogEntry, 'id' | 'timestamp'>) => void;
  executeHook: (hook: InteractiveHook, contextData?: { value?: string | number | boolean }) => void;
  dispatchTrigger: (
    elementId: ElementId,
    trigger: UniversalTriggerEvent,
    context?: { key?: string; value?: string | number | boolean; variableName?: string }
  ) => void;
}

const MAX_HISTORY_STEPS = 25;

const pushHistory = (currentDoc: PresentationDocument, history: HistoryState): HistoryState => {
  const newPast = [...history.past, JSON.parse(JSON.stringify(currentDoc))];
  if (newPast.length > MAX_HISTORY_STEPS) {
    newPast.shift();
  }
  return {
    past: newPast,
    future: [],
  };
};

const initialDoc = createDefaultDocument();

const escapeRegex = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getNextNumberedName = (
  rawName: string | undefined,
  existingElements: SlideElement[]
): string => {
  const trimmed = (rawName || 'Element').trim();
  const match = trimmed.match(/^(.*?)(?:\s+(\d+))?$/);
  const baseName = match && match[1] && match[1].trim().length > 0 ? match[1].trim() : trimmed;

  let maxNum = 0;
  const escaped = escapeRegex(baseName);
  const regex = new RegExp(`^${escaped}(?:\\s+(\\d+))?$`, 'i');

  for (const el of existingElements) {
    if (!el.name) continue;
    const elName = el.name.trim();
    const elMatch = elName.match(regex);
    if (elMatch) {
      if (elMatch[1] !== undefined) {
        const n = parseInt(elMatch[1], 10);
        if (!isNaN(n)) {
          maxNum = Math.max(maxNum, n);
        }
      } else {
        // Exact base name match without a trailing number
        maxNum = Math.max(maxNum, 1);
      }
    }
  }

  const nextNum = maxNum === 0 ? 1 : maxNum + 1;
  return `${baseName} ${nextNum}`;
};

export const useDocumentStore = create<DocumentState>((set, get) => ({
  document: initialDoc,
  activeSlideId: initialDoc.slides[0]?.id || 'slide_default',
  selectedElementIds: [],
  clipboard: [],

  currentView: 'home',
  editingFrameId: null,
  activeRibbonTab: 'home',
  zoomLevel: 0.40, // 40% default zoom (gives comfortable margins on drafting desk)
  isInspectorCollapsed: false,
  inspectorWidth: 320,

  presentationMode: 'off',
  presentationSlideIndex: 0,
  speakerTimerSeconds: 0,
  isSpeakerTimerRunning: false,

  runtimeVariables: { ...initialDoc.variables },
  engagementLogs: [],

  history: {
    past: [],
    future: [],
  },
  mediaLoadProgress: null,

  // View Navigation
  setView: (view) => set({ currentView: view }),
  setRibbonTab: (tab) => set({ activeRibbonTab: tab }),
  setZoomLevel: (zoom) => set({ zoomLevel: Math.round(Math.max(0.10, Math.min(2.00, zoom)) * 100) / 100 }),
  setInspectorCollapsed: (collapsed) =>
    set((state) => ({
      isInspectorCollapsed: typeof collapsed === 'function' ? collapsed(state.isInspectorCollapsed) : collapsed,
    })),
  toggleInspectorCollapsed: () => set((state) => ({ isInspectorCollapsed: !state.isInspectorCollapsed })),
  setInspectorWidth: (width) => set({ inspectorWidth: Math.max(240, Math.min(480, width)) }),

  // Document Operations
  setDocument: (newDoc) => {
    set((state) => ({
      document: newDoc,
      activeSlideId: newDoc.slides[0]?.id || '',
      selectedElementIds: [],
      runtimeVariables: { ...newDoc.variables },
      history: pushHistory(state.document, state.history),
    }));
  },

  createNewDocument: (title = 'Untitled Presentation') => {
    const fresh = createDefaultDocument();
    fresh.manifest.id = `doc_${Date.now()}`;
    fresh.manifest.title = title;
    fresh.slides = [
      {
        id: `slide_${Date.now()}`,
        order: 0,
        title: 'Title Slide',
        backgroundColor: '#ffffff',
        transition: { type: 'fade', duration: 0.5, timingFunction: 'ease' },
        elements: [
          {
            id: `title_${Date.now()}`,
            name: 'Title Text',
            type: 'text',
            content: 'Double click to edit title',
            x: 200,
            y: 360,
            width: 1520,
            height: 120,
            rotation: 0,
            opacity: 1,
            zIndex: 1,
            isLocked: false,
            isHidden: false,
            fontSize: 64,
            fontFamily: 'Inter, sans-serif',
            fontWeight: 'bold',
            fontStyle: 'normal',
            textAlign: 'center',
            textColor: '#0f172a',
            animations: [],
            interactiveHooks: [],
          },
          {
            id: `sub_${Date.now()}`,
            name: 'Subtitle Text',
            type: 'text',
            content: 'Subtitle description here',
            x: 200,
            y: 500,
            width: 1520,
            height: 60,
            rotation: 0,
            opacity: 1,
            zIndex: 2,
            isLocked: false,
            isHidden: false,
            fontSize: 28,
            fontFamily: 'Inter, sans-serif',
            fontWeight: 'normal',
            fontStyle: 'normal',
            textAlign: 'center',
            textColor: '#475569',
            animations: [],
            interactiveHooks: [],
          },
        ],
        notes: '',
      },
    ];

    set((state) => ({
      document: fresh,
      activeSlideId: fresh.slides[0].id,
      selectedElementIds: [],
      currentView: 'workspace',
      history: pushHistory(state.document, state.history),
    }));
  },

  updateManifest: (manifestUpdates) => {
    set((state) => ({
      document: {
        ...state.document,
        manifest: {
          ...state.document.manifest,
          ...manifestUpdates,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  },

  updateSettings: (settingsUpdates) => {
    set((state) => ({
      document: {
        ...state.document,
        settings: {
          ...state.document.settings,
          ...settingsUpdates,
        },
      },
    }));
  },

  undo: () => {
    const { history, document } = get();
    if (history.past.length === 0) return;

    const previous = history.past[history.past.length - 1];
    const newPast = history.past.slice(0, history.past.length - 1);

    set({
      document: previous,
      activeSlideId: previous.slides[0]?.id || '',
      selectedElementIds: [],
      history: {
        past: newPast,
        future: [JSON.parse(JSON.stringify(document)), ...history.future],
      },
    });
  },

  redo: () => {
    const { history, document } = get();
    if (history.future.length === 0) return;

    const next = history.future[0];
    const newFuture = history.future.slice(1);

    set({
      document: next,
      activeSlideId: next.slides[0]?.id || '',
      selectedElementIds: [],
      history: {
        past: [...history.past, JSON.parse(JSON.stringify(document))],
        future: newFuture,
      },
    });
  },

  loadKqsFile: async (file) => {
    try {
      set({ mediaLoadProgress: { loaded: 0, total: 1, activeAsset: 'Parsing layout & slides...' } });
      mediaRegistry.revokeAll();

      await importKqsPresentation(file, {
        onStage1Loaded: (stage1Doc) => {
          // STAGE 1: Immediate Light Entities Load (< 50ms)
          set({
            document: stage1Doc,
            activeSlideId: stage1Doc.slides[0]?.id || '',
            selectedElementIds: [],
            currentView: 'workspace',
            mediaLoadProgress: {
              loaded: 0,
              total: Object.keys(stage1Doc.assets || {}).length,
              activeAsset: 'Hydrating media...',
            },
          });
        },
        onMediaProgress: (loaded, total, assetName) => {
          // STAGE 2: Progressive Media Entities Hydration in Background
          set((state) => ({
            document: {
              ...state.document,
              assets: { ...state.document.assets },
            },
            mediaLoadProgress: loaded >= total ? null : { loaded, total, activeAsset: assetName },
          }));
        },
      });

      setTimeout(() => set({ mediaLoadProgress: null }), 1000);
    } catch (err: any) {
      console.error('Failed to load .kqs file:', err);
      set({ mediaLoadProgress: null });
      alert(`Error opening .kqs file: ${err.message}`);
    }
  },

  registerMediaAsset: async (file, customName) => {
    const { document } = get();
    const assetId = mediaRegistry.generateAssetId(
      file.type.startsWith('video') ? 'vid' : file.type.startsWith('audio') ? 'aud' : 'img'
    );
    const name = customName || (file instanceof File ? file.name : `asset_${Date.now()}`);
    const metadata = await mediaRegistry.registerAsset(assetId, file, {
      name,
      mimeType: file.type || 'application/octet-stream',
    });

    set({
      document: {
        ...document,
        assets: {
          ...document.assets,
          [assetId]: metadata,
        },
      },
    });

    return metadata;
  },

  updateAsset: (assetId, updates) => {
    const { document } = get();
    if (!document.assets[assetId]) return;
    set({
      document: {
        ...document,
        assets: {
          ...document.assets,
          [assetId]: {
            ...document.assets[assetId],
            ...updates,
          },
        },
      },
    });
  },

  // Slide Operations
  setActiveSlide: (slideId) => set({ activeSlideId: slideId, selectedElementIds: [] }),

  addSlide: (afterIndex) => {
    const { document, history } = get();
    const newHistory = pushHistory(document, history);

    const newSlideId = `slide_${Date.now()}`;
    const newSlide: Slide = {
      id: newSlideId,
      order: 0,
      title: `Slide ${document.slides.length + 1}`,
      backgroundColor: '#ffffff',
      transition: { type: 'fade', duration: 0.5, timingFunction: 'ease' },
      elements: [],
      notes: '',
    };

    let updatedSlides = [...document.slides];
    const targetIdx = afterIndex !== undefined ? afterIndex + 1 : updatedSlides.length;
    updatedSlides.splice(targetIdx, 0, newSlide);

    updatedSlides = updatedSlides.map((s, idx) => ({ ...s, order: idx }));

    set({
      document: { ...document, slides: updatedSlides },
      activeSlideId: newSlideId,
      selectedElementIds: [],
      history: newHistory,
    });
  },

  deleteSlide: (slideId) => {
    const { document, history, activeSlideId } = get();
    if (document.slides.length <= 1) return; // Prevent deleting the sole slide

    const newHistory = pushHistory(document, history);
    const updatedSlides = document.slides
      .filter((s) => s.id !== slideId)
      .map((s, idx) => ({ ...s, order: idx }));

    let newActiveId = activeSlideId;
    if (activeSlideId === slideId) {
      newActiveId = updatedSlides[0]?.id || '';
    }

    set({
      document: { ...document, slides: updatedSlides },
      activeSlideId: newActiveId,
      selectedElementIds: [],
      history: newHistory,
    });
  },

  duplicateSlide: (slideId) => {
    const { document, history } = get();
    const targetIdx = document.slides.findIndex((s) => s.id === slideId);
    if (targetIdx === -1) return;

    const sourceSlide = document.slides[targetIdx];
    const newSlideId = `slide_${Date.now()}`;
    const duplicatedElements = sourceSlide.elements.map((el) => ({
      ...el,
      id: `elem_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    }));

    const clonedSlide: Slide = {
      ...JSON.parse(JSON.stringify(sourceSlide)),
      id: newSlideId,
      title: `${sourceSlide.title} (Copy)`,
      elements: duplicatedElements,
    };

    const newHistory = pushHistory(document, history);
    const updatedSlides = [...document.slides];
    updatedSlides.splice(targetIdx + 1, 0, clonedSlide);
    const reordered = updatedSlides.map((s, idx) => ({ ...s, order: idx }));

    set({
      document: { ...document, slides: reordered },
      activeSlideId: newSlideId,
      selectedElementIds: [],
      history: newHistory,
    });
  },

  reorderSlides: (startIndex, endIndex) => {
    const { document, history } = get();
    const updatedSlides = Array.from(document.slides);
    const [removed] = updatedSlides.splice(startIndex, 1);
    updatedSlides.splice(endIndex, 0, removed);

    const reordered = updatedSlides.map((s, idx) => ({ ...s, order: idx }));
    set({
      document: { ...document, slides: reordered },
      history: pushHistory(document, history),
    });
  },

  updateSlide: (slideId, updates) => {
    const { document } = get();
    const updatedSlides = document.slides.map((s) =>
      s.id === slideId ? { ...s, ...updates } : s
    );
    set({ document: { ...document, slides: updatedSlides } });
  },

  updateSlideBackground: (slideId, color) => {
    const { document } = get();
    const updatedSlides = document.slides.map((s) =>
      s.id === slideId ? { ...s, backgroundColor: color } : s
    );
    set({ document: { ...document, slides: updatedSlides } });
  },

  updateSlideGradient: (slideId, gradient) => {
    const { document } = get();
    const updatedSlides = document.slides.map((s) =>
      s.id === slideId ? { ...s, backgroundGradient: gradient } : s
    );
    set({ document: { ...document, slides: updatedSlides } });
  },

  updateSlideTransition: (slideId, transition) => {
    const { document } = get();
    const updatedSlides = document.slides.map((s) =>
      s.id === slideId ? { ...s, transition } : s
    );
    set({ document: { ...document, slides: updatedSlides } });
  },

  updateSlideNotes: (slideId, notes) => {
    const { document } = get();
    const updatedSlides = document.slides.map((s) =>
      s.id === slideId ? { ...s, notes } : s
    );
    set({ document: { ...document, slides: updatedSlides } });
  },

  // Element Operations
  setSelectedElements: (elementIds) => set({ selectedElementIds: elementIds }),

  toggleElementSelection: (elementId, multi = false) => {
    const { selectedElementIds } = get();
    if (!multi) {
      set({ selectedElementIds: [elementId] });
      return;
    }
    if (selectedElementIds.includes(elementId)) {
      set({ selectedElementIds: selectedElementIds.filter((id) => id !== elementId) });
    } else {
      set({ selectedElementIds: [...selectedElementIds, elementId] });
    }
  },

  clearSelection: () => set({ selectedElementIds: [] }),

  addElement: (elementData) => {
    const { document, activeSlideId, history } = get();
    const activeSlide = document.slides.find((s) => s.id === activeSlideId);
    if (!activeSlide) return;

    const maxZ = activeSlide.elements.reduce((acc, el) => Math.max(acc, el.zIndex), 0);
    const finalName = getNextNumberedName(elementData.name, activeSlide.elements);
    const newElement: SlideElement = {
      ...elementData,
      name: finalName,
      id: `elem_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      zIndex: maxZ + 1,
    } as SlideElement;

    const newHistory = pushHistory(document, history);
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: [...slide.elements, newElement],
        };
      }
      return slide;
    });

    set({
      document: { ...document, slides: updatedSlides },
      selectedElementIds: [newElement.id],
      history: newHistory,
    });
  },

  updateElement: (elementId, updates) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) => {
            if (el.id === elementId) {
              return { ...el, ...updates } as SlideElement;
            }
            return el;
          }),
        };
      }
      return slide;
    });

    set({ document: { ...document, slides: updatedSlides } });
  },

  deleteSelectedElements: () => {
    const { document, activeSlideId, selectedElementIds, history } = get();
    if (selectedElementIds.length === 0) return;

    const newHistory = pushHistory(document, history);
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.filter((el) => !selectedElementIds.includes(el.id)),
        };
      }
      return slide;
    });

    set({
      document: { ...document, slides: updatedSlides },
      selectedElementIds: [],
      history: newHistory,
    });
  },

  duplicateSelectedElements: () => {
    const { document, activeSlideId, selectedElementIds, history } = get();
    const activeSlide = document.slides.find((s) => s.id === activeSlideId);
    if (!activeSlide || selectedElementIds.length === 0) return;

    const toDuplicate = activeSlide.elements.filter((el) => selectedElementIds.includes(el.id));
    const newHistory = pushHistory(document, history);

    const currentElements = [...activeSlide.elements];
    const clones: SlideElement[] = [];

    for (const el of toDuplicate) {
      const cloneName = getNextNumberedName(el.name, currentElements);
      const clone: SlideElement = {
        ...JSON.parse(JSON.stringify(el)),
        id: `elem_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        x: el.x + 24,
        y: el.y + 24,
        name: cloneName,
        zIndex: el.zIndex + 1,
      };
      clones.push(clone);
      currentElements.push(clone);
    }

    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: [...slide.elements, ...clones],
        };
      }
      return slide;
    });

    set({
      document: { ...document, slides: updatedSlides },
      selectedElementIds: clones.map((c) => c.id),
      history: newHistory,
    });
  },

  copySelectedElements: () => {
    const { document, activeSlideId, selectedElementIds } = get();
    const activeSlide = document.slides.find((s) => s.id === activeSlideId);
    if (!activeSlide || selectedElementIds.length === 0) return;
    const toCopy = activeSlide.elements.filter((el) => selectedElementIds.includes(el.id));
    set({ clipboard: JSON.parse(JSON.stringify(toCopy)) });
  },

  cutSelectedElements: () => {
    const { copySelectedElements, deleteSelectedElements } = get();
    copySelectedElements();
    deleteSelectedElements();
  },

  pasteElements: () => {
    const { document, activeSlideId, clipboard, history } = get();
    const activeSlide = document.slides.find((s) => s.id === activeSlideId);
    if (!activeSlide || clipboard.length === 0) return;

    const newHistory = pushHistory(document, history);
    const currentElements = [...activeSlide.elements];
    const clones: SlideElement[] = [];

    clipboard.forEach((el, index) => {
      const cloneName = getNextNumberedName(el.name, currentElements);
      const clone: SlideElement = {
        ...JSON.parse(JSON.stringify(el)),
        id: `elem_${Date.now()}_${Math.random().toString(36).substring(2, 6)}_${index}`,
        x: Math.min(el.x + 20, 1800),
        y: Math.min(el.y + 20, 980),
        name: cloneName,
        zIndex: activeSlide.elements.length + index + 1,
      };
      clones.push(clone);
      currentElements.push(clone);
    });

    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: [...slide.elements, ...clones],
        };
      }
      return slide;
    });

    set({
      document: { ...document, slides: updatedSlides },
      selectedElementIds: clones.map((c) => c.id),
      history: newHistory,
    });
  },

  nudgeSelectedElements: (dx: number, dy: number) => {
    const { document, activeSlideId, selectedElementIds } = get();
    if (selectedElementIds.length === 0) return;

    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) => {
            if (selectedElementIds.includes(el.id)) {
              return {
                ...el,
                x: Math.max(0, Math.min(1920 - el.width, Math.round(el.x + dx))),
                y: Math.max(0, Math.min(1080 - el.height, Math.round(el.y + dy))),
              };
            }
            return el;
          }),
        };
      }
      return slide;
    });

    set({ document: { ...document, slides: updatedSlides } });
  },

  selectAllElements: () => {
    const { document, activeSlideId } = get();
    const activeSlide = document.slides.find((s) => s.id === activeSlideId);
    if (!activeSlide) return;
    set({ selectedElementIds: activeSlide.elements.map((el) => el.id) });
  },

  bringElementForward: (elementId) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId ? { ...el, zIndex: el.zIndex + 1 } : el
          ),
        };
      }
      return slide;
    });
    set({ document: { ...document, slides: updatedSlides } });
  },

  sendElementBackward: (elementId) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId ? { ...el, zIndex: Math.max(0, el.zIndex - 1) } : el
          ),
        };
      }
      return slide;
    });
    set({ document: { ...document, slides: updatedSlides } });
  },

  bringElementToFront: (elementId) => {
    const { document, activeSlideId } = get();
    const activeSlide = document.slides.find((s) => s.id === activeSlideId);
    if (!activeSlide) return;

    const maxZ = activeSlide.elements.reduce((acc, el) => Math.max(acc, el.zIndex), 0);
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId ? { ...el, zIndex: maxZ + 1 } : el
          ),
        };
      }
      return slide;
    });
    set({ document: { ...document, slides: updatedSlides } });
  },

  sendElementToBack: (elementId) => {
    const { document, activeSlideId } = get();
    const activeSlide = document.slides.find((s) => s.id === activeSlideId);
    if (!activeSlide) return;

    const minZ = activeSlide.elements.reduce((acc, el) => Math.min(acc, el.zIndex), 0);
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId ? { ...el, zIndex: Math.max(0, minZ - 1) } : el
          ),
        };
      }
      return slide;
    });
    set({ document: { ...document, slides: updatedSlides } });
  },

  // Frame Container & Frame Editor Actions
  openFrameEditor: (frameId) => {
    set({ editingFrameId: frameId, currentView: 'frame_editor' });
  },

  closeFrameEditor: () => {
    set({ editingFrameId: null, currentView: 'workspace' });
  },

  updateFrameProperty: (frameId, updates) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) => {
            if (el.id === frameId && el.type === 'frame') {
              return { ...el, ...updates } as FrameElement;
            }
            return el;
          }),
        };
      }
      return slide;
    });
    set({ document: { ...document, slides: updatedSlides } });
  },

  addFrameChild: (frameId, elementData) => {
    const { document, activeSlideId, history } = get();
    const newChildId = `el_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newHistory = pushHistory(document, history);

    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) => {
            if (el.id === frameId && el.type === 'frame') {
              const frameEl = el as FrameElement;
              const maxZ = (frameEl.children || []).reduce((acc, c) => Math.max(acc, c.zIndex || 0), 0);
              const newChild: SlideElement = {
                ...elementData,
                id: newChildId,
                zIndex: maxZ + 1,
              } as SlideElement;

              return {
                ...frameEl,
                children: [...(frameEl.children || []), newChild],
              };
            }
            return el;
          }),
        };
      }
      return slide;
    });

    set({ document: { ...document, slides: updatedSlides }, history: newHistory });
  },

  updateFrameChild: (frameId, childId, updates) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) => {
            if (el.id === frameId && el.type === 'frame') {
              const frameEl = el as FrameElement;
              return {
                ...frameEl,
                children: (frameEl.children || []).map((c) =>
                  c.id === childId ? ({ ...c, ...updates } as SlideElement) : c
                ),
              };
            }
            return el;
          }),
        };
      }
      return slide;
    });

    set({ document: { ...document, slides: updatedSlides } });
  },

  deleteFrameChild: (frameId, childId) => {
    const { document, activeSlideId, history } = get();
    const newHistory = pushHistory(document, history);

    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) => {
            if (el.id === frameId && el.type === 'frame') {
              const frameEl = el as FrameElement;
              return {
                ...frameEl,
                children: (frameEl.children || []).filter((c) => c.id !== childId),
              };
            }
            return el;
          }),
        };
      }
      return slide;
    });

    set({ document: { ...document, slides: updatedSlides }, history: newHistory });
  },

  duplicateFrameChild: (frameId, childId) => {
    const { document, activeSlideId, history } = get();
    const activeSlide = document.slides.find((s) => s.id === activeSlideId);
    if (!activeSlide) return;
    const frame = activeSlide.elements.find((el) => el.id === frameId && el.type === 'frame') as FrameElement | undefined;
    if (!frame) return;
    const targetChild = frame.children?.find((c) => c.id === childId);
    if (!targetChild) return;

    const newHistory = pushHistory(document, history);
    const newChildId = `el_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const clonedChild: SlideElement = {
      ...JSON.parse(JSON.stringify(targetChild)),
      id: newChildId,
      name: `${targetChild.name} Copy`,
      x: targetChild.x + 20,
      y: targetChild.y + 20,
      zIndex: (frame.children || []).reduce((max, c) => Math.max(max, c.zIndex || 0), 0) + 1,
    };

    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) => {
            if (el.id === frameId && el.type === 'frame') {
              return {
                ...el,
                children: [...(el as FrameElement).children, clonedChild],
              };
            }
            return el;
          }),
        };
      }
      return slide;
    });

    set({ document: { ...document, slides: updatedSlides }, history: newHistory });
  },

  reorderFrameChildren: (frameId, startIndex, endIndex) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) => {
            if (el.id === frameId && el.type === 'frame') {
              const frameEl = el as FrameElement;
              const reordered = Array.from(frameEl.children || []);
              const [removed] = reordered.splice(startIndex, 1);
              reordered.splice(endIndex, 0, removed);
              return {
                ...frameEl,
                children: reordered.map((c, idx) => ({ ...c, zIndex: idx })),
              };
            }
            return el;
          }),
        };
      }
      return slide;
    });

    set({ document: { ...document, slides: updatedSlides } });
  },

  // Animations & Hooks
  addAnimation: (elementId, animation) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId
              ? { ...el, animations: [...el.animations, animation] }
              : el
          ),
        };
      }
      return slide;
    });
    set({ document: { ...document, slides: updatedSlides } });
  },

  updateAnimation: (elementId, animationId, updates) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId
              ? {
                  ...el,
                  animations: el.animations.map((a) =>
                    a.id === animationId ? { ...a, ...updates } : a
                  ),
                }
              : el
          ),
        };
      }
      return slide;
    });
    set({ document: { ...document, slides: updatedSlides } });
  },

  removeAnimation: (elementId, animationId) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId
              ? { ...el, animations: el.animations.filter((a) => a.id !== animationId) }
              : el
          ),
        };
      }
      return slide;
    });
    set({ document: { ...document, slides: updatedSlides } });
  },

  addHook: (elementId, hook) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId
              ? { ...el, interactiveHooks: [...el.interactiveHooks, hook] }
              : el
          ),
        };
      }
      return slide;
    });
    set({ document: { ...document, slides: updatedSlides } });
  },

  updateHook: (elementId, hookId, updates) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId
              ? {
                  ...el,
                  interactiveHooks: el.interactiveHooks.map((h) =>
                    h.id === hookId
                      ? {
                          ...h,
                          ...updates,
                          trigger: updates.trigger || h.trigger || h.event || 'click',
                          event: updates.trigger || h.trigger || h.event || 'click',
                        }
                      : h
                  ),
                }
              : el
          ),
        };
      }
      return slide;
    });
    set({ document: { ...document, slides: updatedSlides } });
  },

  removeHook: (elementId, hookId) => {
    const { document, activeSlideId } = get();
    const updatedSlides = document.slides.map((slide) => {
      if (slide.id === activeSlideId) {
        return {
          ...slide,
          elements: slide.elements.map((el) =>
            el.id === elementId
              ? { ...el, interactiveHooks: el.interactiveHooks.filter((h) => h.id !== hookId) }
              : el
          ),
        };
      }
      return slide;
    });
    set({ document: { ...document, slides: updatedSlides } });
  },

  // Presentation Mode
  startPresentation: (mode, fromSlideIndex) => {
    const { document, activeSlideId } = get();
    let targetIndex = fromSlideIndex ?? 0;
    if (fromSlideIndex === undefined) {
      const activeIdx = document.slides.findIndex((s) => s.id === activeSlideId);
      targetIndex = activeIdx !== -1 ? activeIdx : 0;
    }

    set({
      presentationMode: mode,
      presentationSlideIndex: targetIndex,
      isSpeakerTimerRunning: true,
      speakerTimerSeconds: 0,
    });
  },

  exitPresentation: () => {
    set({
      presentationMode: 'off',
      isSpeakerTimerRunning: false,
    });
  },

  nextSlide: () => {
    const { presentationSlideIndex, document } = get();
    if (presentationSlideIndex < document.slides.length - 1) {
      const nextIdx = presentationSlideIndex + 1;
      set({
        presentationSlideIndex: nextIdx,
        activeSlideId: document.slides[nextIdx].id,
      });
    }
  },

  prevSlide: () => {
    const { presentationSlideIndex, document } = get();
    if (presentationSlideIndex > 0) {
      const prevIdx = presentationSlideIndex - 1;
      set({
        presentationSlideIndex: prevIdx,
        activeSlideId: document.slides[prevIdx].id,
      });
    }
  },

  goToSlideIndex: (index) => {
    const { document } = get();
    if (index >= 0 && index < document.slides.length) {
      set({
        presentationSlideIndex: index,
        activeSlideId: document.slides[index].id,
      });
    }
  },

  toggleSpeakerTimer: () => {
    set((state) => ({ isSpeakerTimerRunning: !state.isSpeakerTimerRunning }));
  },

  resetSpeakerTimer: () => {
    set({ speakerTimerSeconds: 0 });
  },

  tickSpeakerTimer: () => {
    set((state) => ({
      speakerTimerSeconds: state.isSpeakerTimerRunning
        ? state.speakerTimerSeconds + 1
        : state.speakerTimerSeconds,
    }));
  },

  // Dynamic Variable & Interactive Hooks Evaluation
  setVariable: (key, value) => {
    set((state) => ({
      runtimeVariables: {
        ...state.runtimeVariables,
        [key]: value,
      },
    }));

    // Trigger reactive listeners for variable_change & condition_match across active slide elements
    const { document, activeSlideId, dispatchTrigger } = get();
    const activeSlide = document.slides.find((s) => s.id === activeSlideId);
    if (activeSlide) {
      activeSlide.elements.forEach((el) => {
        if (el.interactiveHooks?.some((h) => (h.trigger || h.event) === 'variable_change')) {
          dispatchTrigger(el.id, 'variable_change', { variableName: key, value });
        }
        if (el.interactiveHooks?.some((h) => (h.trigger || h.event) === 'condition_match')) {
          dispatchTrigger(el.id, 'condition_match', { variableName: key, value });
        }
      });
    }
  },

  logEngagement: (entry) => {
    const newEntry: EngagementLogEntry = {
      ...entry,
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
    };
    set((state) => ({
      engagementLogs: [...state.engagementLogs, newEntry],
    }));
  },

  executeHook: (hook, contextData) => {
    const {
      document,
      activeSlideId,
      updateElement,
      setVariable,
      nextSlide,
      prevSlide,
      goToSlideIndex,
      runtimeVariables,
    } = get();

    const runSingleAction = (
      action: UniversalActionType,
      targetElementId?: ElementId,
      payload?: ActionPayload
    ) => {
      const activeSlide = document.slides.find((s) => s.id === activeSlideId);
      const targetEl = targetElementId
        ? activeSlide?.elements.find((el) => el.id === targetElementId)
        : undefined;

      switch (action) {
        case 'toggle_visibility':
          if (targetEl) {
            updateElement(targetEl.id, { isHidden: !targetEl.isHidden });
          }
          break;

        case 'show_element':
          if (targetEl) {
            updateElement(targetEl.id, { isHidden: false });
          }
          break;

        case 'hide_element':
          if (targetEl) {
            updateElement(targetEl.id, { isHidden: true });
          }
          break;

        case 'navigate_slide': {
          const navTarget = payload?.navigationTarget;
          if (navTarget === 'next') nextSlide();
          else if (navTarget === 'prev') prevSlide();
          else if (navTarget === 'first') goToSlideIndex(0);
          else if (navTarget === 'last') goToSlideIndex(document.slides.length - 1);
          else if (typeof navTarget === 'string') {
            const idx = document.slides.findIndex((s) => s.id === navTarget);
            if (idx !== -1) goToSlideIndex(idx);
          }
          break;
        }

        case 'set_variable':
          if (payload?.variableName) {
            const val =
              payload.variableValue !== undefined
                ? payload.variableValue
                : contextData?.value !== undefined
                ? contextData.value
                : payload.expression ?? true;
            setVariable(payload.variableName, val);
          }
          break;

        case 'increment_variable':
          if (payload?.variableName) {
            const current = Number(runtimeVariables[payload.variableName] || 0);
            const delta = payload.variableDelta ?? 1;
            setVariable(payload.variableName, current + delta);
          }
          break;

        case 'toggle_variable':
          if (payload?.variableName) {
            const current = Boolean(runtimeVariables[payload.variableName]);
            setVariable(payload.variableName, !current);
          }
          break;

        case 'reset_slide':
          if (activeSlide) {
            activeSlide.elements.forEach((el) => {
              updateElement(el.id, { isHidden: false });
            });
          }
          break;

        case 'play_animation': {
          if (targetEl) {
            const domEl =
              typeof window !== 'undefined'
                ? window.document.getElementById(`canvas-element-${targetEl.id}`) ||
                  window.document.getElementById(`slide-element-${targetEl.id}`)
                : null;
            if (domEl) {
              const hookAnim =
                targetEl.animations?.find((a) => a.trigger === 'hook') ||
                targetEl.animations?.[0];
              const preset =
                payload?.animationPreset || hookAnim?.preset || 'pulse';
              const duration = hookAnim?.duration;
              const delay = hookAnim?.delay;
              const bezier = hookAnim?.bezierCurve;
              playElementAnimation(domEl, preset, { duration, delay, bezierCurve: bezier });
            }
          }
          break;
        }

        case 'play_media':
          if (targetEl && typeof window !== 'undefined') {
            const mediaDom = window.document.getElementById(`media-element-${targetEl.id}`) as HTMLMediaElement | null;
            if (mediaDom) mediaDom.play().catch(() => {});
          }
          break;

        case 'pause_media':
          if (targetEl && typeof window !== 'undefined') {
            const mediaDom = window.document.getElementById(`media-element-${targetEl.id}`) as HTMLMediaElement | null;
            if (mediaDom) mediaDom.pause();
          }
          break;

        case 'toggle_media':
          if (targetEl && typeof window !== 'undefined') {
            const mediaDom = window.document.getElementById(`media-element-${targetEl.id}`) as HTMLMediaElement | null;
            if (mediaDom) {
              if (mediaDom.paused) mediaDom.play().catch(() => {});
              else mediaDom.pause();
            }
          }
          break;

        case 'mute_media':
          if (targetEl && typeof window !== 'undefined') {
            const mediaDom = window.document.getElementById(`media-element-${targetEl.id}`) as HTMLMediaElement | null;
            if (mediaDom) mediaDom.muted = !mediaDom.muted;
          }
          break;
      }
    };

    // 1. Dedicated Visual Condition Logic Evaluation
    let conditionPassed = true;
    if (hook.conditionalRule) {
      const rule = hook.conditionalRule;
      conditionPassed = evaluateConditionRule(rule, runtimeVariables);

      if (conditionPassed) {
        // Execute Match action set if defined
        if (rule.onMatchActions && rule.onMatchActions.length > 0) {
          rule.onMatchActions.forEach((sub) => {
            runSingleAction(sub.action, sub.targetElementId, sub.actionPayload);
          });
        }
        // Legacy single action support
        if (rule.onMatchAction) {
          runSingleAction(rule.onMatchAction, rule.onMatchTargetId, rule.onMatchPayload);
        }
      } else {
        // Execute Mismatch (Else) action set if defined
        if (rule.onMismatchActions && rule.onMismatchActions.length > 0) {
          rule.onMismatchActions.forEach((sub) => {
            runSingleAction(sub.action, sub.targetElementId, sub.actionPayload);
          });
        }
        // Legacy single action support
        if (rule.onMismatchAction) {
          runSingleAction(rule.onMismatchAction, rule.onMismatchTargetId, rule.onMismatchPayload);
        }
      }
    }

    // If hook has a conditionalRule and it failed, subsequent actions/chains are gated and will NOT execute
    if (hook.conditionalRule && !conditionPassed) {
      return;
    }

    // 2. Multi-Action Trigger Chaining (supports simultaneous, sequential, and step-by-click actions with condition gates)
    if (hook.chainSteps && hook.chainSteps.length > 0) {
      if (hook.chainProgressionMode === 'step_by_click') {
        // --- STEP-BY-CLICK SEQUENCING ---
        // Reads and advances the current step index for this hook on each click/trigger
        const stepKey = `__hook_step_${hook.id}`;
        const currentStepIdx = Number(runtimeVariables[stepKey] || 0);
        const totalSteps = hook.chainSteps.length;
        const validIdx = currentStepIdx % totalSteps;
        const step = hook.chainSteps[validIdx];

        if (step) {
          // Check condition gate for this step
          const isGatePassed = evaluateConditionGate(step.conditionGate, runtimeVariables);
          if (!isGatePassed) {
            // Condition gate blocked this step from executing!
            if (step.gateFailureAction) {
              runSingleAction(
                step.gateFailureAction.action,
                step.gateFailureAction.targetElementId,
                step.gateFailureAction.actionPayload
              );
            }
            // Do NOT advance step index when gate fails!
            return;
          }

          if (step.executionMode === 'simultaneous') {
            // Simultaneously execute all actions in this step
            step.actions.forEach((sub) => {
              runSingleAction(sub.action, sub.targetElementId, sub.actionPayload);
            });
          } else {
            // Sequentially execute actions in this step
            step.actions.forEach((sub, subIdx) => {
              if (subIdx === 0) {
                runSingleAction(sub.action, sub.targetElementId, sub.actionPayload);
              } else {
                setTimeout(() => {
                  runSingleAction(sub.action, sub.targetElementId, sub.actionPayload);
                }, subIdx * 150);
              }
            });
          }
        }

        // Advance to next step (respecting chainLoop setting)
        let nextIdx = validIdx + 1;
        if (nextIdx >= totalSteps) {
          nextIdx = hook.chainLoop ? 0 : totalSteps - 1;
        }
        setVariable(stepKey, nextIdx);
      } else {
        // --- ALL AT ONCE (Standard Simultaneous / Timed Sequence) ---
        let cumulativeDelay = 0;
        hook.chainSteps.forEach((step) => {
          const stepDelay = (step.delayMs || 0) + cumulativeDelay;
          const executeStepActions = () => {
            // Check condition gate for this step
            const isGatePassed = evaluateConditionGate(step.conditionGate, runtimeVariables);
            if (!isGatePassed) {
              if (step.gateFailureAction) {
                runSingleAction(
                  step.gateFailureAction.action,
                  step.gateFailureAction.targetElementId,
                  step.gateFailureAction.actionPayload
                );
              }
              return;
            }

            if (step.executionMode === 'simultaneous') {
              // Simultaneously execute all actions in this step
              step.actions.forEach((sub) => {
                runSingleAction(sub.action, sub.targetElementId, sub.actionPayload);
              });
            } else {
              // Sequentially execute actions in this step
              step.actions.forEach((sub, subIdx) => {
                if (subIdx === 0) {
                  runSingleAction(sub.action, sub.targetElementId, sub.actionPayload);
                } else {
                  setTimeout(() => {
                    runSingleAction(sub.action, sub.targetElementId, sub.actionPayload);
                  }, subIdx * 150);
                }
              });
            }
          };

          if (stepDelay > 0) {
            setTimeout(executeStepActions, stepDelay);
          } else {
            executeStepActions();
          }

          cumulativeDelay += step.delayMs || 0;
        });
      }
    }

    // 3. Fallback direct execution if no condition and no chain steps
    if (!hook.conditionalRule && (!hook.chainSteps || hook.chainSteps.length === 0)) {
      runSingleAction(hook.action, hook.targetElementId, hook.actionPayload);
    }
  },

  dispatchTrigger: (elementId, trigger, context) => {
    const { document, activeSlideId, executeHook } = get();
    let sourceEl = document.slides.find((s) => s.id === activeSlideId)?.elements.find((el) => el.id === elementId);
    if (!sourceEl) {
      for (const s of document.slides) {
        const found = s.elements.find((el) => el.id === elementId);
        if (found) {
          sourceEl = found;
          break;
        }
      }
    }
    if (!sourceEl || !sourceEl.interactiveHooks?.length) return;

    sourceEl.interactiveHooks.forEach((hook) => {
      if (hookMatchesEvent(hook, trigger, context)) {
        executeHook(hook, context);
      }
    });
  },
}));

