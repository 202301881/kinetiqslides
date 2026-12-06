import React, { useRef, useState, useEffect } from 'react';
import { useDocumentStore } from '../../store/useDocumentStore';
import {
  SlideElement,
  InteractiveElement,
  TextElement,
  ShapeElement,
  TableElement,
  IconElement,
  FrameElement,
  ImageElement,
  MediaElement,
} from '../../types/schema';
import { mediaRegistry } from '../../utils/mediaRegistry';
import { ShapeRenderer } from './ShapeRenderer';
import {
  MousePointer,
  HelpCircle,
  RotateCw,
  Copy,
  Scissors,
  Clipboard,
  Trash2,
  ArrowUpToLine,
  ArrowDownToLine,
  MoveUp,
  MoveDown,
  Maximize,
  Plus,
  Minus,
  Sigma,
  Sparkles,
  AlignCenter,
  AlignVerticalSpaceAround,
  Image as ImageIcon,
  Video,
  Volume2,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { evaluateTableCell, calculateColumnSummary } from '../../utils/tableFormulaEvaluator';

type ResizeHandleType = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface DragState {
  type: 'drag';
  elementId: string;
  startX: number;
  startY: number;
  initElX: number;
  initElY: number;
  initScrollLeft: number;
  initScrollTop: number;
}

interface ResizeState {
  type: 'resize';
  elementId: string;
  handle: ResizeHandleType;
  startX: number;
  startY: number;
  initX: number;
  initY: number;
  initW: number;
  initH: number;
  initScrollLeft: number;
  initScrollTop: number;
}

interface RotateState {
  type: 'rotate';
  elementId: string;
  centerScreenX: number;
  centerScreenY: number;
}

interface SnapGuides {
  x: number | null;
  y: number | null;
}

export const SlideCanvas: React.FC = () => {
  const {
    document,
    activeSlideId,
    selectedElementIds,
    setSelectedElements,
    updateElement,
    zoomLevel,
    setZoomLevel,
    executeHook,
    deleteSelectedElements,
    duplicateSelectedElements,
    copySelectedElements,
    cutSelectedElements,
    pasteElements,
    nudgeSelectedElements,
    selectAllElements,
    clearSelection,
    undo,
    redo,
    startPresentation,
    nextSlide,
    prevSlide,
    duplicateSlide,
    addSlide,
    clipboard,
    openFrameEditor,
    bringElementForward,
    sendElementBackward,
    bringElementToFront,
    sendElementToBack,
    toggleInspectorCollapsed,
  } = useDocumentStore();

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const activeSlide = document.slides.find((s) => s.id === activeSlideId);

  // Context Menu State
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    targetType: 'element' | 'canvas';
    elementId?: string;
  } | null>(null);

  // Active transform state
  const [activeTransform, setActiveTransform] = useState<DragState | ResizeState | RotateState | null>(null);
  // Inline text editing state
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState<string>('');

  // Magnetic snap guide indicators
  const [snapGuides, setSnapGuides] = useState<SnapGuides>({ x: null, y: null });

  // Pan (Hand tool) state
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<{ startX: number; startY: number; scrollX: number; scrollY: number }>({
    startX: 0,
    startY: 0,
    scrollX: 0,
    scrollY: 0,
  });

  const canvasWidth = document.settings.dimensions.width; // 1920
  const canvasHeight = document.settings.dimensions.height; // 1080

  // Stop inline editing if element selection changes
  useEffect(() => {
    if (editingTextId && !selectedElementIds.includes(editingTextId)) {
      setEditingTextId(null);
    }
  }, [selectedElementIds, editingTextId]);

  // Inline table cell editing state
  const [editingTableCell, setEditingTableCell] = useState<{
    elementId: string;
    isHeader: boolean;
    rowIndex: number;
    colIndex: number;
  } | null>(null);
  const [editingTableCellValue, setEditingTableCellValue] = useState<string>('');

  const commitTableCell = () => {
    if (!editingTableCell) return;
    const { elementId, isHeader, rowIndex, colIndex } = editingTableCell;
    const el = activeSlide?.elements.find((e) => e.id === elementId) as TableElement | undefined;
    if (el && el.type === 'table') {
      if (isHeader) {
        const newHeaders = [...el.headers];
        newHeaders[colIndex] = editingTableCellValue;
        updateElement(elementId, { headers: newHeaders });
      } else {
        const newData = el.data.map((row) => [...row]);
        if (newData[rowIndex]) {
          newData[rowIndex][colIndex] = editingTableCellValue;
          updateElement(elementId, { data: newData });
        }
      }
    }
    setEditingTableCell(null);
  };

  useEffect(() => {
    if (editingTableCell && !selectedElementIds.includes(editingTableCell.elementId)) {
      commitTableCell();
    }
  }, [selectedElementIds]);

  const handleAddTableRow = (tableEl: TableElement) => {
    const newRow = Array.from({ length: tableEl.cols }, () => '');
    const newData = [...tableEl.data, newRow];
    updateElement(tableEl.id, {
      rows: tableEl.rows + 1,
      data: newData,
      height: tableEl.height + 40,
    });
  };

  const handleRemoveTableRow = (tableEl: TableElement) => {
    if (tableEl.rows <= 1) return;
    const newData = tableEl.data.slice(0, -1);
    updateElement(tableEl.id, {
      rows: tableEl.rows - 1,
      data: newData,
      height: Math.max(120, tableEl.height - 40),
    });
  };

  const handleAddTableCol = (tableEl: TableElement) => {
    const newHeaders = [...tableEl.headers, `Col ${tableEl.cols + 1}`];
    const newData = tableEl.data.map((row) => [...row, '']);
    const newOps = tableEl.summaryRow
      ? [...(tableEl.summaryRow.operations || []), 'none' as const]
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

  const handleRemoveTableCol = (tableEl: TableElement) => {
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

  const handleToggleTableSummary = (tableEl: TableElement) => {
    const currentEnabled = Boolean(tableEl.summaryRow?.enabled);
    const operations =
      tableEl.summaryRow?.operations || Array.from({ length: tableEl.cols }, () => 'none' as const);
    updateElement(tableEl.id, {
      summaryRow: {
        enabled: !currentEnabled,
        label: tableEl.summaryRow?.label || 'Total',
        operations,
      },
      height: !currentEnabled ? tableEl.height + 40 : Math.max(120, tableEl.height - 40),
    });
  };

  const commitTextEdit = () => {
    if (editingTextId) {
      updateElement(editingTextId, { content: editingContent });
      setEditingTextId(null);
    }
  };

  const centerHorizontally = (elId: string) => {
    const el = activeSlide?.elements.find((e) => e.id === elId);
    if (!el) return;
    updateElement(elId, { x: Math.round((canvasWidth - el.width) / 2) });
  };

  const centerVertically = (elId: string) => {
    const el = activeSlide?.elements.find((e) => e.id === elId);
    if (!el) return;
    updateElement(elId, { y: Math.round((canvasHeight - el.height) / 2) });
  };

  const handleElementContextMenu = (e: React.MouseEvent, element: SlideElement) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedElementIds.includes(element.id)) {
      setSelectedElements([element.id]);
    }
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      targetType: 'element',
      elementId: element.id,
    });
  };

  const handleCanvasContextMenu = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.id === 'slide-viewport' ||
      target.id === 'canvas-staging-area' ||
      target.tagName === 'MAIN'
    ) {
      e.preventDefault();
      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        targetType: 'canvas',
      });
    }
  };

  // Close context menu on global click
  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  // Track previous zoom level to preserve the focal point when zooming
  const prevZoomRef = useRef(zoomLevel);

  // Re-anchor focal point smoothly when zoom changes
  useEffect(() => {
    const container = scrollContainerRef.current;
    const viewport = viewportRef.current;
    if (!container || !viewport) return;

    const prevZoom = prevZoomRef.current;
    if (prevZoom === zoomLevel) return;

    const containerRect = container.getBoundingClientRect();
    const viewportRect = viewport.getBoundingClientRect();

    // Center coordinates of visible area
    const viewCenterX = containerRect.left + container.clientWidth / 2;
    const viewCenterY = containerRect.top + container.clientHeight / 2;

    // Slide coordinates (0..1920, 0..1080) at the visible center
    const slideCenterX = (viewCenterX - viewportRect.left) / prevZoom;
    const slideCenterY = (viewCenterY - viewportRect.top) / prevZoom;

    const focalX = isNaN(slideCenterX) ? canvasWidth / 2 : Math.max(0, Math.min(canvasWidth, slideCenterX));
    const focalY = isNaN(slideCenterY) ? canvasHeight / 2 : Math.max(0, Math.min(canvasHeight, slideCenterY));

    prevZoomRef.current = zoomLevel;

    requestAnimationFrame(() => {
      const newContainerRect = container.getBoundingClientRect();
      const newViewportRect = viewport.getBoundingClientRect();

      const newFocalScreenX = newViewportRect.left + focalX * zoomLevel;
      const newFocalScreenY = newViewportRect.top + focalY * zoomLevel;

      const targetCenterX = newContainerRect.left + container.clientWidth / 2;
      const targetCenterY = newContainerRect.top + container.clientHeight / 2;

      container.scrollLeft += newFocalScreenX - targetCenterX;
      container.scrollTop += newFocalScreenY - targetCenterY;
    });
  }, [zoomLevel, canvasWidth, canvasHeight]);

  // Ensure slide viewport always maintains its dimensional styles, background, and full opacity
  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.style.width = `${canvasWidth * zoomLevel}px`;
      viewportRef.current.style.height = `${canvasHeight * zoomLevel}px`;
      viewportRef.current.style.backgroundColor = activeSlide?.backgroundColor || '#ffffff';
      viewportRef.current.style.opacity = '1';
    }
  }, [canvasWidth, canvasHeight, zoomLevel, activeSlide?.backgroundColor, activeSlide?.id]);

  // Center slide in view on initial mount if content overflows
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    requestAnimationFrame(() => {
      if (container.scrollWidth > container.clientWidth) {
        container.scrollLeft = Math.round((container.scrollWidth - container.clientWidth) / 2);
      }
      if (container.scrollHeight > container.clientHeight) {
        container.scrollTop = Math.round((container.scrollHeight - container.clientHeight) / 2);
      }
    });
  }, []);

  // Ctrl + Mouse Wheel zoom shortcut
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.05 : -0.05;
        const currentZoom = useDocumentStore.getState().zoomLevel;
        const nextZoom = Math.round(Math.max(0.10, Math.min(2.00, currentZoom + delta)) * 100) / 100;
        if (nextZoom !== currentZoom) {
          setZoomLevel(nextZoom);
        }
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [setZoomLevel]);

  // Global Keyboard Hotkeys Engine
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        Boolean(editingTextId) ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      // Escape commits text edit and clears element selection
      if (e.key === 'Escape') {
        if (editingTextId) {
          commitTextEdit();
        } else {
          clearSelection();
        }
        setContextMenu(null);
        return;
      }

      // If user is actively typing in a text field, do not trigger editing hotkeys
      if (isInput) return;

      // Close context menu on any keypress
      if (contextMenu) {
        setContextMenu(null);
      }

      // Space pan tool toggle
      if (e.code === 'Space' && !e.repeat) {
        setIsSpacePressed(true);
      }

      // BACKSPACE or DELETE: Deletes selected elements immediately!
      if (e.key === 'Backspace' || e.key === 'Delete') {
        if (selectedElementIds.length > 0) {
          e.preventDefault();
          deleteSelectedElements();
        }
        return;
      }

      // Ctrl or Meta (Command) combinations
      if (e.ctrlKey || e.metaKey) {
        const key = e.key.toLowerCase();

        // Undo (Ctrl+Z) / Redo (Ctrl+Shift+Z or Ctrl+Y)
        if (key === 'z') {
          e.preventDefault();
          if (e.shiftKey) {
            redo();
          } else {
            undo();
          }
          return;
        }

        if (key === 'y') {
          e.preventDefault();
          redo();
          return;
        }

        // Copy (Ctrl+C)
        if (key === 'c') {
          if (selectedElementIds.length > 0) {
            e.preventDefault();
            copySelectedElements();
          }
          return;
        }

        // Cut (Ctrl+X)
        if (key === 'x') {
          if (selectedElementIds.length > 0) {
            e.preventDefault();
            cutSelectedElements();
          }
          return;
        }

        // Paste (Ctrl+V)
        if (key === 'v') {
          e.preventDefault();
          pasteElements();
          return;
        }

        // Duplicate (Ctrl+D)
        if (key === 'd') {
          e.preventDefault();
          if (selectedElementIds.length > 0) {
            duplicateSelectedElements();
          } else if (activeSlideId) {
            duplicateSlide(activeSlideId);
          }
          return;
        }

        // Select All (Ctrl+A)
        if (key === 'a') {
          e.preventDefault();
          selectAllElements();
          return;
        }

        // Toggle Inspector (Ctrl+] or Ctrl+[)
        if (key === ']' || key === '[') {
          e.preventDefault();
          toggleInspectorCollapsed();
          return;
        }
      }

      // Arrow Keys -> Pixel-Perfect Nudge
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        if (selectedElementIds.length > 0) {
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          let dx = 0;
          let dy = 0;
          if (e.key === 'ArrowUp') dy = -step;
          if (e.key === 'ArrowDown') dy = step;
          if (e.key === 'ArrowLeft') dx = -step;
          if (e.key === 'ArrowRight') dx = step;
          nudgeSelectedElements(dx, dy);
          return;
        }
      }

      // F5 -> Fullscreen presentation (Shift+F5 starts from current slide)
      if (e.key === 'F5') {
        e.preventDefault();
        const slideIndex = e.shiftKey
          ? Math.max(0, document.slides.findIndex((s) => s.id === activeSlideId))
          : 0;
        startPresentation('fullscreen', slideIndex);
        return;
      }

      // PageUp / PageDown -> Navigate slides in editor
      if (e.key === 'PageUp') {
        e.preventDefault();
        prevSlide();
        return;
      }

      if (e.key === 'PageDown') {
        e.preventDefault();
        nextSlide();
        return;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    editingTextId,
    editingContent,
    selectedElementIds,
    activeSlideId,
    document.slides,
    contextMenu,
    deleteSelectedElements,
    copySelectedElements,
    cutSelectedElements,
    pasteElements,
    duplicateSelectedElements,
    selectAllElements,
    nudgeSelectedElements,
    toggleInspectorCollapsed,
    undo,
    redo,
    clearSelection,
    startPresentation,
    prevSlide,
    nextSlide,
    duplicateSlide,
  ]);

  // Pan initiation (Middle click or Space + Left click)
  const handleMainMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && isSpacePressed)) {
      e.preventDefault();
      setIsPanning(true);
      panStartRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        scrollX: scrollContainerRef.current?.scrollLeft || 0,
        scrollY: scrollContainerRef.current?.scrollTop || 0,
      };
    }
  };

  // Window listeners for active panning
  useEffect(() => {
    if (!isPanning) return;

    const handlePanMove = (e: MouseEvent) => {
      if (!scrollContainerRef.current) return;
      const dx = e.clientX - panStartRef.current.startX;
      const dy = e.clientY - panStartRef.current.startY;
      scrollContainerRef.current.scrollLeft = panStartRef.current.scrollX - dx;
      scrollContainerRef.current.scrollTop = panStartRef.current.scrollY - dy;
    };

    const handlePanUp = (e: MouseEvent) => {
      if (e.button === 1 || e.button === 0) {
        setIsPanning(false);
      }
    };

    window.addEventListener('mousemove', handlePanMove);
    window.addEventListener('mouseup', handlePanUp);
    return () => {
      window.removeEventListener('mousemove', handlePanMove);
      window.removeEventListener('mouseup', handlePanUp);
    };
  }, [isPanning]);

  // Global mousemove and mouseup listeners for drag, resize, and rotate
  useEffect(() => {
    if (!activeTransform) return;

    const handleWindowMouseMove = (e: MouseEvent) => {
      const scrollDeltaX =
        scrollContainerRef.current && 'initScrollLeft' in activeTransform
          ? scrollContainerRef.current.scrollLeft - activeTransform.initScrollLeft
          : 0;
      const scrollDeltaY =
        scrollContainerRef.current && 'initScrollTop' in activeTransform
          ? scrollContainerRef.current.scrollTop - activeTransform.initScrollTop
          : 0;

      if (activeTransform.type === 'drag') {
        const deltaX = (e.clientX - activeTransform.startX + scrollDeltaX) / zoomLevel;
        const deltaY = (e.clientY - activeTransform.startY + scrollDeltaY) / zoomLevel;

        let targetX = Math.round(activeTransform.initElX + deltaX);
        let targetY = Math.round(activeTransform.initElY + deltaY);

        const currentEl = activeSlide?.elements.find((el) => el.id === activeTransform.elementId);
        const currentW = currentEl?.width || 100;
        const currentH = currentEl?.height || 100;

        let guideX: number | null = null;
        let guideY: number | null = null;

        // Magnetic Edge & Center Snapping (Bypass when Alt is held)
        if (!e.altKey) {
          const SNAP_THRESHOLD = 8; // Snap distance in slide pixels

          // Horizontal Snapping
          if (Math.abs(targetX) <= SNAP_THRESHOLD) {
            targetX = 0; // Snap to Left Edge
            guideX = 0;
          } else if (Math.abs(targetX + currentW / 2 - canvasWidth / 2) <= SNAP_THRESHOLD) {
            targetX = Math.round((canvasWidth - currentW) / 2); // Snap to Center X
            guideX = canvasWidth / 2;
          } else if (Math.abs(targetX + currentW - canvasWidth) <= SNAP_THRESHOLD) {
            targetX = canvasWidth - currentW; // Snap to Right Edge
            guideX = canvasWidth;
          }

          // Vertical Snapping
          if (Math.abs(targetY) <= SNAP_THRESHOLD) {
            targetY = 0; // Snap to Top Edge
            guideY = 0;
          } else if (Math.abs(targetY + currentH / 2 - canvasHeight / 2) <= SNAP_THRESHOLD) {
            targetY = Math.round((canvasHeight - currentH) / 2); // Snap to Middle Y
            guideY = canvasHeight / 2;
          } else if (Math.abs(targetY + currentH - canvasHeight) <= SNAP_THRESHOLD) {
            targetY = canvasHeight - currentH; // Snap to Bottom Edge
            guideY = canvasHeight;
          }
        }

        setSnapGuides({ x: guideX, y: guideY });

        updateElement(activeTransform.elementId, {
          x: targetX,
          y: targetY,
        });
      } else if (activeTransform.type === 'resize') {
        const deltaX = (e.clientX - activeTransform.startX + scrollDeltaX) / zoomLevel;
        const deltaY = (e.clientY - activeTransform.startY + scrollDeltaY) / zoomLevel;

        let newX = activeTransform.initX;
        let newY = activeTransform.initY;
        let newW = activeTransform.initW;
        let newH = activeTransform.initH;

        const { handle } = activeTransform;

        // Width & horizontal position
        if (handle.includes('e')) {
          newW = Math.max(30, Math.round(activeTransform.initW + deltaX));
        } else if (handle.includes('w')) {
          const rawW = activeTransform.initW - deltaX;
          newW = Math.max(30, Math.round(rawW));
          newX = Math.round(activeTransform.initX + (activeTransform.initW - newW));
        }

        // Height & vertical position
        if (handle.includes('s')) {
          newH = Math.max(30, Math.round(activeTransform.initH + deltaY));
        } else if (handle.includes('n')) {
          const rawH = activeTransform.initH - deltaY;
          newH = Math.max(30, Math.round(rawH));
          newY = Math.round(activeTransform.initY + (activeTransform.initH - newH));
        }

        let guideX: number | null = null;
        let guideY: number | null = null;

        if (!e.altKey) {
          const SNAP_THRESHOLD = 8;
          // Snap resizing east handle to Right Edge
          if (handle.includes('e') && Math.abs(newX + newW - canvasWidth) <= SNAP_THRESHOLD) {
            newW = canvasWidth - newX;
            guideX = canvasWidth;
          }
          // Snap resizing west handle to Left Edge
          if (handle.includes('w') && Math.abs(newX) <= SNAP_THRESHOLD) {
            newW += newX;
            newX = 0;
            guideX = 0;
          }
          // Snap resizing south handle to Bottom Edge
          if (handle.includes('s') && Math.abs(newY + newH - canvasHeight) <= SNAP_THRESHOLD) {
            newH = canvasHeight - newY;
            guideY = canvasHeight;
          }
          // Snap resizing north handle to Top Edge
          if (handle.includes('n') && Math.abs(newY) <= SNAP_THRESHOLD) {
            newH += newY;
            newY = 0;
            guideY = 0;
          }
        }

        setSnapGuides({ x: guideX, y: guideY });

        updateElement(activeTransform.elementId, {
          x: newX,
          y: newY,
          width: newW,
          height: newH,
        });
      } else if (activeTransform.type === 'rotate') {
        const angleRad = Math.atan2(
          e.clientY - activeTransform.centerScreenY,
          e.clientX - activeTransform.centerScreenX
        );
        let angleDeg = Math.round((angleRad * 180) / Math.PI) + 90;
        if (angleDeg < 0) angleDeg += 360;

        // Snap to 15-degree intervals if Shift is held
        if (e.shiftKey) {
          angleDeg = Math.round(angleDeg / 15) * 15;
        }

        updateElement(activeTransform.elementId, {
          rotation: angleDeg % 360,
        });
      }
    };

    const handleWindowMouseUp = () => {
      setActiveTransform(null);
      setSnapGuides({ x: null, y: null });
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, [activeTransform, zoomLevel, updateElement, activeSlide, canvasWidth, canvasHeight]);

  if (!activeSlide) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
        No active slide selected.
      </div>
    );
  }

  const handleCanvasBackgroundClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.id === 'slide-viewport' ||
      target.id === 'canvas-staging-area' ||
      target.tagName === 'MAIN'
    ) {
      setSelectedElements([]);
      if (editingTextId) {
        commitTextEdit();
      }
    }
  };

  // 1. Element Drag Initiation
  const handleElementMouseDown = (e: React.MouseEvent, element: SlideElement) => {
    if (editingTextId === element.id) return;
    if (e.button !== 0 || isSpacePressed) return; // Ignore right/middle click or when hand panning
    e.stopPropagation();

    setSelectedElements([element.id]);

    if (!element.isLocked) {
      setActiveTransform({
        type: 'drag',
        elementId: element.id,
        startX: e.clientX,
        startY: e.clientY,
        initElX: element.x,
        initElY: element.y,
        initScrollLeft: scrollContainerRef.current?.scrollLeft || 0,
        initScrollTop: scrollContainerRef.current?.scrollTop || 0,
      });
    }
  };

  // 2. Resize Handle Drag Initiation
  const handleResizeMouseDown = (
    e: React.MouseEvent,
    element: SlideElement,
    handle: ResizeHandleType
  ) => {
    e.stopPropagation();
    if (element.isLocked || isSpacePressed) return;

    setActiveTransform({
      type: 'resize',
      elementId: element.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      initX: element.x,
      initY: element.y,
      initW: element.width,
      initH: element.height,
      initScrollLeft: scrollContainerRef.current?.scrollLeft || 0,
      initScrollTop: scrollContainerRef.current?.scrollTop || 0,
    });
  };

  // 3. Rotation Handle Drag Initiation
  const handleRotateMouseDown = (e: React.MouseEvent, element: SlideElement) => {
    e.stopPropagation();
    if (element.isLocked || isSpacePressed || !viewportRef.current) return;

    const viewportRect = viewportRef.current.getBoundingClientRect();
    const centerSlideX = element.x + element.width / 2;
    const centerSlideY = element.y + element.height / 2;

    const centerScreenX = viewportRect.left + centerSlideX * zoomLevel;
    const centerScreenY = viewportRect.top + centerSlideY * zoomLevel;

    setActiveTransform({
      type: 'rotate',
      elementId: element.id,
      centerScreenX,
      centerScreenY,
    });
  };

  // 4. Inline Text Editing
  const handleTextDoubleClick = (element: TextElement) => {
    if (element.isLocked) return;
    setEditingTextId(element.id);
    setEditingContent(element.content);
  };

  // Active cursor class based on state
  const getContainerCursorClass = () => {
    if (isPanning) return 'cursor-grabbing';
    if (isSpacePressed) return 'cursor-grab';
    if (!activeTransform) return 'cursor-default';
    if (activeTransform.type === 'drag') return 'cursor-grabbing';
    if (activeTransform.type === 'rotate') return 'cursor-grabbing';
    if (activeTransform.type === 'resize') {
      const { handle } = activeTransform;
      if (handle === 'nw' || handle === 'se') return 'cursor-nwse-resize';
      if (handle === 'ne' || handle === 'sw') return 'cursor-nesw-resize';
      if (handle === 'n' || handle === 's') return 'cursor-ns-resize';
      if (handle === 'e' || handle === 'w') return 'cursor-ew-resize';
    }
    return 'cursor-default';
  };

  // Render individual slide element by type
  const renderElementContent = (element: SlideElement) => {
    switch (element.type) {
      case 'text': {
        const textEl = element as TextElement;
        const isEditing = editingTextId === textEl.id;

        const textDecoration = [
          textEl.underline ? 'underline' : '',
          textEl.strikethrough ? 'line-through' : '',
        ]
          .filter(Boolean)
          .join(' ');

        const verticalAlignClass =
          textEl.verticalAlign === 'middle'
            ? 'flex items-center'
            : textEl.verticalAlign === 'bottom'
            ? 'flex items-end'
            : 'flex items-start';

        if (isEditing) {
          return (
            <textarea
              autoFocus
              value={editingContent}
              onChange={(e) => setEditingContent(e.target.value)}
              onBlur={commitTextEdit}
              onKeyDown={(e) => {
                if (e.key === 'Escape') commitTextEdit();
              }}
              style={{
                fontSize: `${textEl.fontSize}px`,
                fontFamily: textEl.fontFamily,
                fontWeight: textEl.fontWeight,
                fontStyle: textEl.fontStyle,
                textAlign: textEl.textAlign,
                textDecoration,
                color: textEl.textColor || '#0f172a',
                lineHeight: textEl.lineHeight || 1.25,
              }}
              className="w-full h-full p-0 bg-transparent border-none outline-none resize-none cursor-text select-text"
              onClick={(e) => e.stopPropagation()}
            />
          );
        }

        return (
          <div
            onDoubleClick={() => handleTextDoubleClick(textEl)}
            style={{
              fontSize: `${textEl.fontSize}px`,
              fontFamily: textEl.fontFamily,
              fontWeight: textEl.fontWeight,
              fontStyle: textEl.fontStyle,
              textAlign: textEl.textAlign,
              textDecoration,
              color: textEl.textColor || '#0f172a',
              lineHeight: textEl.lineHeight || 1.25,
              whiteSpace: 'pre-wrap',
            }}
            className={cn('w-full h-full select-none cursor-move', verticalAlignClass)}
            title="Double-click to edit text"
          >
            <div className="w-full">{textEl.content}</div>
          </div>
        );
      }

      case 'shape': {
        return <ShapeRenderer element={element as ShapeElement} />;
      }

      case 'icon': {
        const iconEl = element as IconElement;
        const baseName = (iconEl.iconName || 'star').replace(/^(fa-(solid|regular)\s+fa-|fa-)/, '');
        const stylePrefix = iconEl.iconStyle === 'regular' ? 'fa-regular' : 'fa-solid';
        const iconClass = iconEl.className
          ? iconEl.className.replace(/fa-(regular|solid)/, stylePrefix)
          : `${stylePrefix} fa-${baseName}`;
        return (
          <div
            style={{ color: iconEl.color || '#0284c7' }}
            className="w-full h-full flex items-center justify-center cursor-move select-none"
          >
            <i
              className={iconClass}
              style={{
                fontSize: `${Math.min(element.width, element.height) * 0.8}px`,
                lineHeight: 1,
              }}
            />
          </div>
        );
      }

      case 'table': {
        const tableEl = element as TableElement;
        const isSelected = selectedElementIds.includes(tableEl.id);
        const cellPadding = tableEl.cellPadding ?? 10;
        const borderWidth = tableEl.borderWidth ?? 1;
        const borderColor = tableEl.borderColor || '#cbd5e1';
        const headerBg = tableEl.headerBgColor || '#065f46';
        const headerText = tableEl.headerTextColor || '#ffffff';
        const cellBg = tableEl.cellBgColor || '#ffffff';
        const cellText = tableEl.cellTextColor || '#0f172a';
        const zebraStriping = Boolean(tableEl.zebraStriping);
        const zebraColor = tableEl.zebraColor || '#f8fafc';
        const globalAlign = tableEl.textAlign || 'left';
        const summaryRow = tableEl.summaryRow;

        return (
          <div
            className="w-full h-full overflow-hidden rounded-xl shadow-sm flex flex-col relative"
            style={{
              backgroundColor: cellBg,
              border: `${borderWidth}px solid ${borderColor}`,
            }}
          >
            {/* Quick Floating Matrix Actions Toolbar when Selected on Canvas */}
            {isSelected && (
              <div
                className="absolute -top-9 left-2 z-30 flex items-center gap-1 bg-slate-900/90 backdrop-blur-md text-white px-2 py-0.5 rounded-lg shadow-lg border border-slate-700 text-[10px] select-none"
                onMouseDown={(e) => e.stopPropagation()}
              >
                <span className="font-mono text-emerald-400 font-bold mr-1">
                  {tableEl.cols}×{tableEl.rows}
                </span>
                <button
                  type="button"
                  onClick={() => handleAddTableRow(tableEl)}
                  className="px-1.5 py-0.5 rounded hover:bg-slate-700 text-slate-200 hover:text-white transition cursor-pointer flex items-center gap-0.5"
                  title="Add Row Below"
                >
                  <Plus className="size-2.5" /> Row
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveTableRow(tableEl)}
                  disabled={tableEl.rows <= 1}
                  className="px-1.5 py-0.5 rounded hover:bg-slate-700 text-slate-200 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-0.5"
                  title="Delete Last Row"
                >
                  <Minus className="size-2.5" /> Row
                </button>
                <span className="text-slate-600">|</span>
                <button
                  type="button"
                  onClick={() => handleAddTableCol(tableEl)}
                  className="px-1.5 py-0.5 rounded hover:bg-slate-700 text-slate-200 hover:text-white transition cursor-pointer flex items-center gap-0.5"
                  title="Add Column Right"
                >
                  <Plus className="size-2.5" /> Col
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveTableCol(tableEl)}
                  disabled={tableEl.cols <= 1}
                  className="px-1.5 py-0.5 rounded hover:bg-slate-700 text-slate-200 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer flex items-center gap-0.5"
                  title="Delete Last Column"
                >
                  <Minus className="size-2.5" /> Col
                </button>
                <span className="text-slate-600">|</span>
                <button
                  type="button"
                  onClick={() => handleToggleTableSummary(tableEl)}
                  className={cn(
                    'px-1.5 py-0.5 rounded transition cursor-pointer flex items-center gap-0.5',
                    summaryRow?.enabled
                      ? 'bg-emerald-700 text-white font-bold'
                      : 'hover:bg-slate-700 text-slate-300'
                  )}
                  title="Toggle Calculation / Summary Row (Σ)"
                >
                  <Sigma className="size-2.5" /> {summaryRow?.enabled ? 'Σ On' : 'Σ Off'}
                </button>
              </div>
            )}

            <div className="w-full h-full overflow-auto">
              <table className="w-full h-full border-collapse">
                <thead>
                  <tr style={{ backgroundColor: headerBg, color: headerText }}>
                    {tableEl.headers.map((h, cIdx) => {
                      const isEditing =
                        editingTableCell?.elementId === tableEl.id &&
                        editingTableCell.isHeader &&
                        editingTableCell.colIndex === cIdx;
                      const colAlign = tableEl.columnAlignments?.[cIdx] || globalAlign;

                      return (
                        <th
                          key={cIdx}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            setEditingTableCell({
                              elementId: tableEl.id,
                              isHeader: true,
                              rowIndex: -1,
                              colIndex: cIdx,
                            });
                            setEditingTableCellValue(h);
                          }}
                          style={{
                            padding: `${cellPadding}px`,
                            borderBottom: `${borderWidth}px solid ${borderColor}`,
                            borderRight: `${borderWidth}px solid ${borderColor}`,
                            textAlign: colAlign,
                          }}
                          className="font-bold text-sm tracking-wide relative group cursor-pointer transition-colors"
                          title="Double-click to edit header"
                        >
                          {isEditing ? (
                            <input
                              autoFocus
                              type="text"
                              value={editingTableCellValue}
                              onChange={(e) => setEditingTableCellValue(e.target.value)}
                              onBlur={commitTableCell}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') commitTableCell();
                                if (e.key === 'Escape') setEditingTableCell(null);
                              }}
                              className="w-full bg-white/20 text-white px-1 py-0.5 rounded text-sm font-bold border border-white/40 focus:outline-none"
                            />
                          ) : (
                            <div className="flex items-center justify-between gap-1">
                              <span className="truncate">{h}</span>
                              <span className="text-[9px] font-mono opacity-0 group-hover:opacity-75 transition-opacity">
                                ✎
                              </span>
                            </div>
                          )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>

                <tbody>
                  {tableEl.data.map((row, rIdx) => {
                    const isEven = rIdx % 2 === 0;
                    const rowBg = zebraStriping && !isEven ? zebraColor : cellBg;

                    return (
                      <tr
                        key={rIdx}
                        style={{ backgroundColor: rowBg, color: cellText }}
                        className="hover:bg-slate-100/50 transition-colors"
                      >
                        {row.map((cell, cIdx) => {
                          const isEditing =
                            editingTableCell?.elementId === tableEl.id &&
                            !editingTableCell.isHeader &&
                            editingTableCell.rowIndex === rIdx &&
                            editingTableCell.colIndex === cIdx;
                          const colAlign = tableEl.columnAlignments?.[cIdx] || globalAlign;
                          const displayVal = evaluateTableCell(cell, tableEl.data);

                          return (
                            <td
                              key={cIdx}
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                setEditingTableCell({
                                  elementId: tableEl.id,
                                  isHeader: false,
                                  rowIndex: rIdx,
                                  colIndex: cIdx,
                                });
                                setEditingTableCellValue(cell);
                              }}
                              style={{
                                padding: `${cellPadding}px`,
                                borderBottom: `${borderWidth}px solid ${borderColor}`,
                                borderRight: `${borderWidth}px solid ${borderColor}`,
                                textAlign: colAlign,
                              }}
                              className="text-sm font-medium relative group cursor-pointer transition-colors"
                              title={
                                cell.startsWith('=')
                                  ? `Formula: ${cell} (Double-click to edit)`
                                  : 'Double-click to edit cell'
                              }
                            >
                              {isEditing ? (
                                <input
                                  autoFocus
                                  type="text"
                                  value={editingTableCellValue}
                                  onChange={(e) => setEditingTableCellValue(e.target.value)}
                                  onBlur={commitTableCell}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') commitTableCell();
                                    if (e.key === 'Escape') setEditingTableCell(null);
                                  }}
                                  className="w-full bg-white border border-emerald-500 rounded px-1.5 py-0.5 text-slate-900 font-mono text-xs shadow-inner focus:outline-none"
                                />
                              ) : (
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className={cn(
                                      'truncate',
                                      cell.startsWith('=') && 'font-mono text-emerald-900 font-semibold'
                                    )}
                                  >
                                    {displayVal}
                                  </span>
                                  {cell.startsWith('=') && (
                                    <span
                                      className="text-[9px] bg-emerald-100 text-emerald-800 px-1 rounded font-mono"
                                      title={`Formula: ${cell}`}
                                    >
                                      fx
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>

                {/* Calculation Summary Row (if enabled) */}
                {summaryRow?.enabled && (
                  <tfoot>
                    <tr
                      style={{
                        backgroundColor: zebraStriping ? zebraColor : cellBg,
                        color: cellText,
                        borderTop: `2px solid ${borderColor}`,
                      }}
                      className="font-bold text-sm bg-slate-100/70"
                    >
                      {tableEl.headers.map((_, cIdx) => {
                        const colAlign = tableEl.columnAlignments?.[cIdx] || globalAlign;
                        const operation = summaryRow.operations[cIdx] || 'none';
                        const calculatedStat = calculateColumnSummary(
                          tableEl.data,
                          cIdx,
                          operation
                        );

                        return (
                          <td
                            key={cIdx}
                            style={{
                              padding: `${cellPadding}px`,
                              borderRight: `${borderWidth}px solid ${borderColor}`,
                              textAlign: colAlign,
                            }}
                            className="font-bold font-mono text-emerald-950"
                          >
                            {cIdx === 0 && operation === 'none' ? (
                              <span className="font-sans text-xs uppercase tracking-wider text-slate-700">
                                {summaryRow.label || 'Total'}
                              </span>
                            ) : operation !== 'none' ? (
                              <div className="flex items-center gap-1 justify-start">
                                <span className="text-[10px] text-slate-500 uppercase">
                                  {operation}:
                                </span>
                                <span className="font-bold">{calculatedStat}</span>
                              </div>
                            ) : null}
                          </td>
                        );
                      })}
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        );
      }

      case 'interactive': {
        const interEl = element as InteractiveElement;

        if (interEl.interactiveKind === 'button') {
          return (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (interEl.interactiveHooks?.length > 0) {
                  interEl.interactiveHooks.forEach((hook) => executeHook(hook));
                }
              }}
              className="w-full h-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold flex items-center justify-center gap-2 shadow-beautiful-md transition active:scale-95 text-lg px-4 cursor-pointer"
            >
              <MousePointer className="size-5" />
              <span>{interEl.label}</span>
            </button>
          );
        }

        if (interEl.interactiveKind === 'input_field') {
          const rule = interEl.validationRule;
          const displayLabel = rule?.shorthand || (rule?.expected ? `Regex: ${rule.expected}` : 'Has text input');

          return (
            <div className="w-full h-full flex flex-col justify-center cursor-move group/input">
              <div className="flex gap-2 relative">
                <input
                  type="text"
                  readOnly
                  placeholder={interEl.placeholder || 'Student answer here...'}
                  className="flex-1 h-14 bg-white border-2 border-emerald-600 focus:border-emerald-500 rounded-xl px-4 text-xl text-slate-900 placeholder-slate-400 shadow-sm cursor-move"
                  onClick={(e) => e.stopPropagation()}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  className="px-5 h-14 bg-emerald-800 text-white font-bold rounded-xl text-base shadow-sm pointer-events-none select-none flex items-center gap-1.5"
                >
                  <span>Submit</span>
                </button>

                {/* Shorthand / Rule Pill */}
                <span className="absolute right-28 top-3 text-xs bg-emerald-50 text-emerald-900 font-medium px-2.5 py-1 rounded-md border border-emerald-200 shadow-2xs flex items-center gap-1.5 max-w-[280px] truncate">
                  <span className="size-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  <span className="truncate">{displayLabel}</span>
                </span>
              </div>
            </div>
          );
        }

        if (interEl.interactiveKind === 'quiz_card') {
          return (
            <div className="w-full h-full bg-white border border-slate-200 rounded-2xl p-7 flex flex-col justify-between shadow-beautiful-md cursor-move">
              <div>
                <div className="flex items-center gap-2 text-cyan-700 text-sm font-semibold mb-2">
                  <HelpCircle className="size-4" />
                  <span>Formative Question ({interEl.points} pts)</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-6 tracking-tight">
                  {interEl.question}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {interEl.options.map((opt, idx) => (
                  <div
                    key={opt.id}
                    className="p-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between text-lg text-slate-800 transition shadow-xs"
                  >
                    <span>
                      <strong className="text-cyan-700 mr-2 font-mono">{String.fromCharCode(65 + idx)}.</strong>
                      {opt.text}
                    </span>
                    {opt.isCorrect && (
                      <span className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 rounded-md font-mono">
                        Correct Answer
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {interEl.explanation && (
                <p className="text-sm text-slate-600 italic mt-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  Rationale: {interEl.explanation}
                </p>
              )}
            </div>
          );
        }

        return <div className="text-slate-800 text-xs cursor-move">Interactive Component</div>;
      }

      case 'frame': {
        const frameEl = element as FrameElement;
        return (
          <div
            onDoubleClick={(e) => {
              e.stopPropagation();
              openFrameEditor(frameEl.id);
            }}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: `${frameEl.borderRadius || 0}px`,
              border: `${frameEl.borderWidth || 1}px solid ${frameEl.borderColor || '#cbd5e1'}`,
              overflowY: frameEl.scrollDirection === 'vertical' || frameEl.scrollDirection === 'both' ? 'auto' : 'hidden',
              overflowX: frameEl.scrollDirection === 'horizontal' || frameEl.scrollDirection === 'both' ? 'auto' : 'hidden',
              backgroundColor: frameEl.backgroundColor || '#ffffff',
              ...(frameEl.backgroundGradient
                ? {
                    background:
                      frameEl.backgroundGradient.type === 'linear'
                        ? `linear-gradient(${frameEl.backgroundGradient.angle}deg, ${frameEl.backgroundGradient.startColor}, ${frameEl.backgroundGradient.endColor})`
                        : `radial-gradient(circle, ${frameEl.backgroundGradient.startColor}, ${frameEl.backgroundGradient.endColor})`,
                  }
                : {}),
            }}
            className="relative shadow-xs cursor-move select-none group"
          >
            {/* Inner Content Sized to Virtual Dimensions */}
            <div
              style={{
                width: `${frameEl.contentWidth}px`,
                height: `${frameEl.contentHeight}px`,
                position: 'relative',
              }}
            >
              {(frameEl.children || []).map((child) => (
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
                    const assetMeta = document.assets?.[imgEl.assetId];
                    const isHydrated = media?.objectUrl || (assetMeta && assetMeta.status === 'ready' && mediaRegistry.hasAsset(imgEl.assetId));

                    if (!isHydrated) {
                      return (
                        <div className="w-full h-full bg-slate-100 rounded flex items-center justify-center border border-dashed border-slate-300">
                          <span className="text-[10px] text-slate-400">Loading...</span>
                        </div>
                      );
                    }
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
                </div>
              ))}
            </div>

            {/* Floating Quick Edit Pill in Authoring View */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-auto">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openFrameEditor(frameEl.id);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-md border border-emerald-500/50"
                title="Edit in Dedicated Frame Editor"
              >
                <span>Edit Frame</span>
                <span className="text-[10px] text-emerald-200 font-mono">↗</span>
              </button>
            </div>
          </div>
        );
      }

      case 'image': {
        const imgEl = element as ImageElement;
        const assetMeta = document.assets[imgEl.assetId];
        const assetUrl = assetMeta?.dataUrl || mediaRegistry.getAssetBlobUrl(imgEl.assetId);
        const isLoading = assetMeta?.status === 'loading' || !assetUrl;

        if (isLoading) {
          return (
            <div
              style={{ borderRadius: `${imgEl.borderRadius || 8}px` }}
              className="w-full h-full bg-slate-100 border border-slate-300 rounded-lg flex flex-col items-center justify-center p-3 select-none text-slate-400 animate-pulse"
            >
              <ImageIcon className="size-8 text-slate-400 mb-1" />
              <span className="text-[11px] font-mono text-slate-500 truncate max-w-full">
                {assetMeta?.originalName || 'Loading image...'}
              </span>
              <span className="text-[9px] text-slate-400 font-mono mt-0.5">Hydrating media entity...</span>
            </div>
          );
        }

        return (
          <img
            src={assetUrl}
            alt={assetMeta?.originalName || 'Slide Image'}
            style={{
              width: '100%',
              height: '100%',
              objectFit: imgEl.objectFit || 'contain',
              borderRadius: `${imgEl.borderRadius || 0}px`,
            }}
            className="select-none pointer-events-none"
            draggable={false}
          />
        );
      }

      case 'media': {
        const mediaEl = element as MediaElement;
        const assetMeta = document.assets[mediaEl.assetId];
        const assetUrl = assetMeta?.dataUrl || mediaRegistry.getAssetBlobUrl(mediaEl.assetId);
        const isLoading = assetMeta?.status === 'loading' || !assetUrl;

        if (isLoading) {
          return (
            <div className="w-full h-full bg-slate-100 border border-slate-300 rounded-xl flex flex-col items-center justify-center p-4 text-slate-500 animate-pulse select-none">
              {mediaEl.mediaType === 'video' ? (
                <Video className="size-8 text-slate-400 mb-1" />
              ) : (
                <Volume2 className="size-8 text-slate-400 mb-1" />
              )}
              <span className="text-xs font-mono font-medium truncate max-w-full">
                {assetMeta?.originalName || `Loading ${mediaEl.mediaType}...`}
              </span>
              <span className="text-[10px] text-slate-400 font-mono mt-1">
                {assetMeta?.sizeBytes ? `${Math.round(assetMeta.sizeBytes / 1024)} KB` : 'Streaming bytes...'}
              </span>
            </div>
          );
        }

        if (mediaEl.mediaType === 'video') {
          return (
            <video
              id={`media-element-${mediaEl.id}`}
              src={assetUrl}
              controls={mediaEl.showControls ?? true}
              autoPlay={mediaEl.autoPlay}
              loop={mediaEl.loop}
              className="w-full h-full rounded-xl object-contain bg-black"
            />
          );
        }

        return (
          <div className="w-full h-full bg-slate-900 text-white rounded-2xl p-4 flex flex-col justify-between shadow-md border border-slate-700">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                <Volume2 className="size-5" />
              </div>
              <div className="overflow-hidden">
                <h4 className="text-xs font-bold truncate text-slate-100">{assetMeta?.originalName || 'Audio Track'}</h4>
                <span className="text-[10px] font-mono text-emerald-400">
                  {assetMeta?.sizeBytes ? `${Math.round(assetMeta.sizeBytes / 1024)} KB` : 'Audio Player'}
                </span>
              </div>
            </div>
            <audio
              id={`media-element-${mediaEl.id}`}
              src={assetUrl}
              controls
              autoPlay={mediaEl.autoPlay}
              loop={mediaEl.loop}
              className="w-full h-8 mt-2"
            />
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <main
      ref={scrollContainerRef}
      onMouseDown={handleMainMouseDown}
      onClick={handleCanvasBackgroundClick}
      onContextMenu={handleCanvasContextMenu}
      className={cn(
        'flex-1 bg-slate-200 canvas-checkerboard relative overflow-auto select-none',
        getContainerCursorClass()
      )}
    >
      {/* 
        Staging Desk Canvas:
        - min-w-full and min-h-full ensure centering when zoomed out (< 100%).
        - w-max and h-max allow the container to expand as large as the scaled slide + desk padding.
        - p-28 to p-36 (112px to 144px) guarantees ample margin around ALL 4 edges of the slide so that
          scrollbars always scale past the edges, making corners, rotation knobs, and snapping guides 100% visible.
      */}
      <div
        id="canvas-staging-area"
        className="min-w-full min-h-full w-max h-max flex items-center justify-center p-32 md:p-36"
      >
        {/* 16:9 Scaled Slide Viewport with Physical Paper Drop Shadow */}
        <div
          ref={viewportRef}
          id="slide-viewport"
          style={{
            width: `${canvasWidth * zoomLevel}px`,
            height: `${canvasHeight * zoomLevel}px`,
            background: activeSlide.backgroundGradient
              ? activeSlide.backgroundGradient.type === 'radial'
                ? `radial-gradient(circle, ${activeSlide.backgroundGradient.startColor}, ${activeSlide.backgroundGradient.endColor})`
                : `linear-gradient(${activeSlide.backgroundGradient.angle ?? 135}deg, ${activeSlide.backgroundGradient.startColor}, ${activeSlide.backgroundGradient.endColor})`
              : (activeSlide.backgroundColor || '#ffffff'),
          }}
          className="m-auto relative shadow-canvas-slide rounded-sm overflow-visible shrink-0 border border-slate-300 transition-none bg-white"
        >
          {/* Slide Scale Transform Container */}
          <div
            style={{
              width: `${canvasWidth}px`,
              height: `${canvasHeight}px`,
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'top left',
            }}
            className="absolute top-0 left-0"
          >
            {/* Magnetic Snap Guide Lines */}
            {snapGuides.x !== null && (
              <div
                style={{ left: `${snapGuides.x}px` }}
                className="absolute top-0 bottom-0 w-0.5 bg-cyan-500 z-50 pointer-events-none shadow-sm"
              >
                <div className="absolute top-2 -translate-x-1/2 bg-cyan-600 text-white text-[9px] font-mono px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                  {snapGuides.x === 0
                    ? 'Left Edge'
                    : snapGuides.x === canvasWidth
                    ? 'Right Edge'
                    : 'Slide Center'}
                </div>
              </div>
            )}
            {snapGuides.y !== null && (
              <div
                style={{ top: `${snapGuides.y}px` }}
                className="absolute left-0 right-0 h-0.5 bg-cyan-500 z-50 pointer-events-none shadow-sm"
              >
                <div className="absolute left-2 -translate-y-1/2 bg-cyan-600 text-white text-[9px] font-mono px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                  {snapGuides.y === 0
                    ? 'Top Edge'
                    : snapGuides.y === canvasHeight
                    ? 'Bottom Edge'
                    : 'Slide Middle'}
                </div>
              </div>
            )}

            {/* Elements Layer */}
            {activeSlide.elements.map((element) => {
              const isSelected = selectedElementIds.includes(element.id);
              const isEditingText = editingTextId === element.id;

              // Element cursor behavior
              const getElementCursor = () => {
                if (isSpacePressed) return 'cursor-grab';
                if (element.isLocked) return 'cursor-not-allowed';
                if (isEditingText) return 'cursor-text';
                if (activeTransform?.elementId === element.id && activeTransform.type === 'drag') {
                  return 'cursor-grabbing';
                }
                if (isSelected) return 'cursor-grab';
                return 'cursor-pointer';
              };

              return (
                <div
                  key={element.id}
                  id={`canvas-element-${element.id}`}
                  data-element-id={element.id}
                  onMouseDown={(e) => handleElementMouseDown(e, element)}
                  onContextMenu={(e) => handleElementContextMenu(e, element)}
                  style={{
                    position: 'absolute',
                    left: `${element.x}px`,
                    top: `${element.y}px`,
                    width: `${element.width}px`,
                    height: `${element.height}px`,
                    transform: `rotate(${element.rotation}deg)`,
                    opacity: element.isHidden ? 0.35 : (element.opacity ?? 1),
                    mixBlendMode: element.blendMode || 'normal',
                    zIndex: element.zIndex,
                  }}
                  className={cn(
                    'group transition-shadow',
                    getElementCursor(),
                    isSelected
                      ? 'selected-element-box ring-2 ring-emerald-700'
                      : 'hover:outline hover:outline-1 hover:outline-emerald-600/40',
                    element.isHidden && 'border border-dashed border-rose-400'
                  )}
                >
                  {/* Element Render Body */}
                  {renderElementContent(element)}

                  {/* Transform Handles & Selection Badge (Shown only when selected and not editing text) */}
                  {isSelected && !isEditingText && (
                    <>
                      {/* Floating Selection Name & Dimensions Badge */}
                      <div className="absolute -top-7 left-0 flex items-center gap-1.5 bg-slate-900/90 text-white text-[10px] font-medium px-2 py-0.5 rounded shadow-md pointer-events-none whitespace-nowrap z-30 backdrop-blur-xs select-none">
                        {element.interactiveHooks && element.interactiveHooks.length > 0 && (
                          <span className="text-amber-400 font-bold" title="Has interactive trigger hooks">⚡</span>
                        )}
                        <span className="font-semibold tracking-tight">{element.name}</span>
                        <span className="text-slate-400 font-mono text-[9px]">
                          ({Math.round(element.width)}×{Math.round(element.height)})
                        </span>
                        {element.isHidden && (
                          <span className="bg-rose-500/30 text-rose-300 border border-rose-500/50 text-[9px] font-mono px-1 py-0.2 rounded ml-0.5">
                            Hidden
                          </span>
                        )}
                      </div>

                      {/* Rotation Handle & Stem */}
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-auto">
                        <div
                          onMouseDown={(e) => handleRotateMouseDown(e, element)}
                          className="size-5 rounded-full bg-white border-2 border-emerald-700 shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing hover:bg-emerald-50 hover:scale-110 transition"
                          title="Rotate element (Hold Shift to snap to 15°)"
                        >
                          <RotateCw className="size-2.5 text-emerald-800" />
                        </div>
                        <div className="w-0.5 h-2 bg-emerald-700" />
                      </div>

                      {/* 4 Corner Resize Handles */}
                      <div
                        onMouseDown={(e) => handleResizeMouseDown(e, element, 'nw')}
                        className="absolute -top-2 -left-2 size-3 bg-white border-2 border-emerald-700 rounded-xs cursor-nwse-resize shadow-xs hover:bg-emerald-50 hover:scale-125 transition"
                        title="Resize North-West"
                      />
                      <div
                        onMouseDown={(e) => handleResizeMouseDown(e, element, 'ne')}
                        className="absolute -top-2 -right-2 size-3 bg-white border-2 border-emerald-700 rounded-xs cursor-nesw-resize shadow-xs hover:bg-emerald-50 hover:scale-125 transition"
                        title="Resize North-East"
                      />
                      <div
                        onMouseDown={(e) => handleResizeMouseDown(e, element, 'sw')}
                        className="absolute -bottom-2 -left-2 size-3 bg-white border-2 border-emerald-700 rounded-xs cursor-nesw-resize shadow-xs hover:bg-emerald-50 hover:scale-125 transition"
                        title="Resize South-West"
                      />
                      <div
                        onMouseDown={(e) => handleResizeMouseDown(e, element, 'se')}
                        className="absolute -bottom-2 -right-2 size-3 bg-white border-2 border-emerald-700 rounded-xs cursor-nwse-resize shadow-xs hover:bg-emerald-50 hover:scale-125 transition"
                        title="Resize South-East"
                      />

                      {/* 4 Edge Resize Handles */}
                      <div
                        onMouseDown={(e) => handleResizeMouseDown(e, element, 'n')}
                        className="absolute -top-2 left-1/2 -translate-x-1/2 size-3 bg-white border-2 border-emerald-700 rounded-xs cursor-ns-resize shadow-xs hover:bg-emerald-50 hover:scale-125 transition"
                        title="Resize Top"
                      />
                      <div
                        onMouseDown={(e) => handleResizeMouseDown(e, element, 's')}
                        className="absolute -bottom-2 left-1/2 -translate-x-1/2 size-3 bg-white border-2 border-emerald-700 rounded-xs cursor-ns-resize shadow-xs hover:bg-emerald-50 hover:scale-125 transition"
                        title="Resize Bottom"
                      />
                      <div
                        onMouseDown={(e) => handleResizeMouseDown(e, element, 'w')}
                        className="absolute top-1/2 -left-2 -translate-y-1/2 size-3 bg-white border-2 border-emerald-700 rounded-xs cursor-ew-resize shadow-xs hover:bg-emerald-50 hover:scale-125 transition"
                        title="Resize Left"
                      />
                      <div
                        onMouseDown={(e) => handleResizeMouseDown(e, element, 'e')}
                        className="absolute top-1/2 -right-2 -translate-y-1/2 size-3 bg-white border-2 border-emerald-700 rounded-xs cursor-ew-resize shadow-xs hover:bg-emerald-50 hover:scale-125 transition"
                        title="Resize Right"
                      />
                      <div
                        onMouseDown={(e) => handleResizeMouseDown(e, element, 'e')}
                        className="absolute top-1/2 -right-2 -translate-y-1/2 size-3 bg-white border-2 border-cyan-600 rounded-xs cursor-ew-resize shadow-xs hover:bg-cyan-50 hover:scale-125 transition"
                        title="Resize Right"
                      />

                      {/* Angle / Dimension Badge while transforming */}
                      {activeTransform?.elementId === element.id && (
                        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[11px] font-mono px-2 py-0.5 rounded-md shadow-md whitespace-nowrap">
                          {activeTransform.type === 'rotate' && `Angle: ${element.rotation}°`}
                          {activeTransform.type === 'resize' && `${element.width} × ${element.height} px`}
                          {activeTransform.type === 'drag' && `X: ${element.x}, Y: ${element.y}`}
                        </div>
                      )}
                    </>
                  )}

                  {/* Interactive Trigger Indicator Badge (Shows on canvas when triggers are attached) */}
                  {element.interactiveHooks?.length > 0 && (
                    <div
                      className="absolute -top-2 -right-2 z-20 size-4.5 rounded-full bg-cyan-600 text-white flex items-center justify-center text-[9px] font-bold shadow-md ring-1 ring-white pointer-events-none"
                      title={`${element.interactiveHooks.length} interactive trigger(s) configured`}
                    >
                      ⚡
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right-Click Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-beautiful-lg rounded-xl py-1.5 min-w-[210px] text-xs text-slate-700 select-none animate-in fade-in zoom-in-95 duration-100"
          style={{
            left: `${Math.min(contextMenu.x, window.innerWidth - 220)}px`,
            top: `${Math.min(contextMenu.y, window.innerHeight - 320)}px`,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.targetType === 'element' ? (
            <>
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1 flex items-center justify-between">
                <span>Element</span>
                <span className="font-mono text-emerald-700 text-[10px]">
                  #{contextMenu.elementId ? contextMenu.elementId.substring(0, 8) : ''}
                </span>
              </div>

              {contextMenu.elementId && (() => {
                const targetEl = activeSlide.elements.find((el) => el.id === contextMenu.elementId);
                if (targetEl?.type === 'frame') {
                  return (
                    <button
                      onClick={() => {
                        openFrameEditor(contextMenu.elementId!);
                        setContextMenu(null);
                      }}
                      className="w-full px-3 py-1.5 flex items-center justify-between bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-semibold transition text-left cursor-pointer mb-1 rounded"
                    >
                      <span className="flex items-center gap-2">
                        <Sparkles className="size-3.5 text-emerald-600" />
                        <span>Edit in Frame Editor</span>
                      </span>
                      <span className="text-[10px] font-mono">↗</span>
                    </button>
                  );
                }
                return null;
              })()}

              <button
                onClick={() => {
                  copySelectedElements();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Copy className="size-3.5 text-slate-500" />
                  <span>Copy</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Ctrl+C</span>
              </button>

              <button
                onClick={() => {
                  cutSelectedElements();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Scissors className="size-3.5 text-slate-500" />
                  <span>Cut</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Ctrl+X</span>
              </button>

              <button
                onClick={() => {
                  duplicateSelectedElements();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Plus className="size-3.5 text-slate-500" />
                  <span>Duplicate</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Ctrl+D</span>
              </button>

              <div className="h-px bg-slate-100 my-1" />

              {/* Layer Ordering */}
              <button
                onClick={() => {
                  if (contextMenu.elementId) bringElementToFront(contextMenu.elementId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <ArrowUpToLine className="size-3.5 text-slate-500" />
                <span>Bring to Front</span>
              </button>
              <button
                onClick={() => {
                  if (contextMenu.elementId) bringElementForward(contextMenu.elementId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <MoveUp className="size-3.5 text-slate-500" />
                <span>Bring Forward</span>
              </button>
              <button
                onClick={() => {
                  if (contextMenu.elementId) sendElementBackward(contextMenu.elementId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <MoveDown className="size-3.5 text-slate-500" />
                <span>Send Backward</span>
              </button>
              <button
                onClick={() => {
                  if (contextMenu.elementId) sendElementToBack(contextMenu.elementId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <ArrowDownToLine className="size-3.5 text-slate-500" />
                <span>Send to Back</span>
              </button>

              <div className="h-px bg-slate-100 my-1" />

              {/* Center Alignment */}
              <button
                onClick={() => {
                  if (contextMenu.elementId) centerHorizontally(contextMenu.elementId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <AlignCenter className="size-3.5 text-slate-500" />
                <span>Center Horizontally</span>
              </button>

              <button
                onClick={() => {
                  if (contextMenu.elementId) centerVertically(contextMenu.elementId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <AlignVerticalSpaceAround className="size-3.5 text-slate-500" />
                <span>Center Vertically</span>
              </button>

              <div className="h-px bg-slate-100 my-1" />

              <button
                onClick={() => {
                  deleteSelectedElements();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-rose-50 text-rose-600 transition text-left cursor-pointer"
              >
                <span className="flex items-center gap-2 font-medium">
                  <Trash2 className="size-3.5 text-rose-500" />
                  <span>Delete</span>
                </span>
                <span className="text-[10px] text-rose-400 font-mono">Del / ⌫</span>
              </button>
            </>
          ) : (
            <>
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1">
                Slide Canvas
              </div>

              {clipboard.length > 0 && (
                <button
                  onClick={() => {
                    pasteElements();
                    setContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Clipboard className="size-3.5 text-slate-500" />
                    <span>Paste ({clipboard.length})</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Ctrl+V</span>
                </button>
              )}

              <button
                onClick={() => {
                  selectAllElements();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="size-3.5 text-slate-500" />
                  <span>Select All</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Ctrl+A</span>
              </button>

              <div className="h-px bg-slate-100 my-1" />

              <button
                onClick={() => {
                  addSlide();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <Plus className="size-3.5 text-slate-500" />
                <span>New Blank Slide</span>
              </button>

              <button
                onClick={() => {
                  if (activeSlideId) duplicateSlide(activeSlideId);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <Copy className="size-3.5 text-slate-500" />
                <span>Duplicate Slide</span>
              </button>

              <div className="h-px bg-slate-100 my-1" />

              <button
                onClick={() => {
                  setZoomLevel(0.40);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-slate-100 hover:text-slate-900 transition text-left cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Maximize className="size-3.5 text-slate-500" />
                  <span>Reset Zoom (40%)</span>
                </span>
              </button>
            </>
          )}
        </div>
      )}
    </main>
  );
};
