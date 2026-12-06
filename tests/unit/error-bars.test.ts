import { describe, expect, it } from 'vitest';
import { errorBarToolPageConfig } from '../../src/content/toolPages';
import { createErrorBarChartView } from '../../src/graph/configs/errorBarChart';
import { createDefaultGraphSettings } from '../../src/graph/configs/graphSettings';
import {
  calculateErrorStatistics, createErrorBarSamples, errorBarTable, errorSummaryHeaders,
  rawErrorBars, summaryErrorBars, workedObservations,
} from '../../src/graph/statistics/errorBars';
import { createProjectSnapshot, parseGraphProject } from '../../src/lib/storage/graphProject';

describe('error bars', () => {
  it('calculates the worked example using sample SD and standard error', () => {
    const result = calculateErrorStatistics(workedObservations);
    expect(result).toMatchObject({ n: 8, mean: 5 });
    if ('error' in result) throw new Error(result.error);
    expect(result.sd).toBeCloseTo(2.1381, 4);
    expect(result.se).toBeCloseTo(0.7559, 4);
  });

  it('requires two values', () => {
    expect(calculateErrorStatistics([5])).toEqual({
      error: 'needs at least 2 values to calculate standard deviation',
    });
  });

  it('uses separate lower and upper custom errors', () => {
    const data = errorBarTable(errorSummaryHeaders, [['A', '5', '', '', '2', '3']], true);
    expect(summaryErrorBars(data, 'custom').groups).toEqual([{ name: 'A', mean: 5, lower: 2, upper: 3 }]);
  });

  it('converts SD to SE only with a valid sample size', () => {
    const data = errorBarTable(errorSummaryHeaders, [['A', '5', '6', '9'], ['B', '7', '3', '']], true);
    const result = summaryErrorBars(data, 'sd-to-se');
    expect(result.groups).toEqual([{ name: 'A', mean: 5, lower: 2, upper: 2 }]);
    expect(result.rowErrors.get('row-2')).toEqual(['Enter a whole-number sample size (n) of at least 2.']);
  });

  it('charts both preset tables and persists the optional summary alongside raw data', () => {
    const { raw, summary } = createErrorBarSamples();
    const settings = { ...createDefaultGraphSettings(), ...errorBarToolPageConfig.editor.initialSettings };
    expect(errorBarToolPageConfig.editor.sampleData.rows).toHaveLength(8);
    expect(summary.rows).toHaveLength(2);
    expect(settings.errorBarInputMode).toBe('summary');
    for (const result of [rawErrorBars(raw, 'sd'), summaryErrorBars(summary, 'sd')]) {
      const view = createErrorBarChartView(result.groups, settings, false);
      expect(view.status).toBe('ready');
      if (view.status !== 'ready') throw new Error('Expected a chart');
      expect(view.options.series).toEqual(expect.arrayContaining([expect.objectContaining({ type: 'custom', name: 'Error bars' })]));
    }
    const created = createProjectSnapshot({ data: raw, errorSummaryData: summary, graphType: 'bar', settings });
    expect(parseGraphProject(created)).toMatchObject({ ok: true, project: { data: raw, errorSummaryData: summary, settings } });
    const old = createProjectSnapshot({ data: raw, graphType: 'bar', settings: createDefaultGraphSettings() });
    const parsed = parseGraphProject(old);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.project.settings.errorBarInputMode ?? 'raw').toBe('raw');
    expect(parsed.project.errorSummaryData).toBeUndefined();
  });
});
