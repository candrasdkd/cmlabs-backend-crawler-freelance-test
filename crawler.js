const { chromium } = require('playwright');
const fs = require('fs/promises');
const path = require('path');
const { performance } = require('perf_hooks');

const OUT_DIR = path.join(__dirname, 'output_results');

/**
 * Detect website type by checking for SPA/PWA signals in the DOM.
 * Returns 'spa', 'pwa', or 'ssr'.
 */
async function detectType(page) {
  return await page.evaluate(() => {
    const hasServiceWorker = 'serviceWorker' in navigator;
    const hasManifest = !!document.querySelector('link[rel="manifest"]');
    const isHydrated = document.documentElement.getAttribute('data-reactroot') !== null
      || document.querySelector('[data-server-rendered]') !== null
      || document.getElementById('__NEXT_DATA__') !== null
      || document.getElementById('__NUXT__') !== null;

    // SPA signals: minimal server-rendered content, heavy JS
    const bodyText = document.body?.innerText?.trim() || '';
    const isShell = bodyText.length < 100 && document.querySelectorAll('script').length > 5;

    if (hasManifest && hasServiceWorker) return 'pwa';
    if (isShell) return 'spa';
    return 'ssr';
  });
}

/**
 * Crawl a single URL and save HTML + screenshot.
 * @param {import('playwright').Browser} browser
 * @param {{ name: string, url: string }} target
 * @returns {Promise<object>} result summary
 */
async function crawlSite(browser, target) {
  console.log(`⏳ [${target.name}] Starting crawl → ${target.url}`);
  const start = performance.now();

  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
      '(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  });

  const page = await context.newPage();
  page.setDefaultTimeout(45000);

  const result = {
    name: target.name,
    url: target.url,
    detectedType: null,
    htmlFile: null,
    screenshotFile: null,
    metadata: null,
    status: 'success',
    error: null,
    durationMs: 0,
  };

  try {
    // Navigate – wait for network to go quiet (handles SPA hydration)
    await page.goto(target.url, { waitUntil: 'networkidle' });

    // Extra breathing room for client-side rendering
    await page.waitForSelector('body');
    await new Promise((r) => setTimeout(r, 2000));

    // Auto-detect website type
    result.detectedType = await detectType(page);

    // If detected as SPA, wait a bit more for full render
    if (result.detectedType === 'spa' || result.detectedType === 'pwa') {
      await new Promise((r) => setTimeout(r, 2000));
    }

    // Save full rendered HTML
    await fs.mkdir(OUT_DIR, { recursive: true });
    const htmlContent = await page.content();
    const htmlFile = `${target.name}.html`;
    await fs.writeFile(path.join(OUT_DIR, htmlFile), htmlContent, 'utf8');
    result.htmlFile = htmlFile;

    // Save screenshot
    const screenshotFile = `${target.name}.png`;
    await page.screenshot({ path: path.join(OUT_DIR, screenshotFile), fullPage: false });
    result.screenshotFile = screenshotFile;

    // Extract metadata
    result.metadata = await page.evaluate(() => ({
      title: document.title,
      h1: Array.from(document.querySelectorAll('h1'))
        .map((h) => h.innerText.trim())
        .filter(Boolean)
        .slice(0, 3),
      description: document.querySelector('meta[name="description"]')?.content || '',
      linkCount: document.querySelectorAll('a').length,
      hasManifest: !!document.querySelector('link[rel="manifest"]'),
    }));

    console.log(`✅ [${target.name}] Done (${result.detectedType}) → ${htmlFile}`);
  } catch (err) {
    console.error(`⚠️  [${target.name}] Failed: ${err.message}`);
    result.status = 'failed';
    result.error = err.message;
  } finally {
    await page.close();
    await context.close();
    result.durationMs = Math.round(performance.now() - start);
  }

  return result;
}

/**
 * Crawl multiple targets sequentially using a shared browser instance.
 * @param {Array<{ name: string, url: string }>} targets
 * @returns {Promise<object[]>}
 */
async function crawlAll(targets) {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const results = [];
  for (const target of targets) {
    results.push(await crawlSite(browser, target));
  }

  await browser.close();
  return results;
}

module.exports = { crawlAll, crawlSite, OUT_DIR };
