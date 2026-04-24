import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import log from '../utils/logger';

import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger';

import crawlRoutes from './routes/crawl.routes';
import resultsRoutes from './routes/results.routes';

/**
 * EXPRESS APP CONFIGURATION
 * Di sini kita menyatukan semua routes, middlewares, dan error handlers.
 */

const OUT_DIR = path.join(process.cwd(), 'output_results');

const app = express();

// ── 1. Middlewares Dasar ──────────────────────────────────────────────────────
// Supaya Express bisa membaca data JSON yang dikirim di body request
app.use(express.json());
// Supaya Express bisa membaca data dari form (urlencoded)
app.use(express.urlencoded({ extended: false }));

// ── 2. Static Files ───────────────────────────────────────────────────────────
// Mengizinkan folder 'output_results' diakses langsung via browser.
// Contoh: http://localhost:3000/results/cmlabs.html
app.use('/results', express.static(OUT_DIR));

// ── 3. Registrasi Routes ─────────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/crawl', crawlRoutes);    // Semua yang diawali /crawl
app.use('/results', resultsRoutes); // Semua yang diawali /results

// Endpoint sederhana untuk cek apakah server hidup
app.get('/health', (_req: Request, res: Response) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

// ── 4. Handling 404 (Route Tidak Ditemukan) ──────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan. Cek kembali URL Anda.' });
});

// ── 5. Global Error Handler ──────────────────────────────────────────────────
// Jika ada error tak terduga di dalam kode, fungsi ini yang akan menangkapnya
// agar server tidak langsung crash/mati.
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  log.error(`API Error: ${err.message}`);
  res.status(500).json({ error: 'Terjadi kesalahan internal pada server.' });
});

export default app;

