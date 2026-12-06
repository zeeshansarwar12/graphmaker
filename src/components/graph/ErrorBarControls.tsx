import { DataGrid } from './DataGrid';
import type { GraphSettings } from '../../graph/configs/graphSettings';
import { errorBarTable, errorSummaryColumnIndexes, errorSummaryHeaders, visibleErrorSummary } from '../../graph/statistics/errorBars';
import type { ErrorBarStyle, ErrorKind, RawErrorBarGroup } from '../../graph/statistics/errorBars';
import type { TabularData } from '../../graph/transforms/tabularData';

interface Props {
  settings: GraphSettings;
  onSettings: (settings: Partial<GraphSettings>) => void;
  data: TabularData;
  onChange: (data: TabularData) => void;
  rowErrors: Map<string, string[]>;
}

export function ErrorBarControls({ settings, onSettings, data, onChange, rowErrors }: Props) {
  const summary = settings.errorBarInputMode === 'summary';
  const kind = settings.errorBarKind ?? 'sd';
  const indexes = errorSummaryColumnIndexes(kind);
  const visible = visibleErrorSummary(data, kind);
  const headers = visible.columns.map(column => column.name);
  const hasHeader = (row: string[]) => row[0]?.trim().toLowerCase() === 'group' && row[1]?.trim().toLowerCase() === 'mean';
  const controlClass = 'border-border mt-1 block min-h-10 w-full rounded-md border bg-white px-2';
  return <>
    <fieldset className="border-border mb-4 rounded-md border p-3">
      <legend className="px-1 text-sm font-semibold">Error bar input mode</legend>
      <div className="flex flex-wrap gap-4">
        {(['summary', 'raw'] as const).map(mode => <label key={mode} className="flex min-h-10 items-center gap-2 text-sm">
          <input type="radio" name="error-bar-input-mode" checked={summary === (mode === 'summary')}
            onChange={() => onSettings({ errorBarInputMode: mode })} />
          {mode === 'summary' ? 'Summary' : 'Raw data'}
        </label>)}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {summary ? <label className="text-sm font-medium">Error type
          <select className={controlClass} value={kind} onChange={event => onSettings({ errorBarKind: event.target.value as ErrorKind })}>
            <option value="sd">SD</option><option value="se">SE</option>
            <option value="sd-to-se">SD, show as SE</option><option value="custom">Custom ±</option>
          </select>
        </label> : <label className="text-sm font-medium">Error bars show
          <select className={controlClass} value={settings.errorBarRawKind ?? 'sd'}
            onChange={event => onSettings({ errorBarRawKind: event.target.value as 'sd' | 'se' })}>
            <option value="sd">SD</option><option value="se">SE</option>
          </select>
        </label>}
        <label className="text-sm font-medium">Chart style
          <select className={controlClass} value={settings.errorBarStyle ?? 'bar'}
            onChange={event => onSettings({ errorBarStyle: event.target.value as ErrorBarStyle })}>
            <option value="bar">Bar + error bars</option><option value="point">Point + error bars</option>
          </select>
        </label>
      </div>
      {summary && kind === 'custom' && <p className="text-text-muted mt-2 text-sm">Enter one error value for equal whiskers, or fill both Lower error and Upper error for different lengths.</p>}
      {!summary && <p className="text-text-muted mt-2 text-sm">Enter one group per column. Blank cells are skipped.</p>}
    </fieldset>
    {summary && <DataGrid data={visible} isSampleData={false} headingLabel="Summary data" protectData
      fixedTable={{
        hasHeader,
        rowErrors,
        prepareImport: rows => {
          const headerDetected = hasHeader(rows[0] ?? []);
          const input = headerDetected ? rows.slice(1) : rows;
          const minimum = kind === 'sd-to-se' ? 4 : 3;
          if (!input.length || input.some(row => row.length < minimum || row.length > indexes.length)) {
            return { ok: false, error: `Enter columns in this order: ${headers.join(', ')}.` };
          }
          return { ok: true, headerDetected, data: errorBarTable(headers, input.map(row => headers.map((_, i) => row[i] ?? '')), true) };
        },
      }}
      onChange={(next, intent) => onChange({
        columns: data.columns,
        rows: next.rows.map(row => {
          const previous = intent === 'replace' ? undefined : data.rows.find(item => item.id === row.id);
          return { id: row.id, cells: errorSummaryHeaders.map((_, index) => {
            const visibleIndex = indexes.indexOf(index);
            return visibleIndex < 0 ? previous?.cells[index] ?? '' : row.cells[visibleIndex] ?? '';
          }) };
        }),
      })} />}
  </>;
}

export function ErrorBarResults({ groups }: { groups: RawErrorBarGroup[] }) {
  if (!groups.length) return null;
  return <div className="my-3 overflow-x-auto">
    <table className="w-full text-left text-sm">
      <caption className="pb-2 text-left font-semibold">Raw data results</caption>
      <thead className="bg-surface-subtle"><tr>
        {['Group', 'n', 'Mean', 'SD', 'SE'].map(label => <th key={label} className="px-2 py-1" scope="col">{label}</th>)}
      </tr></thead>
      <tbody>{groups.map((group, index) => <tr key={index} className="border-border border-t">
        <th className="px-2 py-1 font-medium" scope="row">{group.name}</th>
        <td className="px-2 py-1">{group.n}</td>
        {[group.mean, group.sd, group.se].map((value, i) => <td className="px-2 py-1" key={i}>{value.toFixed(4)}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}
