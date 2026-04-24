import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import log from '../utils/logger';

import crawlRoutes from './routes/crawl.routes';
import resultsRoutes from './routes/results.routes';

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

app.get('/health', (_req: Request, res: Response) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => res.status(404).json({ error: 'Route not found' }));

// ── Unhandled errors ──────────────────────────────────────────────────────────
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  log.error(err.message);
  res.status(500).json({ error: err.message });
});

export default app;
