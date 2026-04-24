const { chromium } = require('playwright');
const path = require('path');
const { performance } = require('perf_hooks');
const { launchBrowser, createContext } = require('../core/browser');
const { detectWebsiteType, detectTechStack } = require('../core/detector');
const { extractPageData } = require('../core/extractor');
const { saveHtml, saveScreenshot, saveJson, ensureDir } = require('../utils/fileHelper');
const log = require('../utils/logger');

const OUT_DIR = path.join(process.cwd(), 'output_results');

/**
 * Crawl a single target URL.
 *
 * @param {import('playwright').Browser} browser
 * @param {{ name: string, url: string, hint?: string }} target
 * @returns {Promise<CrawlResult>}
 */
async function crawlOne(browser, target) {
  log.info(`[${target.name}] → ${target.url}`);
  const start = performance.now();

  const context = await createContext(browser);
  const page = await context.newPage();
  page.setDefaultTimeout(45000);

  /** @type {CrawlResult} */
  const result = {
    name: target.name,
    url: target.url,
    crawledAt: new Date().toISOString(),
    detectedType: null,
    techStack: [],
    data: null,
    files: { html: null, screenshot: null },
    status: 'success',
    error: null,
    durationMs: 0,
  };

  try {
    // ── 1. Navigate ─────────────────────────────────────────────────────────
    await page.goto(target.url, { waitUntil: 'networkidle' });
    await page.waitForSelector('body');

    // ── 2. Extra wait for SPA/PWA hydration ─────────────────────────────────
    await new Promise((r) => setTimeout(r, 2500));

    // ── 3. Detect Type & Tech Stack ──────────────────────────────────────────
    result.detectedType = await detectWebsiteType(page);
    result.techStack = await detectTechStack(page);

    // If SPA or PWA, wait extra for full render
    if (result.detectedType !== 'ssr') {
      await new Promise((r) => setTimeout(r, 2000));
    }

    // ── 4. Extract Rich Data ────────────────────────────────────────────────
    result.data = await extractPageData(page, target.url);

    // ── 5. Save Artifacts ────────────────────────────────────────────────────
    await ensureDir(OUT_DIR);

    const htmlContent = await page.content();
    result.files.html = await saveHtml(OUT_DIR, target.name, htmlContent);
    result.files.screenshot = await saveScreenshot(page, OUT_DIR, target.name);

    log.success(`[${target.name}] Done (${result.detectedType}) — ${result.data.content.wordCount} words, ${result.data.links.totalUnique} links`);
  } catch (err) {
    log.error(`[${target.name}] Failed: ${err.message}`);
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
 * Crawl multiple targets sequentially.
 *
 * @param {Array<{ name: string, url: string }>} targets
 * @returns {Promise<CrawlResult[]>}
 */
async function crawlMany(targets) {
  await ensureDir(OUT_DIR);
  const browser = await launchBrowser(chromium);

  const results = [];
  for (const target of targets) {
    results.push(await crawlOne(browser, target));
  }

  await browser.close();

  // Save consolidated summary
  await saveJson(OUT_DIR, 'crawl_summary', results);
  return results;
}

module.exports = { crawlOne, crawlMany, OUT_DIR };

/**
 * @typedef {object} CrawlResult
 * @property {string} name
 * @property {string} url
 * @property {string} crawledAt
 * @property {'spa'|'ssr'|'pwa'|null} detectedType
 * @property {string[]} techStack
 * @property {object|null} data
 * @property {{ html: string|null, screenshot: string|null }} files
 * @property {'success'|'failed'} status
 * @property {string|null} error
 * @property {number} durationMs
 */
