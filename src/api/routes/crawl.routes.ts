import { Router, Request, Response } from 'express';
import { crawlMany } from '../../services/crawlerService';
import { DEFAULT_TARGETS } from '../../config/targets';
import { validateCrawlBody } from '../middlewares/validation';
import log from '../../utils/logger';
import { CrawlResult, CrawlResponse } from '../../types';

const router = Router();

/**
 * 1. POST /crawl
 * Endpoint untuk meng-crawl daftar URL kustom yang dikirim di body request.
 * Cocok untuk integrasi dengan aplikasi lain yang dinamis.
 */
router.post('/', validateCrawlBody, async (req: Request, res: Response) => {
  const { targets } = req.body;
  log.info(`POST /crawl — ${targets.length} target(s)`);

  try {
    const results = await crawlMany(targets);
    return res.json(buildResponse(results));
  } catch (err: any) {
    log.error(err.message);
    return res.status(500).json({ error: err.message });
  }
});

/**
 * 2. GET /crawl/preset
 * Endpoint instan untuk meng-crawl 3 target default (CMLabs, Sequence, GitHub).
 * Berguna untuk testing cepat tanpa harus kirim body request.
 */
router.get('/preset', async (_req: Request, res: Response) => {
  log.info('GET /crawl/preset — menjalankan target default');
  try {
    const results = await crawlMany(DEFAULT_TARGETS);
    return res.json(buildResponse(results));
  } catch (err: any) {
    log.error(err.message);
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fungsi pembantu untuk membungkus hasil crawl ke dalam format 
 * response JSON yang rapi dan informatif.
 */
function buildResponse(results: CrawlResult[]): CrawlResponse {
  return {
    message: 'Crawling selesai',
    summary: {
      total: results.length,
      success: results.filter((r) => r.status === 'success').length,
      failed: results.filter((r) => r.status === 'failed').length,
    },
    // Generate URL yang bisa diklik untuk melihat hasil HTML di browser
    htmlFiles: results
      .filter((r) => r.files?.html)
      .map((r) => ({ name: r.name, url: `/results/${r.files.html}` })),
    results,
  };
}


export default router;
