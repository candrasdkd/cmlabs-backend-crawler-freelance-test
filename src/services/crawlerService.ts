import path from 'path';
import { performance } from 'perf_hooks';
import { launchBrowser, createContext } from '../core/browser';
import { detectWebsiteType, detectTechStack } from '../core/detector';
import { extractPageData } from '../core/extractor';
import { saveHtml, saveScreenshot, saveJson, ensureDir } from '../utils/fileHelper';
import log from '../utils/logger';
import { CrawlResult, CrawlTarget } from '../types';
import { Browser } from 'playwright';

/**
 * CRAWLER SERVICE
 * Orchestrator utama yang mengatur jalannya browser, deteksi tipe website, 
 * hingga penyimpanan hasil ke dalam file.
 */

const OUT_DIR = path.join(process.cwd(), 'output_results');

/**
 * Fungsi untuk meng-crawl satu website secara mendalam.
 */
export async function crawlOne(browser: Browser, target: CrawlTarget): Promise<CrawlResult> {
  log.info(`[${target.name}] → ${target.url}`);
  const start = performance.now();

  // Buat context browser baru (biar cookies/session tidak campur antar target)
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
    // ── 1. Navigasi & Tunggu Network Idle ──────────────────────────────────
    // networkidle = tunggu sampai tidak ada lagi request API/asset yang jalan
    await page.goto(target.url, { waitUntil: 'networkidle' });
    await page.waitForSelector('body');

    // ── 2. Delay Tambahan ──────────────────────────────────────────────────
    // Memberi waktu buat website SPA/PWA melakukan rendering JavaScript (hydration)
    await new Promise((r) => setTimeout(r, 2500));

    // ── 3. Deteksi Tipe & Stack Teknologi ──────────────────────────────────
    result.detectedType = await detectWebsiteType(page);
    result.techStack = await detectTechStack(page);

    // Jika website adalah SPA/PWA, kita tunggu lagi biar konten benar-benar lengkap
    if (result.detectedType !== 'ssr') {
      await new Promise((r) => setTimeout(r, 2000));
    }

    // ── 4. Ekstraksi Data Kaya (SEO, JSON-LD, dll) ──────────────────────────
    result.data = await extractPageData(page, target.url);

    // ── 5. Simpan Hasil (HTML & Screenshot) ─────────────────────────────────
    await ensureDir(OUT_DIR);

    // Ambil HTML hasil render final (bukan cuma source code awal)
    const htmlContent = await page.content();
    result.files.html = await saveHtml(OUT_DIR, target.name, htmlContent);
    result.files.screenshot = await saveScreenshot(page, OUT_DIR, target.name);

    if (result.data) {
      log.success(`[${target.name}] Selesai (${result.detectedType}) — ${result.data.content.wordCount} kata, ${result.data.links.totalUnique} link`);
    }
  } catch (err: any) {
    log.error(`[${target.name}] Gagal: ${err.message}`);
    result.status = 'failed';
    result.error = err.message;
  } finally {
    // Tutup page & context agar tidak memory leak
    await page.close();
    await context.close();
    result.durationMs = Math.round(performance.now() - start);
  }

  return result;
}

/**
 * Fungsi untuk meng-crawl banyak website sekaligus secara berurutan.
 */
export async function crawlMany(targets: CrawlTarget[]): Promise<CrawlResult[]> {
  await ensureDir(OUT_DIR);
  // Launch browser satu kali saja (biar hemat resource)
  const browser = await launchBrowser();
  const results: CrawlResult[] = [];

  try {
    for (const target of targets) {
      // Jalankan satu-satu biar stabil
      results.push(await crawlOne(browser, target));
    }

    // Simpan ringkasan semua hasil ke satu file JSON
    await saveJson(OUT_DIR, 'crawl_summary', results);
  } finally {
    // Tutup browser agar tidak memory leak
    await browser.close();
  }

  return results;
}

export { OUT_DIR };
