import React, { useState, useRef, useEffect } from 'react';
import { ShapeType } from '../../types/schema';
import { Shapes, ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ShapeItem {
  type: ShapeType;
  label: string;
  iconSvg: React.ReactNode;
}

interface ShapeCategory {
  title: string;
  shapes: ShapeItem[];
}

const SHAPE_CATEGORIES: ShapeCategory[] = [
  {
    title: 'Basic Shapes',
    shapes: [
      {
        type: 'rectangle',
        label: 'Rectangle',
        iconSvg: <rect x="3" y="3" width="18" height="18" rx="0" fill="none" stroke="currentColor" strokeWidth="2" />,
      },
      {
        type: 'rounded_rectangle',
        label: 'Rounded Rectangle',
        iconSvg: <rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />,
      },
      {
        type: 'circle',
        label: 'Circle / Oval',
        iconSvg: <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />,
      },
      {
        type: 'triangle',
        label: 'Triangle',
        iconSvg: <polygon points="12,3 21,21 3,21" fill="none" stroke="currentColor" strokeWidth="2" />,
      },
      {
        type: 'right_triangle',
        label: 'Right Triangle',
        iconSvg: <polygon points="4,4 20,20 4,20" fill="none" stroke="currentColor" strokeWidth="2" />,
      },
      {
        type: 'diamond',
        label: 'Diamond',
        iconSvg: <polygon points="12,3 21,12 12,21 3,12" fill="none" stroke="currentColor" strokeWidth="2" />,
      },
      {
        type: 'parallelogram',
        label: 'Parallelogram',
        iconSvg: <polygon points="7,4 21,4 17,20 3,20" fill="none" stroke="currentColor" strokeWidth="2" />,
      },
      {
        type: 'trapezoid',
        label: 'Trapezoid',
        iconSvg: <polygon points="6,4 18,4 21,20 3,20" fill="none" stroke="currentColor" strokeWidth="2" />,
      },
      {
        type: 'pentagon',
        label: 'Pentagon',
        iconSvg: <polygon points="12,3 21,9 18,21 6,21 3,9" fill="none" stroke="currentColor" strokeWidth="1.8" />,
      },
      {
        type: 'hexagon',
        label: 'Hexagon',
        iconSvg: <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" fill="none" stroke="currentColor" strokeWidth="1.8" />,
      },
      {
        type: 'octagon',
        label: 'Octagon',
        iconSvg: <polygon points="8,3 16,3 21,8 21,16 16,21 8,21 3,16 3,8" fill="none" stroke="currentColor" strokeWidth="1.8" />,
      },
      {
        type: 'cross',
        label: 'Cross',
        iconSvg: <polygon points="9,3 15,3 15,9 21,9 21,15 15,15 15,21 9,21 9,15 3,15 3,9 9,9" fill="none" stroke="currentColor" strokeWidth="1.5" />,
      },
      {
        type: 'cylinder',
        label: 'Cylinder / Can',
        iconSvg: (
          <g fill="none" stroke="currentColor" strokeWidth="1.5">
            <ellipse cx="12" cy="6" rx="8" ry="3" />
            <path d="M 4 6 V 18 A 8 3 0 0 0 20 18 V 6" />
          </g>
        ),
      },
      {
        type: 'cube',
        label: 'Cube / 3D Box',
        iconSvg: (
          <g fill="none" stroke="currentColor" strokeWidth="1.4">
            <polygon points="12,3 21,8 12,13 3,8" />
            <polygon points="3,8 12,13 12,22 3,17" />
            <polygon points="21,8 12,13 12,22 21,17" />
          </g>
        ),
      },
      {
        type: 'heart',
        label: 'Heart',
        iconSvg: <path d="M 12 21 C 4 15 2 11 2 7 A 5 5 0 0 1 12 5 A 5 5 0 0 1 22 7 C 22 11 20 15 12 21 Z" fill="none" stroke="currentColor" strokeWidth="1.8" />,
      },
      {
        type: 'cloud',
        label: 'Cloud',
        iconSvg: <path d="M 6 18 A 4 4 0 0 1 5 11 A 6 6 0 0 1 14 7 A 6 6 0 0 1 21 12 A 4 4 0 0 1 19 18 Z" fill="none" stroke="currentColor" strokeWidth="1.6" />,
      },
    ],
  },
  {
    title: 'Block Arrows',
    shapes: [
      {
        type: 'arrow_right',
        label: 'Right Arrow',
        iconSvg: <polygon points="3,9 14,9 14,4 21,12 14,20 14,15 3,15" fill="none" stroke="currentColor" strokeWidth="1.8" />,
      },
      {
        type: 'arrow_left',
        label: 'Left Arrow',
        iconSvg: <polygon points="21,9 10,9 10,4 3,12 10,20 10,15 21,15" fill="none" stroke="currentColor" strokeWidth="1.8" />,
      },
      {
        type: 'arrow_up',
        label: 'Up Arrow',
        iconSvg: <polygon points="9,21 9,10 4,10 12,3 20,10 15,10 15,21" fill="none" stroke="currentColor" strokeWidth="1.8" />,
      },
      {
        type: 'arrow_down',
        label: 'Down Arrow',
        iconSvg: <polygon points="9,3 9,14 4,14 12,21 20,14 15,14 15,3" fill="none" stroke="currentColor" strokeWidth="1.8" />,
      },
      {
        type: 'arrow_left_right',
        label: 'Left-Right Arrow',
        iconSvg: <polygon points="3,12 7,7 7,10 17,10 17,7 21,12 17,17 17,14 7,14 7,17" fill="none" stroke="currentColor" strokeWidth="1.5" />,
      },
      {
        type: 'arrow_up_down',
        label: 'Up-Down Arrow',
        iconSvg: <polygon points="12,3 7,7 10,7 10,17 7,17 12,21 17,17 14,17 14,7 17,7" fill="none" stroke="currentColor" strokeWidth="1.5" />,
      },
      {
        type: 'chevron_arrow',
        label: 'Chevron Arrow',
        iconSvg: <polygon points="3,4 16,4 22,12 16,20 3,20 9,12" fill="none" stroke="currentColor" strokeWidth="1.6" />,
      },
      {
        type: 'arrow_corner',
        label: 'Corner / Bent Arrow',
        iconSvg: <polygon points="4,4 14,4 14,10 19,10 12,19 5,10 10,10 10,8 4,8" fill="none" stroke="currentColor" strokeWidth="1.5" />,
      },
    ],
  },
  {
    title: 'Callouts & Stars',
    shapes: [
      {
        type: 'star_4',
        label: '4-Point Star',
        iconSvg: <polygon points="12,2 14,9 22,12 14,15 12,22 10,15 2,12 10,9" fill="none" stroke="currentColor" strokeWidth="1.6" />,
      },
      {
        type: 'star_5',
        label: '5-Point Star',
        iconSvg: <polygon points="12,2 15,9 22,9 16,14 18,21 12,17 6,21 8,14 2,9 9,9" fill="none" stroke="currentColor" strokeWidth="1.8" />,
      },
      {
        type: 'star_6',
        label: '6-Point Star',
        iconSvg: <polygon points="12,2 15,7 21,6 18,12 21,18 15,17 12,22 9,17 3,18 6,12 3,6 9,7" fill="none" stroke="currentColor" strokeWidth="1.6" />,
      },
      {
        type: 'star_8',
        label: '8-Point Star',
        iconSvg: <polygon points="12,2 14,7 19,5 17,10 22,12 17,14 19,19 14,17 12,22 10,17 5,19 7,14 2,12 7,10 5,5 10,7" fill="none" stroke="currentColor" strokeWidth="1.4" />,
      },
      {
        type: 'speech_bubble',
        label: 'Speech Bubble',
        iconSvg: <path d="M 3 4 H 21 V 16 H 12 L 6 20 L 7 16 H 3 Z" fill="none" stroke="currentColor" strokeWidth="1.8" />,
      },
      {
        type: 'oval_callout',
        label: 'Oval Callout',
        iconSvg: <path d="M 3 10 A 9 7 0 0 1 21 10 A 9 7 0 0 1 12 17 L 6 21 L 8 16 A 9 7 0 0 1 3 10 Z" fill="none" stroke="currentColor" strokeWidth="1.6" />,
      },
      {
        type: 'thought_bubble',
        label: 'Thought Bubble',
        iconSvg: (
          <g fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M 6 13 A 3 3 0 0 1 5 8 A 5 5 0 0 1 13 4 A 5 5 0 0 1 20 8 A 4 4 0 0 1 18 14 A 4 4 0 0 1 12 15 A 4 4 0 0 1 6 13 Z" />
            <circle cx="7" cy="18" r="1.2" fill="currentColor" />
            <circle cx="4" cy="21" r="0.8" fill="currentColor" />
          </g>
        ),
      },
    ],
  },
  {
    title: 'Equation Shapes',
    shapes: [
      {
        type: 'plus',
        label: 'Plus (+)',
        iconSvg: <polygon points="9,3 15,3 15,9 21,9 21,15 15,15 15,21 9,21 9,15 3,15 3,9 9,9" fill="none" stroke="currentColor" strokeWidth="1.6" />,
      },
      {
        type: 'minus',
        label: 'Minus (−)',
        iconSvg: <rect x="3" y="10" width="18" height="4" rx="1" fill="none" stroke="currentColor" strokeWidth="1.8" />,
      },
      {
        type: 'multiply',
        label: 'Multiply (×)',
        iconSvg: <g transform="rotate(45 12 12)"><rect x="10" y="3" width="4" height="18" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" /><rect x="3" y="10" width="18" height="4" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" /></g>,
      },
      {
        type: 'divide',
        label: 'Divide (÷)',
        iconSvg: <g fill="currentColor"><circle cx="12" cy="6" r="2" /><rect x="3" y="11" width="18" height="2" /><circle cx="12" cy="18" r="2" /></g>,
      },
      {
        type: 'equal',
        label: 'Equal (=)',
        iconSvg: <g fill="currentColor"><rect x="3" y="7" width="18" height="3" rx="1" /><rect x="3" y="14" width="18" height="3" rx="1" /></g>,
      },
      {
        type: 'not_equal',
        label: 'Not Equal (≠)',
        iconSvg: (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="4" y1="8" x2="20" y2="8" />
            <line x1="4" y1="16" x2="20" y2="16" />
            <line x1="18" y1="4" x2="6" y2="20" />
          </g>
        ),
      },
      {
        type: 'greater_equal',
        label: 'Greater/Equal (≥)',
        iconSvg: (
          <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="5,4 19,10 5,16" />
            <line x1="5" y1="20" x2="19" y2="20" />
          </g>
        ),
      },
      {
        type: 'less_equal',
        label: 'Less/Equal (≤)',
        iconSvg: (
          <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="19,4 5,10 19,16" />
            <line x1="5" y1="20" x2="19" y2="20" />
          </g>
        ),
      },
    ],
  },
];

interface ShapesDropdownMenuProps {
  onSelectShape: (shapeType: ShapeType) => void;
}

export const ShapesDropdownMenu: React.FC<ShapesDropdownMenuProps> = ({ onSelectShape }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative inline-block">
      {/* Desktop Ribbon Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex flex-col items-center justify-center p-2 rounded-xl hover:bg-slate-100 text-slate-800 hover:text-cyan-700 transition cursor-pointer min-w-16 h-18',
          isOpen
            ? 'bg-cyan-100 border-cyan-400 text-cyan-900 shadow-inner'
            : 'hover:bg-slate-100/90 hover:border-slate-300 text-slate-700 border-transparent'
        )}
        title="Insert Shapes (Geometric Vectors, Arrows, Equation Signs)"
      >
        <div className="relative mt-1 flex items-center justify-center">
          <Shapes className="size-6 text-cyan-600 group-hover:scale-110 transition-transform duration-100" />
        </div>
        <div className="flex items-center gap-0.5 mt-auto pb-0.5">
          <span className="text-[11px] font-medium leading-none tracking-tight">Shapes</span>
          <ChevronDown className={cn('size-3 text-slate-400 transition-transform duration-150', isOpen && 'rotate-180')} />
        </div>
      </button>

      {/* Shapes Dropdown Matrix Dialog */}
      {isOpen && (
        <div className="absolute left-0 top-full mt-1.5 z-50 w-76 bg-white rounded-2xl border border-slate-300 shadow-2xl p-3 flex flex-col gap-3 select-none animate-in fade-in zoom-in-95 duration-100 max-h-[460px] overflow-y-auto">
          {SHAPE_CATEGORIES.map((category) => (
            <div key={category.title} className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider px-1">
                {category.title}
              </span>
              <div className="grid grid-cols-5 gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200">
                {category.shapes.map((shape) => (
                  <button
                    key={shape.type}
                    onClick={() => {
                      onSelectShape(shape.type);
                      setIsOpen(false);
                    }}
                    className="size-11 flex items-center justify-center rounded-lg bg-white border border-slate-200 hover:border-cyan-500 hover:bg-cyan-50 text-slate-700 hover:text-cyan-700 transition cursor-pointer shadow-2xs hover:scale-110 active:scale-95"
                    title={shape.label}
                  >
                    <svg viewBox="0 0 24 24" className="size-6">
                      {shape.iconSvg}
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
