const express = require('express');
const path = require('path');
const fs = require('fs/promises');
const { crawlAll, crawlSite, OUT_DIR } = require('./crawler');

const app = express();
app.use(express.json());

// Serve hasil HTML crawl sebagai static files
app.use('/results', express.static(OUT_DIR));

// ─────────────────────────────────────────
// GET /health
// ─────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─────────────────────────────────────────
// POST /crawl
// Body: { targets: [{ name, url }] }
// Crawl daftar URL yang dikirim, simpan HTML, return summary
// ─────────────────────────────────────────
app.post('/crawl', async (req, res) => {
  const { targets } = req.body;

  if (!Array.isArray(targets) || targets.length === 0) {
    return res.status(400).json({
      error: 'Body harus berisi array "targets" dengan minimal 1 item: [{ name, url }]',
    });
  }

  // Validasi setiap target
  for (const t of targets) {
    if (!t.name || !t.url) {
      return res.status(400).json({ error: 'Setiap target wajib punya "name" dan "url".' });
    }
    try {
      new URL(t.url); // validate URL format
    } catch {
      return res.status(400).json({ error: `URL tidak valid: ${t.url}` });
    }
  }

  try {
    console.log(`📥 POST /crawl — ${targets.length} target(s): ${targets.map((t) => t.url).join(', ')}`);
    const results = await crawlAll(targets);

    // Simpan summary JSON
    const summaryPath = path.join(OUT_DIR, 'crawl_summary.json');
    await fs.writeFile(summaryPath, JSON.stringify(results, null, 2), 'utf8');

    return res.json({
      message: 'Crawling selesai',
      totalTargets: targets.length,
      success: results.filter((r) => r.status === 'success').length,
      failed: results.filter((r) => r.status === 'failed').length,
      results,
      htmlFiles: results
        .filter((r) => r.htmlFile)
        .map((r) => ({ name: r.name, url: `/results/${r.htmlFile}` })),
    });
  } catch (err) {
    console.error('❌ Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────
// GET /crawl/preset
// Jalankan crawl untuk 3 target default
// ─────────────────────────────────────────
const DEFAULT_TARGETS = [
  { name: 'cmlabs',     url: 'https://cmlabs.co' },
  { name: 'sequence',   url: 'https://sequence.day' },
  { name: 'react_docs', url: 'https://react.dev' },
];

app.get('/crawl/preset', async (_req, res) => {
  try {
    console.log('📥 GET /crawl/preset — running default targets...');
    const results = await crawlAll(DEFAULT_TARGETS);

    const summaryPath = path.join(OUT_DIR, 'crawl_summary.json');
    await fs.writeFile(summaryPath, JSON.stringify(results, null, 2), 'utf8');

    return res.json({
      message: 'Preset crawling selesai',
      results,
      htmlFiles: results
        .filter((r) => r.htmlFile)
        .map((r) => ({ name: r.name, url: `/results/${r.htmlFile}` })),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────
// GET /results
// List semua file HTML yang sudah di-crawl
// ─────────────────────────────────────────
app.get('/results', async (_req, res) => {
  try {
    const files = await fs.readdir(OUT_DIR);
    const htmlFiles = files.filter((f) => f.endsWith('.html'));
    return res.json({
      count: htmlFiles.length,
      files: htmlFiles.map((f) => ({
        name: f,
        url: `/results/${f}`,
      })),
    });
  } catch {
    return res.json({ count: 0, files: [] });
  }
});

// ─────────────────────────────────────────
// Start server
// ─────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 Crawler API running → http://localhost:${PORT}`);
  console.log(`   POST /crawl         — crawl custom URLs`);
  console.log(`   GET  /crawl/preset  — crawl 3 default targets`);
  console.log(`   GET  /results       — list hasil HTML`);
  console.log(`   GET  /results/:file — buka file HTML hasil crawl`);
  console.log(`   GET  /health        — health check\n`);
});
