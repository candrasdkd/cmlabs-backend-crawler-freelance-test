const { Router } = require('express');
const { crawlMany } = require('../../services/crawlerService');
const { DEFAULT_TARGETS } = require('../../config/targets');
const { validateCrawlBody } = require('../middlewares/validation');
const { saveJson, listHtmlFiles } = require('../../utils/fileHelper');
const path = require('path');
const log = require('../../utils/logger');

const router = Router();
const OUT_DIR = path.join(process.cwd(), 'output_results');

// ─────────────────────────────────────────────────────────────────────────────
// POST /crawl — crawl custom URL list
// ─────────────────────────────────────────────────────────────────────────────
router.post('/', validateCrawlBody, async (req, res) => {
  const { targets } = req.body;
  log.info(`POST /crawl — ${targets.length} target(s)`);

  try {
    const results = await crawlMany(targets);
    return res.json(buildResponse(results));
  } catch (err) {
    log.error(err.message);
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /crawl/preset — crawl the 3 preset targets
// ─────────────────────────────────────────────────────────────────────────────
router.get('/preset', async (_req, res) => {
  log.info('GET /crawl/preset — running default targets');
  try {
    const results = await crawlMany(DEFAULT_TARGETS);
    return res.json(buildResponse(results));
  } catch (err) {
    log.error(err.message);
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function buildResponse(results) {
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

module.exports = router;
