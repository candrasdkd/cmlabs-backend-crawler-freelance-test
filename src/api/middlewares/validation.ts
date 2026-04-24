import { Request, Response, NextFunction } from 'express';
import { CrawlRequestBody } from '../../types';

/**
 * VALIDATION MIDDLEWARE
 * Berfungsi sebagai "Satpam" yang memeriksa data sebelum proses crawling dimulai.
 */
export function validateCrawlBody(req: Request, res: Response, next: NextFunction) {
  // 1. Ambil data 'targets' dari body request
  const { targets } = req.body as CrawlRequestBody;

  // 2. Pastikan 'targets' adalah sebuah Array dan tidak boleh kosong
  if (!Array.isArray(targets) || targets.length === 0) {
    return res.status(400).json({
      error: 'Request body harus berisi array "targets" dengan minimal 1 item.',
      example: { targets: [{ name: 'github', url: 'https://github.com' }] },
    });
  }

  // 3. Validasi mendalam untuk setiap item di dalam array
  for (const t of targets) {
    // Pastikan field 'name' ada dan berupa String
    if (!t.name || typeof t.name !== 'string') {
      return res.status(400).json({ error: `Setiap target wajib punya "name" berupa string.` });
    }
    
    // Pastikan field 'url' ada dan berupa String
    if (!t.url || typeof t.url !== 'string') {
      return res.status(400).json({ error: `Target "${t.name}" wajib punya "url" berupa string.` });
    }
    
    // Pastikan format URL valid (menggunakan constructor URL bawaan Node.js)
    try {
      new URL(t.url);
    } catch {
      return res.status(400).json({ error: `URL tidak valid untuk target "${t.name}": ${t.url}` });
    }
  }

  // 4. Jika semua validasi lolos, lanjutkan ke handler berikutnya (Crawl Service)
  next();
}

