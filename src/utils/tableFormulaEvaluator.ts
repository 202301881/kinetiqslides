/**
 * KinetiQ Slides - Table Formula Evaluator & Tabular Data Utilities
 * Lightweight offline spreadsheet formula evaluator, CSV parser, and academic theme presets.
 */

import { TableSummaryOperation, TableThemeType } from '../types/schema';

/**
 * Converts a column index (0-based) to an alphabet letter (e.g. 0 -> A, 1 -> B, 25 -> Z).
 */
export function columnIndexToLetter(colIndex: number): string {
  let temp = colIndex;
  let letter = '';
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}

/**
 * Converts a column letter to a 0-based column index (e.g. "A" -> 0, "B" -> 1).
 */
export function columnLetterToIndex(letter: string): number {
  let index = 0;
  const upper = letter.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    index = index * 26 + (upper.charCodeAt(i) - 64);
  }
  return index - 1;
}

/**
 * Parses a cell coordinate like "A1", "B3" into { row, col } (0-based).
 */
export function parseCellCoordinate(coord: string): { row: number; col: number } | null {
  const match = coord.trim().match(/^([A-Za-z]+)(\d+)$/);
  if (!match) return null;
  const colLetter = match[1];
  const rowNum = parseInt(match[2], 10);
  if (isNaN(rowNum) || rowNum <= 0) return null;
  return {
    col: columnLetterToIndex(colLetter),
    row: rowNum - 1,
  };
}

/**
 * Parses a cell range like "A1:A3" or "A1:C2" into a list of cell coordinates.
 */
export function parseCellRange(rangeStr: string): { row: number; col: number }[] {
  const parts = rangeStr.split(':');
  if (parts.length === 1) {
    const single = parseCellCoordinate(parts[0]);
    return single ? [single] : [];
  }
  if (parts.length === 2) {
    const start = parseCellCoordinate(parts[0]);
    const end = parseCellCoordinate(parts[1]);
    if (!start || !end) return [];

    const minRow = Math.min(start.row, end.row);
    const maxRow = Math.max(start.row, end.row);
    const minCol = Math.min(start.col, end.col);
    const maxCol = Math.max(start.col, end.col);

    const cells: { row: number; col: number }[] = [];
    for (let r = minRow; r <= maxRow; r++) {
      for (let c = minCol; c <= maxCol; c++) {
        cells.push({ row: r, col: c });
      }
    }
    return cells;
  }
  return [];
}

/**
 * Evaluates an in-cell formula string (e.g. "=SUM(A1:A3)", "=AVG(B1:B5)", "=A1+B1").
 * Recursively resolves cell references with loop protection.
 */
