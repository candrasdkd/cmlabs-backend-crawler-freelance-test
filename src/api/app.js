const express = require('express');
const path = require('path');
const log = require('../utils/logger');

const crawlRoutes = require('./routes/crawl.routes');
const resultsRoutes = require('./routes/results.routes');

const OUT_DIR = path.join(process.cwd(), 'output_results');

const app = express();

// ── Middlewares ───────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve crawled HTML files as static assets
app.use('/results', express.static(OUT_DIR));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/crawl', crawlRoutes);
app.use('/results', resultsRoutes);

app.get('/health', (_req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

// ── Unhandled errors ──────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  log.error(err.message);
  res.status(500).json({ error: err.message });
});

module.exports = app;
