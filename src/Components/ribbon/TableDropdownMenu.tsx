import React, { useState, useRef, useEffect } from 'react';
import { Table as TableIcon, ChevronDown, Upload, Sparkles, FileSpreadsheet } from 'lucide-react';
import { cn } from '../../utils/cn';
import { parseCsv } from '../../utils/tableFormulaEvaluator';
import { TableThemeType } from '../../types/schema';

interface TableInsertOptions {
  rows: number;
  cols: number;
  headers?: string[];
  data?: string[][];
  theme?: TableThemeType;
}

interface TableDropdownMenuProps {
  onInsertTable: (options: TableInsertOptions) => void;
}

const MAX_GRID_ROWS = 6;
const MAX_GRID_COLS = 8;

export const TableDropdownMenu: React.FC<TableDropdownMenuProps> = ({ onInsertTable }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredGrid, setHoveredGrid] = useState<{ rows: number; cols: number } | null>(null);

  // Custom size modal inputs
  const [customRows, setCustomRows] = useState(4);
  const [customCols, setCustomCols] = useState(3);

  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGridClick = (rows: number, cols: number) => {
    const headers = Array.from({ length: cols }, (_, i) => `Col ${i + 1}`);
    const data = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''));
    onInsertTable({ rows, cols, headers, data, theme: 'cvsu_emerald' });
    setIsOpen(false);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rows = Math.min(Math.max(1, customRows), 30);
    const cols = Math.min(Math.max(1, customCols), 12);
    const headers = Array.from({ length: cols }, (_, i) => `Col ${i + 1}`);
    const data = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''));
    onInsertTable({ rows, cols, headers, data, theme: 'cvsu_emerald' });
    setIsOpen(false);
  };

  const handleSciencePreset = () => {
    onInsertTable({
      rows: 4,
      cols: 4,
      headers: ['Sample / Trial', 'Mass (g)', 'Volume (mL)', 'Density (g/mL)'],
      data: [
        ['Trial 1', '24.5', '10.0', '=B1/C1'],
        ['Trial 2', '25.1', '10.2', '=B2/C2'],
        ['Trial 3', '24.8', '10.1', '=B3/C3'],
        ['Trial 4', '25.0', '10.1', '=B4/C4'],
      ],
      theme: 'cvsu_emerald',
    });
    setIsOpen(false);
  };

  const handleConceptPreset = () => {
    onInsertTable({
      rows: 3,
      cols: 3,
      headers: ['Biological Concept', 'Cellular Mechanism', 'Primary Significance'],
      data: [
        ['Photosynthesis', 'Light-dependent & Calvin Cycle', 'Produces glucose & oxygen'],
        ['Cellular Respiration', 'Glycolysis & Krebs Cycle', 'Generates ATP energy units'],
        ['Protein Synthesis', 'Transcription & Translation', 'Assembles vital polypeptide chains'],
      ],
      theme: 'clean_indigo',
    });
    setIsOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        const { headers, data } = parseCsv(text);
        onInsertTable({
          rows: data.length,
          cols: headers.length,
          headers,
          data,
          theme: 'cvsu_emerald',
        });
        setIsOpen(false);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      {/* Hidden CSV file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv,text/plain"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Ribbon Bar Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex flex-col items-center justify-center p-2 rounded-xl text-slate-800 transition cursor-pointer min-w-16 h-18 border',
          isOpen
            ? 'bg-emerald-100/80 border-emerald-400 text-emerald-950 shadow-inner'
            : 'hover:bg-slate-100 hover:border-slate-300 border-transparent hover:text-emerald-800'
        )}
        title="Insert Structured Data Table & STEM Calculation Matrix"
      >
        <div className="relative mt-1 flex items-center justify-center">
          <TableIcon className="size-6 text-emerald-700" />
        </div>
        <div className="flex items-center gap-0.5 mt-auto pb-0.5">
          <span className="text-[11px] font-semibold leading-none tracking-tight">Table</span>
          <ChevronDown
            className={cn(
              'size-3 text-slate-400 transition-transform duration-150',
              isOpen && 'rotate-180'
            )}
          />
        </div>
      </button>

      {/* Table Dropdown Popover */}
      {isOpen && (
        <div className="absolute left-0 top-full mt-1.5 z-50 w-78 bg-white rounded-2xl border border-slate-300 shadow-2xl p-3.5 flex flex-col gap-3 select-none animate-in fade-in zoom-in-95 duration-100">
          {/* Header & Size Indicator */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
              Insert Table
            </span>
            <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              {hoveredGrid ? `${hoveredGrid.cols} × ${hoveredGrid.rows} Table` : 'Hover to Pick'}
            </span>
          </div>

          {/* Interactive Matrix Grid (8 cols x 6 rows) */}
          <div
            className="p-2 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-1 items-center justify-center"
            onMouseLeave={() => setHoveredGrid(null)}
          >
            {Array.from({ length: MAX_GRID_ROWS }, (_, rIdx) => (
              <div key={rIdx} className="flex gap-1">
                {Array.from({ length: MAX_GRID_COLS }, (_, cIdx) => {
                  const rows = rIdx + 1;
                  const cols = cIdx + 1;
                  const isHighlighted =
                    hoveredGrid !== null &&
                    rows <= hoveredGrid.rows &&
                    cols <= hoveredGrid.cols;

                  return (
                    <button
                      key={cIdx}
                      type="button"
                      onMouseEnter={() => setHoveredGrid({ rows, cols })}
                      onClick={() => handleGridClick(rows, cols)}
                      className={cn(
                        'size-5 rounded transition-colors cursor-pointer border',
                        isHighlighted
                          ? 'bg-emerald-600 border-emerald-700 shadow-2xs'
                          : 'bg-white border-slate-300 hover:border-emerald-400'
                      )}
                      title={`${cols} Columns × ${rows} Rows`}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Academic Preset Starters */}
          <div className="space-y-1.5 border-t border-slate-100 pt-2 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              CvSU Academic Templates
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleSciencePreset}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 text-left transition cursor-pointer flex flex-col gap-0.5"
              >
                <span className="font-bold text-[11px] text-emerald-950 flex items-center gap-1">
                  <Sparkles className="size-2.5 text-emerald-600" />
                  Science Lab Data
                </span>
                <span className="text-[9px] text-slate-500">4 Trials &bull; Auto-density</span>
              </button>

              <button
                type="button"
                onClick={handleConceptPreset}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 border border-slate-200 text-left transition cursor-pointer flex flex-col gap-0.5"
              >
                <span className="font-bold text-[11px] text-indigo-950 flex items-center gap-1">
                  <FileSpreadsheet className="size-2.5 text-indigo-600" />
                  Concept Matrix
                </span>
                <span className="text-[9px] text-slate-500">3 Concepts &bull; Compare</span>
              </button>
            </div>
          </div>

          {/* Custom Size Form */}
          <form
            onSubmit={handleCustomSubmit}
            className="border-t border-slate-100 pt-2 flex items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="1"
                max="30"
                value={customCols}
                onChange={(e) => setCustomCols(Number(e.target.value))}
                className="w-10 h-7 bg-slate-50 border border-slate-200 rounded text-center text-xs font-mono font-bold text-slate-800"
                title="Columns"
              />
              <span className="text-slate-400 font-bold">&times;</span>
              <input
                type="number"
                min="1"
                max="30"
                value={customRows}
                onChange={(e) => setCustomRows(Number(e.target.value))}
                className="w-10 h-7 bg-slate-50 border border-slate-200 rounded text-center text-xs font-mono font-bold text-slate-800"
                title="Rows"
              />
            </div>

            <button
              type="submit"
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg text-slate-800 text-[11px] font-bold transition cursor-pointer"
            >
              Custom
            </button>
          </form>

          {/* Import CSV Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-1.5 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-300 text-emerald-950 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            title="Import lab data or spreadsheets (.csv)"
          >
            <Upload className="size-3 text-emerald-700" />
            <span>Import from CSV / Spreadsheet</span>
          </button>
        </div>
      )}
    </div>
  );
};