export function evaluateTableCell(
  rawValue: string,
  tableData: string[][],
  visitedCells = new Set<string>()
): string {
  if (!rawValue || typeof rawValue !== 'string') return '';
  const trimmed = rawValue.trim();
  if (!trimmed.startsWith('=')) {
    return trimmed;
  }

  const expr = trimmed.substring(1).trim();

  // Helper to extract numbers from range
  const getNumbersFromRange = (rangeArg: string): number[] => {
    const coords = parseCellRange(rangeArg);
    const nums: number[] = [];
    coords.forEach(({ row, col }) => {
      if (row >= 0 && row < tableData.length && col >= 0 && col < (tableData[row]?.length || 0)) {
        const cellVal = tableData[row][col];
        const cellKey = `${row},${col}`;
        if (!visitedCells.has(cellKey)) {
          visitedCells.add(cellKey);
          const evaluated = evaluateTableCell(cellVal, tableData, visitedCells);
          visitedCells.delete(cellKey);
          const num = parseFloat(evaluated);
          if (!isNaN(num)) nums.push(num);
        }
      }
    });
    return nums;
  };

  // 1. Check Function calls: SUM, AVG / AVERAGE, COUNT, MIN, MAX
  const funcMatch = expr.match(/^(SUM|AVG|AVERAGE|COUNT|MIN|MAX)\(([^)]+)\)$/i);
  if (funcMatch) {
    const funcName = funcMatch[1].toUpperCase();
    const arg = funcMatch[2].trim();
    const numbers = getNumbersFromRange(arg);

    switch (funcName) {
      case 'SUM': {
        const sum = numbers.reduce((acc, n) => acc + n, 0);
        return formatCalculatedNumber(sum);
      }
      case 'AVG':
      case 'AVERAGE': {
        if (numbers.length === 0) return '0';
        const sum = numbers.reduce((acc, n) => acc + n, 0);
        return formatCalculatedNumber(sum / numbers.length);
      }
      case 'COUNT': {
        const coords = parseCellRange(arg);
        let count = 0;
        coords.forEach(({ row, col }) => {
          if (row >= 0 && row < tableData.length && col >= 0 && col < (tableData[row]?.length || 0)) {
            const val = tableData[row][col];
            if (val && val.trim() !== '') count++;
          }
        });
        return String(count);
      }
      case 'MIN': {
        if (numbers.length === 0) return '0';
        return formatCalculatedNumber(Math.min(...numbers));
      }
      case 'MAX': {
        if (numbers.length === 0) return '0';
        return formatCalculatedNumber(Math.max(...numbers));
      }
    }
  }

  // 2. Simple arithmetic with cell references (e.g. A1 + B1, A1 * 2)
  try {
    const replacedExpr = expr.replace(/([A-Za-z]+\d+)/g, (match) => {
      const coord = parseCellCoordinate(match);
      if (!coord) return '0';
      const { row, col } = coord;
      if (row >= 0 && row < tableData.length && col >= 0 && col < (tableData[row]?.length || 0)) {
        const cellVal = tableData[row][col];
        const cellKey = `${row},${col}`;
        if (visitedCells.has(cellKey)) return '0';
        visitedCells.add(cellKey);
        const evalVal = evaluateTableCell(cellVal, tableData, visitedCells);
        visitedCells.delete(cellKey);
        const num = parseFloat(evalVal);
        return isNaN(num) ? '0' : String(num);
      }
      return '0';
    });

    // Sanitized arithmetic evaluation (allowing digits, +, -, *, /, %, parentheses, decimal points)
    if (/^[\d+\-*/().%\s]+$/.test(replacedExpr)) {
      // Safe math evaluator using Function instead of eval
      const result = new Function(`return (${replacedExpr})`)();
      if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
        return formatCalculatedNumber(result);
      }
    }
  } catch {
    return '#ERROR!';
  }

  return '#ERROR!';
}

/**
 * Calculates a summary statistic for a specific column in a table.
 */
export function calculateColumnSummary(
  tableData: string[][],
  colIndex: number,
  operation: TableSummaryOperation
): string {
  if (operation === 'none' || !tableData || tableData.length === 0) return '';

  const numbers: number[] = [];
  let nonEmptyCount = 0;

  tableData.forEach((row, rIdx) => {
    if (colIndex < row.length) {
      const raw = row[colIndex];
      if (raw && raw.trim() !== '') {
        nonEmptyCount++;
        const evaluated = evaluateTableCell(raw, tableData, new Set([`${rIdx},${colIndex}`]));
        const num = parseFloat(evaluated);
        if (!isNaN(num)) {
          numbers.push(num);
        }
      }
    }
  });

  switch (operation) {
    case 'sum': {
      const sum = numbers.reduce((a, b) => a + b, 0);
      return formatCalculatedNumber(sum);
    }
    case 'avg': {
      if (numbers.length === 0) return '0';
      const sum = numbers.reduce((a, b) => a + b, 0);
      return formatCalculatedNumber(sum / numbers.length);
    }
    case 'count':
      return String(nonEmptyCount);

    case 'min': {
      if (numbers.length === 0) return '0';
      return formatCalculatedNumber(Math.min(...numbers));
    }
    case 'max': {
      if (numbers.length === 0) return '0';
      return formatCalculatedNumber(Math.max(...numbers));
    }
    default:
      return '';
  }
}

/**
 * Formats a calculated number: avoids trailing floating-point decimals.
 */
