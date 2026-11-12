// Local production smoke test. Never submits a subscription or contacts a user.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const requireBrowser = process.env.PLAYWRIGHT_MODULE ? createRequire(path.resolve(process.env.PLAYWRIGHT_MODULE)) : require;
const { chromium } = requireBrowser('playwright');
const baseURL = process.env.ARCHIVE_TEST_URL || 'http://localhost:3100';
const output = path.resolve('../.tmp/archive-browser');
fs.mkdirSync(output, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  const checks = [];
  try {
    for (const locale of (process.env.ARCHIVE_TEST_MOBILE_ONLY ? [] : ['en', 'es', 'ca', 'fr', 'pt'])) {
      const messages = JSON.parse(fs.readFileSync(`src/messages/${locale}.json`, 'utf8'));
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      await context.addCookies([
        { name: 'NEXT_LOCALE', value: locale, url: baseURL },
        { name: 'NEXT_LOCALE_MANUAL', value: '1', url: baseURL },
      ]);
      const page = await context.newPage();
      page.setDefaultNavigationTimeout(30000);
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => { if (message.type() === 'error' && /MISSING_MESSAGE|INVALID_MESSAGE|hydration|nested|descendant/i.test(message.text())) errors.push(message.text()); });
      await page.goto(baseURL);
      await page.getByRole('heading', { name: messages.home.archiveTitle, exact: true }).waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'), locale);
      assert.equal(await page.locator('a[href="/registration"]').count(), 0);
      assert.equal(await page.locator('a[href="/plan-your-stay"], a[href="/program/gaudi-year-2026"], a[href="/exhibitors"]').count(), 0);
      // Desktop dropdown supports keyboard entry and Escape, with real links.
      const trigger = page.getByRole('button', { name: messages.navigation.papersPosters, exact: true });
      await trigger.focus();
      await page.keyboard.press('Enter');
      await page.locator('[data-slot="navigation-menu-content"] a[href="/program/posters"]').waitFor({ state: 'visible' });
      await page.keyboard.press('ArrowDown');
      assert.ok(await page.evaluate(() => document.activeElement?.tagName === 'A'));
      await page.keyboard.press('Escape');
      // Each carousel slide uses localized HTML and the expected destination.
      for (let index = 0; index < 3; index++) {
        await page.getByRole('button', { name: messages.home.bannerControls.goTo.replace('{number}', String(index + 1)), exact: true }).first().click();
        await page.getByRole('heading', { name: messages.home[`slide${index + 1}Title`], exact: true }).waitFor();
      }
      await page.getByRole('button', { name: messages.home.bannerControls.goTo.replace('{number}', '1'), exact: true }).first().click();
      if (locale === 'es') {
        // Load offscreen logos for the full-page capture, including the moving
        // supporters strip whose images never become geometrically stable.
        await page.locator('#sponsors img').evaluateAll((images) => images.forEach((image) => { image.loading = 'eager'; }));
        await page.waitForFunction(() => Array.from(document.querySelectorAll('#sponsors img')).every((image) => image.complete && image.naturalWidth > 0));
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: path.join(output, 'home-desktop.png'), fullPage: true, animations: 'disabled' });
      }

      for (const [route, destination] of [['/plan-your-stay', '/'], ['/program/gaudi-year-2026', '/'], ['/exhibitors', '/sponsors']]) {
        const response = await context.request.get(baseURL + route, { maxRedirects: 0 });
        assert.equal(response.status(), 308, `${locale} ${route}`);
        assert.equal(response.headers().location, destination);
      }
      await page.goto(`${baseURL}/program/oral-presentations`);
      assert.equal(await page.locator('main li[id]').count(), 97);
      const topic = page.getByLabel(messages.knowledgeArchive.topic, { exact: true });
      await topic.selectOption('Biodiversity');
      assert.ok(await page.locator('main li[id]').count() > 0);
      assert.ok(await page.locator('main li[id]').count() < 97);
      await topic.selectOption('');
      await page.getByLabel(messages.knowledgeArchive.availableOnly).check();
      assert.equal(await page.locator('main li[id]').count(), 0);
      await page.getByRole('button', { name: messages.knowledgeArchive.reset }).click();
      assert.equal(await page.locator('main li[id]').count(), 97);
      await page.getByRole('combobox', { name: messages.knowledgeArchive.selectType, exact: true }).selectOption('poster');
      await page.waitForURL('**/program/posters');
      assert.equal(await page.locator('main li[id]').count(), 32);
      const firstId = await page.locator('main li[id]').first().getAttribute('id');
      assert.equal(firstId, 'a-hazard-oriented-framework-for-the-strategic-deployment-of-');
      await page.getByLabel(messages.knowledgeArchive.search).fill('helina poutamo');
      assert.equal(await page.locator('main li[id]').count(), 1);
      await page.getByLabel(messages.knowledgeArchive.search).fill('no-such-title-xyz');
      await page.getByText(messages.knowledgeArchive.noResults, { exact: true }).waitFor();
      await page.getByRole('button', { name: messages.knowledgeArchive.reset }).click();
      assert.equal(await page.locator('main li[id]').count(), 32);
      await page.goto(`${baseURL}/program/posters#${firstId}`);
      assert.equal(await page.locator(`[id="${firstId}"]`).count(), 1);
      if (locale === 'es') await page.screenshot({ path: path.join(output, 'posters-desktop.png') });
      // The newsletter uses the existing endpoint, but this test sends nothing.
      await page.locator('#newsletter summary').click();
      assert.equal(await page.locator('#newsletter input[required]').count(), 6);
      assert.equal(await page.locator('#newsletter a[href="/privacy"]').count(), 1);
      assert.deepEqual(errors, [], `Browser errors in ${locale}`);
      checks.push(`${locale}: localized home, keyboard navigation, 308 redirects, selector, search, filters, anchors, newsletter`);
      console.log(checks.at(-1));
      await context.close();
    }
    // Mobile layout and keyboard focus trapping in the shared navigation.
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1 });
    await context.addCookies([{ name: 'NEXT_LOCALE', value: 'es', url: baseURL }, { name: 'NEXT_LOCALE_MANUAL', value: '1', url: baseURL }]);
    const page = await context.newPage();
    await page.goto(baseURL);
    const messages = JSON.parse(fs.readFileSync('src/messages/es.json', 'utf8'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.screenshot({ path: path.join(output, 'home-mobile.png'), fullPage: true });
    await page.getByRole('button', { name: messages.navigation.mobileMenuTitle, exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await dialog.getByRole('button', { name: messages.navigation.papersPosters, exact: true }).focus();
    await page.keyboard.press('Enter');
    await dialog.locator('a[href="/program/posters"]').waitFor({ state: 'visible' });
    await page.screenshot({ path: path.join(output, 'menu-mobile.png'), animations: 'disabled' });
    const bounds = await dialog.boundingBox();
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 391, 'Mobile menu stays inside viewport');
    const closeButton = dialog.getByRole('button', { name: messages.navigation.closeMenu, exact: true });
    const closeBounds = await closeButton.boundingBox();
    assert.ok(closeBounds.y < 120 && closeBounds.x + closeBounds.width <= 390, 'Close button is visible at the top of the menu');
    await closeButton.click();
    await dialog.waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: messages.navigation.mobileMenuTitle, exact: true }).click();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.goto(`${baseURL}/program/oral-presentations`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.screenshot({ path: path.join(output, 'oral-mobile.png') });
    await context.close();
    const response = await fetch(`${baseURL}/sitemap.xml`);
    const sitemap = await response.text();
    assert.ok(!/plan-your-stay|gaudi-year-2026|exhibitors/.test(sitemap));
    assert.ok(sitemap.includes('/program/posters') && sitemap.includes('/program/oral-presentations'));
    checks.push('Mobile: no horizontal overflow, keyboard accordion, Escape; sitemap excludes retired routes');
    fs.writeFileSync(path.join(output, 'checks.json'), JSON.stringify(checks, null, 2));
    console.log(checks.join('\n'));
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
