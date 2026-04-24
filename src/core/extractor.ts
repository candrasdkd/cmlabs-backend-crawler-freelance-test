import { Page } from 'playwright';
import {
  PageData,
  SeoData,
  LinkEntry,
  LinksData,
  ImageEntry,
  ImagesData,
  ContentData,
  FormEntry,
  AssetsData,
} from '../types';

/**
 * Rich data extractor — Fungsi ini berjalan di dalam browser (headless)
 * untuk mengambil data SEO, link, gambar, dan struktur konten secara lengkap.
 */
export async function extractPageData(page: Page, baseUrl: string): Promise<PageData> {
  const origin = new URL(baseUrl).origin;

  // Fungsi evaluate() menjalankan kode di dalam context browser
  return page.evaluate((origin: string): PageData => {
    
    // -- Helper sederhana untuk mengambil teks atau atribut elemen
    const text = (el: Element | null): string =>
      (el as HTMLElement)?.innerText?.trim() ?? el?.textContent?.trim() ?? '';
    const attr = (el: Element | null, a: string): string => el?.getAttribute(a) ?? '';
    
    // -- Mengambil meta tag berdasarkan nama atau property (SEO & OG)
    const meta = (name: string): string =>
      document.querySelector(`meta[name="${name}"]`)?.getAttribute('content')?.trim() ?? '';
    const metaP = (prop: string): string =>
      document.querySelector(`meta[property="${prop}"]`)?.getAttribute('content')?.trim() ?? '';

    // 1. Ambil Data SEO Dasar
    const seo: SeoData = {
      title: document.title?.trim() ?? '',
      metaDescription: meta('description'),
      keywords: meta('keywords'),
      robots: meta('robots'),
      canonical: attr(document.querySelector('link[rel="canonical"]'), 'href'),
      charset: document.characterSet,
      lang: document.documentElement.lang,
      viewport: meta('viewport'),
      themeColor: meta('theme-color'),
    };

    // 2. Ambil Open Graph (Buat tampilan saat link di-share di Medsos)
    const openGraph: Record<string, string> = {};
    document.querySelectorAll('meta[property^="og:"]').forEach((el) => {
      const key = attr(el, 'property').replace('og:', '');
      openGraph[key] = el.getAttribute('content')?.trim() ?? '';
    });

    // 3. Ambil Twitter Card (SEO khusus Twitter/X)
    const twitterCard: Record<string, string> = {};
    document.querySelectorAll('meta[name^="twitter:"]').forEach((el) => {
      const key = attr(el, 'name').replace('twitter:', '');
      twitterCard[key] = el.getAttribute('content')?.trim() ?? '';
    });

    // 4. Ambil JSON-LD (Data terstruktur / Schema.org untuk Google)
    const jsonLd: unknown[] = Array.from(
      document.querySelectorAll('script[type="application/ld+json"]')
    )
      .map((el) => { try { return JSON.parse(el.textContent ?? ''); } catch { return null; } })
      .filter(Boolean);

    // 5. Ambil Heading H1 sampai H6
    const headings: Record<string, string[]> = {};
    (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const).forEach((tag) => {
      headings[tag] = Array.from(document.querySelectorAll(tag))
        .map((el) => text(el))
        .filter(Boolean)
        .slice(0, 20); // Maksimal 20 tiap jenis heading
    });

    // 6. Analisis Link (Bedakan link Internal vs Eksternal)
    const allLinks = Array.from(document.querySelectorAll('a[href]'));
    const internalLinks: LinkEntry[] = [];
    const externalLinks: LinkEntry[] = [];
    const uniqueLinks = new Set<string>();

    allLinks.forEach((a) => {
      const href = (a as HTMLAnchorElement).href;
      if (!href || href.startsWith('javascript:') || uniqueLinks.has(href)) return;
      uniqueLinks.add(href);
      const entry: LinkEntry = { href, text: text(a).slice(0, 100), rel: attr(a, 'rel') };
      try {
        const u = new URL(href);
        // Jika domainnya sama dengan URL asal, berarti Internal
        if (u.origin === origin) internalLinks.push(entry);
        else externalLinks.push(entry);
      } catch { /* skip URL rusak */ }
    });

    // Cari Link Sosial Media (FB, IG, Twitter, dll)
    const socialPatterns = [
      'facebook.com', 'twitter.com', 'x.com', 'instagram.com',
      'linkedin.com', 'youtube.com', 'tiktok.com', 'github.com', 'pinterest.com',
    ];
    const social: string[] = externalLinks
      .filter((l) => socialPatterns.some((p) => l.href.includes(p)))
      .map((l) => l.href);

    const links: LinksData = {
      totalUnique: uniqueLinks.size,
      internalCount: internalLinks.length,
      externalCount: externalLinks.length,
      internal: internalLinks.slice(0, 30),
      external: externalLinks.slice(0, 30),
      social,
    };

    // 7. Ambil Data Gambar & Cek Atribut 'Alt' (Penting buat SEO Gambar)
    const imageList: ImageEntry[] = Array.from(document.querySelectorAll('img'))
      .map((img): ImageEntry => ({
        src: img.src || img.getAttribute('data-src') || img.getAttribute('data-lazy-src') || '',
        alt: attr(img, 'alt'),
        width: img.naturalWidth || img.width || null,
        height: img.naturalHeight || img.height || null,
        loading: attr(img, 'loading'),
      }))
      .filter((img) => img.src)
      .slice(0, 50);

    const images: ImagesData = {
      total: imageList.length,
      withoutAlt: imageList.filter((img) => !img.alt).length,
      list: imageList,
    };

    // 8. Statistik Konten (Jumlah Kata, Paragraf, Form)
    const bodyText = document.body?.innerText ?? '';
    const words = bodyText.trim().split(/\s+/).filter(Boolean);
    const forms: FormEntry[] = Array.from(document.querySelectorAll('form')).map(
      (f): FormEntry => ({
        id: f.id,
        action: (f as HTMLFormElement).action,
        method: (f as HTMLFormElement).method,
        inputs: f.querySelectorAll('input, textarea, select').length,
      })
    );

    const content: ContentData = {
      wordCount: words.length,
      paragraphCount: document.querySelectorAll('p').length,
      tableCount: document.querySelectorAll('table').length,
      forms,
    };

    // 9. Statistik Teknis (Jumlah Script & Style)
    const assets: AssetsData = {
      scripts: document.querySelectorAll('script[src]').length,
      inlineScripts: document.querySelectorAll('script:not([src])').length,
      stylesheets: document.querySelectorAll('link[rel="stylesheet"]').length,
      inlineStyles: document.querySelectorAll('style').length,
      totalDOMNodes: document.querySelectorAll('*').length,
    };

    // 10. Ambil Tag Hreflang (Multi-bahasa)
    const hreflang = Array.from(
      document.querySelectorAll('link[rel="alternate"][hreflang]')
    ).map((el) => ({ lang: attr(el, 'hreflang'), href: attr(el, 'href') }));

    // Kembalikan semua data ke Node.js
    return { seo, openGraph, twitterCard, jsonLd, headings, links, images, content, assets, hreflang };
  }, origin);
}

