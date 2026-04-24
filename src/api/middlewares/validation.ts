import { Request, Response, NextFunction } from 'express';
import { CrawlRequestBody } from '../../types';

/**
 * Validation middleware for POST /crawl request body.
 */
export function validateCrawlBody(req: Request, res: Response, next: NextFunction) {
  const { targets } = req.body as CrawlRequestBody;

  if (!Array.isArray(targets) || targets.length === 0) {
    return res.status(400).json({
      error: 'Request body harus berisi array "targets" dengan minimal 1 item.',
      example: { targets: [{ name: 'github', url: 'https://github.com' }] },
    });
  }

  for (const t of targets) {
    if (!t.name || typeof t.name !== 'string') {
      return res.status(400).json({ error: `Setiap target wajib punya "name" berupa string.` });
    }
    if (!t.url || typeof t.url !== 'string') {
      return res.status(400).json({ error: `Target "${t.name}" wajib punya "url" berupa string.` });
    }
    try {
      new URL(t.url);
    } catch {
      return res.status(400).json({ error: `URL tidak valid untuk target "${t.name}": ${t.url}` });
    }
  }

  next();
}
