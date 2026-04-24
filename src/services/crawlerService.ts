import { chromium } from 'playwright';
import path from 'path';
import { performance } from 'perf_hooks';
import { launchBrowser, createContext } from '../core/browser';
import { detectWebsiteType, detectTechStack } from '../core/detector';
import { extractPageData } from '../core/extractor';
import { saveHtml, saveScreenshot, saveJson, ensureDir } from '../utils/fileHelper';
import log from '../utils/logger';
import { CrawlResult, CrawlTarget } from '../types';

const OUT_DIR = path.join(process.cwd(), 'output_results');

/**
 * Crawl a single target URL.
 */
export async function crawlOne(browser: any, target: CrawlTarget): Promise<CrawlResult> {
  log.info(`[${target.name}] → ${target.url}`);
  const start = performance.now();

  const context = await createContext(browser);
  const page = await context.newPage();
  page.setDefaultTimeout(45000);

  const result: CrawlResult = {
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

    if (result.data) {
        log.success(`[${target.name}] Done (${result.detectedType}) — ${result.data.content.wordCount} words, ${result.data.links.totalUnique} links`);
    }
  } catch (err: any) {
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
 */
export async function crawlMany(targets: CrawlTarget[]): Promise<CrawlResult[]> {
  await ensureDir(OUT_DIR);
  const browser = await launchBrowser();

  const results: CrawlResult[] = [];
  for (const target of targets) {
    results.push(await crawlOne(browser, target));
  }

  await browser.close();

  // Save consolidated summary
  await saveJson(OUT_DIR, 'crawl_summary', results);
  return results;
}

export { OUT_DIR };
