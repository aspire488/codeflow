// DSA lab and view renderer tests. Needs the static server (see playwright.config.cjs baseURL).
const { test, expect } = require('@playwright/test');

const ID = 'sll-insert-head'; // 4 steps, ends with result "5 10 20 30"

const VIEWS = {
  array: { cells: [5, 3, 8, 1], marks: { 1: 'compare', 2: 'swap', 0: 'done' }, pointers: { i: 1, j: 2 }, aux: [{ label: 'Copy', cells: [5, 3] }], bars: true },
  list: { nodes: [{ id: 'a', value: 1, next: 'b', prev: null }, { id: 'b', value: 2, next: 'a', prev: 'a' }, { id: 'c', value: '<b>9</b>', next: null, prev: null }], head: 'a', tail: 'b', pointers: { cur: 'b' }, marks: { b: 'active' }, circular: true, doubly: true },
  stack: { items: [1, 2, 3], capacity: 5, marks: { 2: 'active' }, label: 'Call stack' },
  queue: { slots: [null, 4, 5, 6, null], front: 1, rear: 3, capacity: 5, circular: true, marks: { 3: 'active' } },
  queueLinear: { slots: [4, 5, null], front: 0, rear: 1, capacity: 3, circular: false, marks: {} },
  tree: { nodes: [{ id: 1, value: 8, left: 2, right: 3 }, { id: 2, value: 3, left: null, right: null }, { id: 3, value: 10, left: null, right: null, note: 'h=1' }], root: 1, marks: { 2: 'found' } },
  naryTree: { nodes: [{ id: 1, value: 'r', children: [2, 3, 4] }, { id: 2, value: 'a' }, { id: 3, value: 'b' }, { id: 4, value: 'c' }], root: 1, marks: {} },
  graph: { nodes: [{ id: 'A', label: 'A', x: 10, y: 50, note: '0' }, { id: 'B', label: 'B', x: 50, y: 10 }, { id: 'C', label: 'C', x: 90, y: 50 }], edges: [{ u: 'A', v: 'B', w: 4, directed: true }, { u: 'B', v: 'A', directed: true }, { u: 'B', v: 'C', w: 2, directed: true }], marks: { A: 'done', B: 'active' }, edgeMarks: { 'A-B': 'active' } },
  buckets: { buckets: [[1, 11], [], [2]], marks: { '0,1': 'found' }, labels: ['0', '1', '2'] },
  table: { rows: ['a', 'b'], cols: ['x', 'y', 'z'], cells: [[1, 2, 3], [4, 5, 6]], marks: { '1,2': 'active' } },
  board: { rows: 4, cols: 4, cells: [['Q', '', '', ''], ['', '', 'Q', ''], ['', '', '', ''], ['', '', '', '']], marks: { '1,2': 'error' } }
};

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(() => {
    window.__live = new Set();
    const si = window.setInterval.bind(window);
    const ci = window.clearInterval.bind(window);
    window.setInterval = (...a) => { const id = si(...a); window.__live.add(id); return id; };
    window.clearInterval = (id) => { window.__live.delete(id); return ci(id); };
  });
});
test.afterEach(() => { expect(errors).toEqual([]); });

const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const count = (page) => page.locator('#lab-count').innerText();

test('catalog is built from DSA_ALGOS and searchable', async ({ page }) => {
  await page.goto('/#lab');
  const total = await page.evaluate(() => Object.keys(DSA_ALGOS).length);
  await expect(page.locator('.lab-item')).toHaveCount(total);
  await expect(page.locator('#lab-content h2')).toContainText('DSA lab');
  await page.fill('#lab-q', 'zzzz-nothing');
  await expect(page.locator('#lab-none')).toBeVisible();
  await page.fill('#lab-q', 'beginning');
  await expect(page.locator('.lab-item:visible')).toHaveCount(1);
});

test('unknown id falls back to the catalog with a note', async ({ page }) => {
  await page.goto('/#lab/no-such-thing');
  await expect(page.locator('.lab-note')).toContainText('no-such-thing');
  expect(await page.evaluate(() => location.hash)).toBe('#lab');
});

test('open an algorithm, step with Next, Previous and Reset', async ({ page }) => {
  await page.goto('/#lab');
  await page.click(`a[href="#lab/${ID}"]`);
  await expect(page.locator('#lab-stage [role="img"]')).toBeVisible();
  await expect(page.locator('.lab-computed')).toBeVisible();
  await expect(page.locator('.lab-lesson')).toHaveAttribute('href', '#lesson/dsa-sll-insert');
  expect(await count(page)).toBe('Step 1 of 4');
  await expect(page.locator('#lab-prev')).toBeDisabled();
  await page.click('#lab-next');
  await page.click('#lab-next');
  expect(await count(page)).toBe('Step 3 of 4');
  await expect(page.locator('#lab-code li.active')).toHaveCount(1);
  await expect(page.locator('#lab-vars')).not.toBeEmpty();
  await page.click('#lab-prev');
  expect(await count(page)).toBe('Step 2 of 4');
  await page.click('#lab-reset');
  expect(await count(page)).toBe('Step 1 of 4');
  await page.fill('#lab-range', '3');
  expect(await count(page)).toBe('Step 4 of 4');
  await expect(page.locator('#lab-result')).toBeVisible();
  await expect(page.locator('#lab-result output')).toHaveText('5 10 20 30');
});

