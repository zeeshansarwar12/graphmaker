import { expect, test } from './browser-test';
import { openPage } from './navigation';

const guide = '/guides/consumer-and-producer-surplus/';
const tool = '/supply-and-demand-graph-maker/';

test('surplus guide connects worked charts and practice to the graph maker', async ({ page, request }) => {
  await openPage(page, guide);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Consumer and Producer Surplus on a Supply and Demand Graph');
  await expect(page).toHaveTitle('CS and PS Graph: Consumer and Producer Surplus | GraphMaker');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'See where to shade CS, PS and DWL on a supply and demand graph. Worked examples cover equilibrium, price ceilings, price floors and taxes.');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  const levels = await page.locator('main h1, main h2, main h3, main h4, main h5, main h6').evaluateAll(headings => headings.map(heading => Number(heading.tagName.slice(1))));
  for (let i = 1; i < levels.length; i++) expect(levels[i]).toBeLessThanOrEqual(levels[i - 1] + 1);
  for (const answer of [
    'CS (consumer surplus): below demand and above the price buyers pay.',
    'PS (producer surplus): above supply and below the price sellers receive.',
    'DWL (deadweight loss): between the curves, from the quantity traded to the equilibrium quantity. It is zero at competitive equilibrium.',
    'CS and PS both stop at the quantity actually traded.',
  ]) await expect(page.getByText(answer, { exact: true })).toBeVisible();
  const jumps = page.getByRole('navigation', { name: 'Surplus scenarios' });
  for (const [name, id] of [['Equilibrium', 'equilibrium'], ['Price ceiling', 'price-ceiling'], ['Price floor', 'price-floor'], ['Tax', 'tax']]) {
    const link = jumps.getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', '#' + id);
    await link.click();
    await expect(page).toHaveURL(new RegExp('#' + id + '$'));
    await expect(page.locator('section#' + id)).toHaveCount(1);
    await expect(page.locator('section#' + id + ' h2')).toBeInViewport();
  }
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  await expect(breadcrumb.getByRole('link', { name: 'Supply and Demand Graph Maker' })).toHaveAttribute('href', tool);
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '[]');
  expect(schema.map((item: { '@type': string }) => item['@type'])).toEqual(['Article', 'BreadcrumbList']);
  expect(schema[0]).toMatchObject({
    author: {
      '@type': 'Person', '@id': 'https://graphmaker.site/about/#creator',
      name: 'Zeeshan Sarwar', url: 'https://graphmaker.site/about/',
    },
    publisher: {
      '@type': 'Organization', '@id': 'https://graphmaker.site/#organization',
      name: 'GraphMaker', url: 'https://graphmaker.site/',
      logo: { '@type': 'ImageObject', url: 'https://graphmaker.site/images/graphmaker-logo.svg' },
    },
    datePublished: '2026-11-17', dateModified: '2026-12-21',
    image: 'https://graphmaker.site/images/guides/consumer-and-producer-surplus-social.png',
  });
  expect(schema[1].itemListElement.map((item: { item: string }) => item.item)).toEqual(
    ['/', tool, guide].map(route => 'https://graphmaker.site' + route),
  );
  const charts = page.locator('article figure img');
  await expect(charts).toHaveCount(5);
  for (const image of await charts.all()) {
    await expect(image).toHaveAttribute('width', '800');
    await expect(image).toHaveAttribute('height', '500');
    await expect(image).toHaveAttribute('loading', 'lazy');
    await expect(image).toHaveAttribute('alt', /\w/);
    const path = await image.getAttribute('src');
    expect((await request.get(path!)).ok()).toBe(true);
  }
  const links = page.getByRole('link', { name: 'Make this graph' });
  await expect(links).toHaveCount(5);
  for (const link of await links.all()) await expect(link).toHaveAttribute('href', tool + '#editor');
  const answers = page.locator('article details');
  await expect(answers).toHaveCount(4);
  await answers.first().locator('summary').click();
  await expect(answers.first()).toContainText('56 units trade');
  await openPage(page, tool);
  await expect(page.getByRole('link', { name: 'Consumer and Producer Surplus' })).toHaveAttribute('href', guide);
  await expect(page.locator('#editor')).toHaveCount(1);
  for (const anchor of ['equilibrium', 'supply-quick-help', 'supply-shift-guide']) {
    await expect(page.locator('#' + anchor)).toHaveCount(1);
  }
});
