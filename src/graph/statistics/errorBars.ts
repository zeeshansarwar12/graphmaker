import type { TabularData } from '../transforms/tabularData';

export type ErrorKind = 'sd' | 'se' | 'sd-to-se' | 'custom';
export type ErrorBarStyle = 'bar' | 'point';

export interface ErrorBarGroup {
  name: string;
  mean: number;
  lower: number;
  upper: number;
}

export interface RawErrorBarGroup extends ErrorBarGroup {
  n: number;
  sd: number;
  se: number;
}

export const workedObservations = [2, 4, 4, 4, 5, 5, 7, 9];
export const errorSummaryHeaders = ['Group', 'Mean', 'Error value', 'n', 'Lower error', 'Upper error'];

export function errorBarTable(headers: string[], values: string[][], labels = false): TabularData {
  return {
    columns: headers.map((name, index) => ({
      id: `column-${index + 1}`, name, kind: labels && index === 0 ? 'label' : 'number',
    })),
    rows: values.map((cells, index) => ({ id: `row-${index + 1}`, cells })),
  };
}

export function errorSummaryColumnIndexes(kind: ErrorKind) {
  return [0, 1, 2, ...(kind === 'sd-to-se' ? [3] : kind === 'custom' ? [4, 5] : [])];
}

export function visibleErrorSummary(data: TabularData, kind: ErrorKind): TabularData {
  const indexes = errorSummaryColumnIndexes(kind);
  return {
    columns: indexes.map(index => data.columns[index]),
    rows: data.rows.map(row => ({ ...row, cells: indexes.map(index => row.cells[index] ?? '') })),
  };
}

export function createErrorBarSamples() {
  return {
    raw: errorBarTable(['Group A', 'Group B'], workedObservations.map((value, index) => [
      String(value), String([3, 5, 5, 6, 6, 7, 8, 8][index]),
    ])),
    summary: errorBarTable(errorSummaryHeaders, [
      ['Group A', '5', '2.1381', '8', '', ''],
      ['Group B', '6', '1.6903', '8', '', ''],
    ], true),
  };
}

export function calculateErrorStatistics(values: number[]) {
  const n = values.length;
  if (n < 2) return { error: 'needs at least 2 values to calculate standard deviation' } as const;
  const mean = values.reduce((sum, value) => sum + value / n, 0);
  const sd = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2 / (n - 1), 0));
  const se = sd / Math.sqrt(n);
  return { n, mean, sd, se };
}

function numberCell(value: string | undefined) {
  return value?.trim() ? Number(value) : Number.NaN;
}

export function rawErrorBars(data: TabularData, kind: 'sd' | 'se') {
  const errors: string[] = [];
  const groups: RawErrorBarGroup[] = [];
  const hasValues = data.rows.some(row => row.cells.some(cell => cell.trim()));
  data.columns.forEach((column, index) => {
    const name = column.name.trim() || `Group ${index + 1}`;
    const values: number[] = [];
    data.rows.forEach((row, rowIndex) => {
      const cell = row.cells[index];
      if (!cell?.trim()) return;
      const value = numberCell(cell);
      if (Number.isFinite(value)) values.push(value);
      else errors.push(`${name}, row ${rowIndex + 1}: enter a numeric value.`);
    });
    const stats = calculateErrorStatistics(values);
    if ('error' in stats) {
      if (hasValues) {
        errors.push(`${name} ${stats.error}.`);
      }
    } else if (![stats.mean - stats[kind], stats.mean + stats[kind]].every(Number.isFinite)) {
      errors.push(`${name}: enter observations with a smaller numeric range.`);
    } else {
      groups.push({ name, ...stats, lower: stats[kind], upper: stats[kind] });
    }
  });
  return { errors, groups };
}

export function summaryErrorBars(data: TabularData, kind: ErrorKind) {
  const rowErrors = new Map<string, string[]>();
  const groups: ErrorBarGroup[] = [];
  data.rows.forEach(row => {
    const [name, meanCell, errorCell, nCell, lowerCell, upperCell] = row.cells;
    const asymmetric = kind === 'custom' && Boolean(lowerCell?.trim() || upperCell?.trim());
    const activeCells = kind === 'custom' ? [lowerCell, upperCell] : kind === 'sd-to-se' ? [nCell] : [];
    if (![name, meanCell, errorCell, ...activeCells].some(cell => cell?.trim())) return;
    const errors: string[] = [];
    const mean = numberCell(meanCell);
    if (!name?.trim()) errors.push('Enter a group name.');
    if (!Number.isFinite(mean)) errors.push('Enter a numeric mean.');
    const readError = (cell: string | undefined, label: string) => {
      const value = numberCell(cell);
      if (!Number.isFinite(value) || value < 0) errors.push(`Enter a non-negative numeric ${label}.`);
      return value;
    };
    let lower = asymmetric ? readError(lowerCell, 'lower error') : readError(errorCell, 'error value');
    let upper = asymmetric ? readError(upperCell, 'upper error') : lower;
    if (kind === 'sd-to-se') {
      const n = numberCell(nCell);
      if (!Number.isSafeInteger(n) || n < 2) errors.push('Enter a whole-number sample size (n) of at least 2.');
      lower /= Math.sqrt(n);
      upper = lower;
    }
    if (!errors.length && (!Number.isFinite(mean - lower) || !Number.isFinite(mean + upper))) {
      errors.push('Enter a smaller mean or error value so both whisker endpoints are finite.');
    }
    if (errors.length) rowErrors.set(row.id, errors);
    else groups.push({ name: name.trim(), mean, lower, upper });
  });
  return { rowErrors, groups };
}
