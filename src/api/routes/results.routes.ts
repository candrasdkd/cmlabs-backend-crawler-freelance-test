import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs/promises';
import { listHtmlFiles } from '../../utils/fileHelper';

const router = Router();
const OUT_DIR = path.join(process.cwd(), 'output_results');

/**
 * RESULTS ROUTES
 * Berfungsi untuk mengambil atau melihat hasil crawling yang sudah tersimpan.
 */

/**
 * @openapi
 * /results:
 *   get:
 *     summary: List semua file HTML hasil crawl
 *     description: Mengambil daftar file .html yang sudah disimpan di folder output.
 *     responses:
 *       200:
 *         description: Berhasil mengambil daftar file.
 */
router.get('/', async (_req: Request, res: Response) => {
  // Ambil daftar file dari folder output
  const files = await listHtmlFiles(OUT_DIR);
  
  return res.json({
    count: files.length,
    // Buat URL yang bisa langsung diklik untuk melihat konten HTML di browser
    files: files.map((f) => ({
      name: f,
      viewUrl: `/results/${f}`,
    })),
  });
});

/**
 * @openapi
 * /results/summary:
 *   get:
 *     summary: Ambil ringkasan JSON terakhir
 *     description: Mengambil data teknis lengkap dari sesi crawling terakhir (crawl_summary.json).
 *     responses:
 *       200:
 *         description: Berhasil mengambil data summary.
 *       404:
 *         description: File summary belum ditemukan.
 */
router.get('/summary', async (_req: Request, res: Response) => {
  try {
    // Baca file secara asinkron
    const raw = await fs.readFile(path.join(OUT_DIR, 'crawl_summary.json'), 'utf8');
    // Parse teks JSON menjadi objek agar bisa dikirim sebagai response JSON
    return res.json(JSON.parse(raw));
  } catch {
    // Jika file belum ada (misal belum pernah crawl sama sekali)
    return res.status(404).json({ error: 'Belum ada ringkasan hasil. Silakan jalankan crawl terlebih dahulu.' });
  }
});


export default router;