test('Play advances, finishes and stops; Pause stops; Replay restarts', async ({ page }) => {
  await page.goto(`/#lab/${ID}`);
  await page.selectOption('#lab-speed', 'fast');
  const base = await page.evaluate(() => window.__live.size);
  await page.click('#lab-play');
  expect(await page.evaluate(() => window.__live.size)).toBe(base + 1);
  await expect(page.locator('#lab-count')).toHaveText('Step 4 of 4', { timeout: 4000 });
  await expect(page.locator('#lab-play')).toContainText('Replay');
  expect(await page.evaluate(() => window.__live.size)).toBe(base);
  await page.click('#lab-play');
  await expect(page.locator('#lab-play')).toContainText('Pause');
  await expect(page.locator('#lab-count')).not.toHaveText('Step 4 of 4');
  await page.click('#lab-play');
  const frozen = await count(page);
  await page.waitForTimeout(900);
  expect(await count(page)).toBe(frozen);
  expect(await page.evaluate(() => window.__live.size)).toBe(base);
});

test('custom input changes the result; invalid input errors inline and keeps the run', async ({ page }) => {
  await page.goto(`/#lab/${ID}`);
  await page.fill('#lab-in-values', '1 2');
  await page.fill('#lab-in-value', '9');
  await page.click('#lab-form button[type=submit]');
  await page.fill('#lab-range', '3');
  await expect(page.locator('#lab-result output')).toHaveText('9 1 2');
  await page.fill('#lab-in-values', '1 x');
  await page.click('#lab-form button[type=submit]');
  const err = page.locator('#lab-err-values');
  await expect(err).toHaveAttribute('role', 'alert');
  await expect(err).toContainText('not a whole number');
  await expect(page.locator('#lab-in-values')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#lab-result output')).toHaveText('9 1 2');
  await page.click('#lab-defaults');
  await page.fill('#lab-range', '3');
  await expect(page.locator('#lab-result output')).toHaveText('5 10 20 30');
});

test('keyboard: arrows, space, R; ignored while typing', async ({ page }) => {
  await page.goto(`/#lab/${ID}`);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('ArrowRight');
  expect(await count(page)).toBe('Step 2 of 4');
  await page.keyboard.press('ArrowLeft');
  expect(await count(page)).toBe('Step 1 of 4');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('r');
  expect(await count(page)).toBe('Step 1 of 4');
  await page.keyboard.press(' ');
  await expect(page.locator('#lab-play')).toContainText('Pause');
  await page.keyboard.press(' ');
  await expect(page.locator('#lab-play')).toContainText('Play');
  await page.focus('#lab-in-values');
  await page.keyboard.press('ArrowRight');
  expect(await count(page)).toBe('Step 1 of 4');
});

test('route change stops the timer and keyboard is inert elsewhere', async ({ page }) => {
  await page.goto(`/#lab/${ID}`);
  const base = await page.evaluate(() => window.__live.size);
  await page.click('#lab-play');
  expect(await page.evaluate(() => window.__live.size)).toBe(base + 1);
  await page.evaluate(() => { location.hash = '#dashboard'; });
  await expect.poll(() => page.evaluate(() => window.__live.size)).toBe(base);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press(' ');
  expect(await page.evaluate(() => window.__live.size)).toBe(base);
  // re-entering must not stack listeners: one Next press moves one step
  await page.evaluate(() => { location.hash = `#lab/${'sll-insert-head'}`; });
  await expect(page.locator('#lab-count')).toBeVisible();
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('ArrowRight');
  expect(await count(page)).toBe('Step 2 of 4');
});

for (const width of [320, 1280]) {
  test(`no horizontal overflow at ${width}px, controls reachable`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/#lab');
    expect(await noOverflow(page)).toBe(true);
    await page.goto(`/#lab/${ID}`);
    await expect(page.locator('#lab-stage')).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    const box = await page.locator('#lab-next').boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(43);
    expect(box.y + box.height).toBeLessThanOrEqual(800);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  });
}

for (const width of [320, 1280]) {
  test(`all nine view kinds render accessibly at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/#lab');
    const out = await page.evaluate((views) => {
      const kinds = { array: 'array', list: 'list', stack: 'stack', queue: 'queue', queueLinear: 'queue', tree: 'tree', naryTree: 'tree', graph: 'graph', buckets: 'buckets', table: 'table', board: 'board' };
      const host = document.getElementById('lab-content');
      host.innerHTML = Object.entries(kinds).map(([name, kind]) => `<div data-n="${name}">${dsaRenderView(kind, views[name])}</div>`).join('');
      return Object.keys(kinds).map((n) => {
        const el = host.querySelector(`[data-n="${n}"] [role="img"]`);
        return { n, label: el ? el.getAttribute('aria-label') : null, w: el ? el.getBoundingClientRect().width : 0, injected: !host.querySelector('[data-n="list"]').textContent.includes('<b>9</b>') };
      });
    }, VIEWS);
    for (const r of out) { expect(r.label, r.n).toBeTruthy(); expect(r.w, r.n).toBeGreaterThan(0); expect(r.injected).toBe(false); }
    expect(await noOverflow(page)).toBe(true);
    expect(await page.locator('.dv-tag').count()).toBeGreaterThan(5);
  });
}
