import type { CustomSeriesOption } from 'echarts/charts';
import type { GraphSettings } from './graphSettings';
import { createBarChartView } from './barChart';
import { errorBarTable } from '../statistics/errorBars';
import type { ErrorBarGroup } from '../statistics/errorBars';

export function createErrorBarChartView(groups: ErrorBarGroup[], settings: GraphSettings, invalid: boolean) {
  if (invalid) return { status: 'invalid', message: 'Correct the values in the data panel to update the graph.' } as const;
  if (!groups.length) return { status: 'empty', message: 'Enter group data to draw error bars.' } as const;

  const data = errorBarTable(['Group', 'Mean'], groups.map(group => [group.name, String(group.mean)]), true);
  const view = createBarChartView(data, {
    ...settings, orientation: 'vertical', barLayout: 'grouped', hiddenSeriesIds: [], showLegend: false, showValueLabels: false,
  }, groups.map(group => group.name));
  if (view.status !== 'ready') return view;

  const whiskers: CustomSeriesOption = {
    type: 'custom',
    name: 'Error bars',
    encode: { x: 0, y: [1, 2], tooltip: [1, 2] },
    dimensions: ['Group', 'Lower endpoint', 'Upper endpoint'],
    data: groups.map((group, index) => [index, group.mean - group.lower, group.mean + group.upper]),
    z: 5,
    renderItem: (_params, api) => {
      const low = api.coord([api.value(0), api.value(1)]);
      const high = api.coord([api.value(0), api.value(2)]);
      const cap = 6;
      const line = (x1: number, y1: number, x2: number, y2: number) => ({
        type: 'line' as const,
        shape: { x1, y1, x2, y2 },
        style: { stroke: '#10213a', lineWidth: 2 },
      });
      return {
        type: 'group',
        children: [
          line(low[0], low[1], high[0], high[1]),
          line(low[0] - cap, low[1], low[0] + cap, low[1]),
          line(high[0] - cap, high[1], high[0] + cap, high[1]),
        ],
      };
    },
  };

  const series = settings.errorBarStyle === 'point'
    ? [{ type: 'scatter' as const, name: 'Mean', symbolSize: 10, data: groups.map((group, index) => [index, group.mean]) }]
    : Array.isArray(view.options.series) ? view.options.series : [];
  return {
    ...view,
    options: { ...view.options, series: [...series, whiskers] },
    summary: groups.map(group => `${group.name}: mean ${group.mean}, lower error ${group.lower}, upper error ${group.upper}.`).join(' '),
  };
}
