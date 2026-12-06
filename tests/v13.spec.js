// v1.3 browser regressions: navigation, accessibility, first-run states, lessons, DSA links and mobile layout.
const { test, expect } = require('@playwright/test');

const ROUTES = ['dashboard', 'topics', 'lesson', 'quiz', 'predict', 'visualize', 'game', 'logic', 'chatbot', 'practice', 'progress', 'lab'];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { try { localStorage.clear(); } catch (_) { /* ignore */ } });
  await page.reload();
});

const isMobile = (page) => page.viewportSize().width < 768;

test('no page errors on any route', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.reload();
  for (const route of ROUTES) {
    await page.goto(`/#${route}`);
    await page.waitForTimeout(150);
  }
  expect(errors).toEqual([]);
});

test('skip link is the first Tab stop and moves focus to the screen heading', async ({ page }) => {
  await page.goto('/#dashboard');
  await page.reload();
  await page.keyboard.press('Tab');
  await expect(page.locator('#skip-link')).toBeFocused();
  await expect(page.locator('#skip-link')).toBeVisible();
  await page.keyboard.press('Enter');
  const inMain = await page.evaluate(() => document.getElementById('screen-container').contains(document.activeElement));
  expect(inMain).toBe(true);
  expect(page.url()).toMatch(/#dashboard$/);
});

test('after the skip link, Tab reaches the navigation before the content (desktop)', async ({ page }) => {
  test.skip(isMobile(page), 'the drawer is closed on phones');
  await page.goto('/#dashboard');
  await page.reload();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const inNav = await page.evaluate(() => !!document.activeElement.closest('#sidebar'));
  expect(inNav).toBe(true);
});

test('an unknown lesson id says so instead of opening C lesson 1', async ({ page }) => {
  await page.goto('/#lesson/does-not-exist');
  await expect(page.locator('#lesson-content')).toContainText('Lesson not found');
  await expect(page.locator('#lesson-content')).not.toContainText('C Program Structure');
});

test('the DSA arena is gone: #arena falls back to the dashboard and no nav item exists', async ({ page }) => {
  await page.goto('/#arena');
  await expect(page).toHaveURL(/#dashboard$/);
  await expect(page.locator('[data-nav="arena"]')).toHaveCount(0);
});

test('first run shows guidance instead of zero stats', async ({ page }) => {
  await page.goto('/#dashboard');
  await expect(page.locator('#xp-chip')).toBeHidden();
  await expect(page.locator('.next-intro')).toContainText('short topics');
  await expect(page.locator('#sidebar-progress-text')).toHaveText('Finish a lesson and it is counted here');
  await page.goto('/#progress');
  await expect(page.locator('.stat-strip')).toHaveCount(0);
  await expect(page.locator('.how-list')).toContainText('+10 XP');
  await expect(page.locator('.progress-big')).toHaveCount(0);
});

test('finishing a lesson shows XP and real progress', async ({ page }) => {
  await page.goto('/#lesson/c-basics');
  await page.locator('#mark-complete').click();
  await expect(page.locator('#xp-chip')).toBeVisible();
  await expect(page.locator('#xp-chip')).toHaveText('10 XP');
  await page.goto('/#progress');
  await expect(page.locator('.stat-strip')).toHaveCount(1);
  await expect(page.locator('.progress-big')).toContainText('1 of');
});

test('dashboard has one Continue action that opens the next lesson', async ({ page }) => {
  await page.goto('/#dashboard');
  const primary = page.locator('#dashboard-content [data-continue]');
  await expect(primary).toHaveCount(1);
  await primary.click();
  await expect(page).toHaveURL(/#lesson\/c-basics$/);
});

test('topic and quiz groups collapse, and search opens groups with matches', async ({ page }) => {
  await page.goto('/#topics');
  const groups = page.locator('#topics-content details.topic-group');
  expect(await groups.count()).toBeGreaterThan(3);
  expect(await page.locator('#topics-content details.topic-group[open]').count()).toBe(1);
  await page.locator('#topic-search').fill('flexbox');
  await expect(page.locator('#topics-content details.topic-group[data-subject="css"]')).toHaveAttribute('open', '');
  await page.goto('/#quiz');
  expect(await page.locator('#quiz-content details.quiz-group[open]').count()).toBe(1);
  await expect(page.locator('#quiz-content')).not.toContainText('quizs');
});

test('line-by-line notes highlight the code line they explain', async ({ page }) => {
  await page.goto('/#lesson/c-basics');
  const note = page.locator('.line-note').first();
  const line = await note.getAttribute('data-line');
  await note.focus();
  await expect(page.locator(`.cl[data-line="${line}"]`)).toHaveClass(/is-hl/);
});

test('every lesson link in the DSA Visualizer opens its own DSA lesson', async ({ page }) => {
  const ids = await page.evaluate(() => Object.keys(DSA_ALGOS));
  expect(ids.length).toBeGreaterThanOrEqual(124);
  for (const id of ids) {
    await page.goto('/#dashboard');
    await page.goto(`/#lab/${id}`);
    const title = await page.evaluate((key) => DSA_ALGOS[key].title, id);
    await expect(page.locator('#lab-content h2.screen-title'), id).toHaveText(title);
    const link = page.locator('#lab-content a[href^="#lesson/"]');
    if (!(await link.count())) continue;
    const target = (await link.first().getAttribute('href')).replace('#lesson/', '');
    expect(await page.evaluate((t) => Object.prototype.hasOwnProperty.call(TOPICS_DB, t) && TOPICS_DB[t].subject === 'dsa', target), `${id} -> ${target}`).toBe(true);
  }
});

test('all eight DSA Foundations lessons show compiled C and its output', async ({ page }) => {
  const ids = await page.evaluate(() => Object.keys(TOPICS_DB).filter((k) => TOPICS_DB[k].module === 'dsa-foundations'));
  expect(ids.length).toBe(8);
  for (const id of ids) {
    await page.goto('/#dashboard');
    await page.goto(`/#lesson/${id}`);
    await expect(page.locator('#lesson-content'), id).not.toContainText('not available');
    await expect(page.locator('#lesson-content'), id).not.toContainText('No recorded output');
  }
});

test('no route or C walkthrough scrolls sideways', async ({ page }) => {
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  for (const route of ROUTES) {
    await page.goto(`/#${route}`);
    await page.waitForTimeout(100);
    expect(await overflow(), route).toBeLessThanOrEqual(0);
  }
  const examples = await page.evaluate(() => Object.keys(TOPICS_DB).filter((k) => TOPICS_DB[k].subject === 'c' && (TOPICS_DB[k].visualizationSteps || []).length));
  for (const id of examples) {
    await page.goto('/#dashboard');
    await page.goto(`/#visualize/code/${id}`);
    const next = page.locator('[data-viz-action="next"], #viz-next').first();
    if (await next.count()) await next.click();
    expect(await overflow(), id).toBeLessThanOrEqual(0);
  }
});

test('mobile drawer reaches every screen', async ({ page }) => {
  test.skip(!isMobile(page), 'phone layout only');
  const routes = await page.locator('#sidebar .nav-item').evaluateAll((items) => items.map((i) => i.dataset.nav));
  for (const route of routes) {
    await page.locator('#mobile-menu-btn').click();
    await page.locator(`#sidebar .nav-item[data-nav="${route}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#${route}`));
    await expect(page.locator('#sidebar')).not.toHaveClass(/open/);
  }
});
