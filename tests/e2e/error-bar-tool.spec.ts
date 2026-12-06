import { readFile } from 'node:fs/promises';
import { expect, test } from './browser-test';
import { openPage } from './navigation';

const route = '/error-bar-graph-maker/';

for (const width of [1440, 390]) {
  test(`error bar graph draws whiskers and preserves both tables at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 });
    await openPage(page, route);
    await expect(page.getByRole('heading', { level: 1, name: 'Error Bar Graph Maker' })).toBeVisible();
    await expect(page.locator('[data-chart-status="ready"] canvas')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Summary', exact: true })).toBeChecked();
    const error = page.getByLabel('Error value, row 1', { exact: true });
    await error.fill('-1');
    await expect(page.getByText('Enter a non-negative numeric error value.')).toBeVisible();
    await error.fill('2.5');

    await page.getByRole('radio', { name: 'Raw data', exact: true }).check();
    const results = page.getByRole('table', { name: 'Raw data results' });
    const first = results.getByRole('row').filter({ hasText: 'Group A' });
    await expect(first.getByRole('cell')).toHaveText(['8', '5.0000', '2.1381', '0.7559']);
    const raw = page.getByLabel('Group A, row 1', { exact: true });
    await raw.fill('abc');
    await expect(page.getByText('Group A, row 1: enter a numeric value.')).toBeVisible();
    await raw.fill('3');

    await page.getByRole('radio', { name: 'Summary', exact: true }).check();
    await expect(error).toHaveValue('2.5');
    await page.getByRole('combobox', { name: 'Chart style' }).selectOption('point');
    await expect(page.locator('[data-chart-status="ready"] canvas')).toBeVisible();
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: 'SVG', exact: true }).click();
    const svg = await readFile((await (await pending).path())!, 'utf8');
    const whiskerPaths = await page.evaluate(text => {
      const svg = new DOMParser().parseFromString(text, 'image/svg+xml');
      return [...svg.querySelectorAll('path[stroke="#10213a"][stroke-width="2"]')].filter(path =>
        /L/i.test(path.getAttribute('d') ?? ''),
      ).length;
    }, svg);
    expect(whiskerPaths).toBe(6);
    await info.attach('error-bars.svg', { body: svg, contentType: 'image/svg+xml' });
    await page.getByRole('radio', { name: 'Raw data', exact: true }).check();
    await expect(raw).toHaveValue('3');
    await expect(page.getByText(/Saved on this device|All changes saved/i).first()).toBeVisible();
    await page.reload();
    await expect(page.getByRole('radio', { name: 'Raw data', exact: true })).toBeChecked();
    await expect(raw).toHaveValue('3');
    await page.getByRole('radio', { name: 'Summary', exact: true }).check();
    await expect(error).toHaveValue('2.5');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}
