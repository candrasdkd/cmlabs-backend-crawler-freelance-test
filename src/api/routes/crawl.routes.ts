import { Router, Request, Response } from 'express';
import { crawlMany } from '../../services/crawlerService';
import { DEFAULT_TARGETS } from '../../config/targets';
import { validateCrawlBody } from '../middlewares/validation';
import log from '../../utils/logger';
import { CrawlResult, CrawlResponse } from '../../types';

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// POST /crawl — crawl custom URL list
// ─────────────────────────────────────────────────────────────────────────────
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

// ─────────────────────────────────────────────────────────────────────────────
// GET /crawl/preset — crawl the 3 preset targets
// ─────────────────────────────────────────────────────────────────────────────
router.get('/preset', async (_req: Request, res: Response) => {
  log.info('GET /crawl/preset — running default targets');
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
function buildResponse(results: CrawlResult[]): CrawlResponse {
  return {
    message: 'Crawling selesai',
    summary: {
      total: results.length,
      success: results.filter((r) => r.status === 'success').length,
      failed: results.filter((r) => r.status === 'failed').length,
    },
    htmlFiles: results
      .filter((r) => r.files?.html)
      .map((r) => ({ name: r.name, url: `/results/${r.files.html}` })),
    results,
  };
}

export default router;