function formatCalculatedNumber(num: number): string {
  if (Number.isInteger(num)) {
    return String(num);
  }
  // Max 2 decimal places, stripped of trailing zeros
  return parseFloat(num.toFixed(2)).toString();
}

/**
 * RFC 4180 Compliant CSV Parser.
 * Handles quoted fields containing commas, escaped quotes, and multiline values.
 */
export function parseCsv(csvText: string): { headers: string[]; data: string[][] } {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let insideQuotes = false;

  const normalized = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < normalized.length; i++) {
    const char = normalized[i];
    const nextChar = normalized[i + 1];

    if (insideQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          // Escaped quote: ""
          currentField += '"';
          i++;
        } else {
          // End of quoted field
          insideQuotes = false;
        }
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        insideQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (char === '\n') {
        currentRow.push(currentField.trim());
        if (currentRow.some((f) => f.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((f) => f.length > 0)) {
      rows.push(currentRow);
    }
  }

  if (rows.length === 0) {
    return {
      headers: ['Col 1', 'Col 2', 'Col 3'],
      data: [['', '', '']],
    };
  }

  const headers = rows[0];
  const maxCols = headers.length;
  const data = rows.slice(1).map((row) => {
    const padded = [...row];
    while (padded.length < maxCols) padded.push('');
    return padded.slice(0, maxCols);
  });

  return {
    headers,
    data: data.length > 0 ? data : [new Array(maxCols).fill('')],
  };
}

/**
 * Exports headers and tabular data to a valid CSV string.
 */
export function exportCsv(headers: string[], data: string[][]): string {
  const escapeField = (val: string) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const lines = [
    headers.map(escapeField).join(','),
    ...data.map((row) => row.map(escapeField).join(',')),
  ];
  return lines.join('\r\n');
}

/**
 * Predefined Academic & Presentation Table Themes.
 */
export const TABLE_THEME_PRESETS: Record<
  Exclude<TableThemeType, 'custom'>,
  {
    name: string;
    headerBgColor: string;
    headerTextColor: string;
    cellBgColor: string;
    cellTextColor: string;
    borderColor: string;
    zebraStriping: boolean;
    zebraColor: string;
  }
> = {
  cvsu_emerald: {
    name: 'CvSU Emerald & Mint',
    headerBgColor: '#065f46', // Deep emerald
    headerTextColor: '#ffffff',
    cellBgColor: '#ffffff',
    cellTextColor: '#0f172a',
    borderColor: '#cbd5e1',
    zebraStriping: true,
    zebraColor: '#f0fdf4', // Soft mint tint
  },
  modern_slate: {
    name: 'Modern Slate',
    headerBgColor: '#1e293b', // Slate 800
    headerTextColor: '#ffffff',
    cellBgColor: '#ffffff',
    cellTextColor: '#1e293b',
    borderColor: '#e2e8f0',
    zebraStriping: true,
    zebraColor: '#f8fafc',
  },
  clean_indigo: {
    name: 'Academic Indigo',
    headerBgColor: '#4f46e5', // Indigo 600
    headerTextColor: '#ffffff',
    cellBgColor: '#ffffff',
    cellTextColor: '#1e1b4b',
    borderColor: '#e0e7ff',
    zebraStriping: true,
    zebraColor: '#eef2ff',
  },
  vibrant_crimson: {
    name: 'Vibrant Crimson',
    headerBgColor: '#be123c', // Rose 700
    headerTextColor: '#ffffff',
    cellBgColor: '#ffffff',
    cellTextColor: '#4c0519',
    borderColor: '#fecdd3',
    zebraStriping: true,
    zebraColor: '#fff1f2',
  },
  minimal_outline: {
    name: 'Minimal Clean',
    headerBgColor: '#f8fafc',
    headerTextColor: '#0f172a',
    cellBgColor: '#ffffff',
    cellTextColor: '#334155',
    borderColor: '#cbd5e1',
    zebraStriping: false,
    zebraColor: '#f8fafc',
  },
};

