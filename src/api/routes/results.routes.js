const { Router } = require('express');
const path = require('path');
const fs = require('fs/promises');
const { listHtmlFiles } = require('../../utils/fileHelper');

const router = Router();
const OUT_DIR = path.join(process.cwd(), 'output_results');

// ─────────────────────────────────────────────────────────────────────────────
// GET /results — list all crawled HTML files
// ─────────────────────────────────────────────────────────────────────────────
router.get('/', async (_req, res) => {
  const files = await listHtmlFiles(OUT_DIR);
  return res.json({
    count: files.length,
    files: files.map((f) => ({
      name: f,
      viewUrl: `/results/${f}`,
    })),
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /results/summary — return the last crawl_summary.json
// ─────────────────────────────────────────────────────────────────────────────
router.get('/summary', async (_req, res) => {
  try {
    const raw = await fs.readFile(path.join(OUT_DIR, 'crawl_summary.json'), 'utf8');
    return res.json(JSON.parse(raw));
  } catch {
    return res.status(404).json({ error: 'No crawl summary found yet. Run a crawl first.' });
  }
});

module.exports = router;
