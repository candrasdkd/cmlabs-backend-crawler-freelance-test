/**
 * Rich data extractor — pulls comprehensive SEO, content, and structural data
 * from a fully-rendered page using page.evaluate().
 *
 * @param {import('playwright').Page} page
 * @param {string} baseUrl - used to classify internal vs external links
 * @returns {Promise<object>}
 */
async function extractPageData(page, baseUrl) {
  const origin = new URL(baseUrl).origin;

  return page.evaluate((origin) => {
    // ── Helpers ──────────────────────────────────────────────────────────────
    const text = (el) => el?.innerText?.trim() || el?.textContent?.trim() || '';
    const attr = (el, a) => el?.getAttribute(a) || '';
    const meta = (name) =>
      document.querySelector(`meta[name="${name}"]`)?.content?.trim() || '';
    const metaP = (prop) =>
      document.querySelector(`meta[property="${name}"]`)?.content?.trim() ||
      document.querySelector(`meta[property="${prop}"]`)?.content?.trim() || '';

    // ── SEO Metadata ─────────────────────────────────────────────────────────
    const seo = {
      title: document.title?.trim(),
      metaDescription: meta('description'),
      keywords: meta('keywords'),
      robots: meta('robots'),
      canonical: attr(document.querySelector('link[rel="canonical"]'), 'href'),
      charset: document.characterSet,
      lang: document.documentElement.lang,
      viewport: meta('viewport'),
      themeColor: meta('theme-color'),
    };

    // ── Open Graph ────────────────────────────────────────────────────────────
    const ogTags = {};
    document.querySelectorAll('meta[property^="og:"]').forEach((el) => {
      const key = attr(el, 'property').replace('og:', '');
      ogTags[key] = el.content?.trim();
    });

    // ── Twitter Card ─────────────────────────────────────────────────────────
    const twitterCard = {};
    document.querySelectorAll('meta[name^="twitter:"]').forEach((el) => {
      const key = attr(el, 'name').replace('twitter:', '');
      twitterCard[key] = el.content?.trim();
    });

    // ── JSON-LD Structured Data ───────────────────────────────────────────────
    const jsonLd = Array.from(
      document.querySelectorAll('script[type="application/ld+json"]')
    ).map((el) => {
      try { return JSON.parse(el.textContent); } catch { return null; }
    }).filter(Boolean);

    // ── Headings ──────────────────────────────────────────────────────────────
    const headings = {};
    ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].forEach((tag) => {
      headings[tag] = Array.from(document.querySelectorAll(tag))
        .map((el) => text(el))
        .filter(Boolean)
        .slice(0, 20);
    });

    // ── Links ─────────────────────────────────────────────────────────────────
    const allLinks = Array.from(document.querySelectorAll('a[href]'));
    const internalLinks = [];
    const externalLinks = [];
    const uniqueLinks = new Set();

    allLinks.forEach((a) => {
      const href = a.href;
      if (!href || href.startsWith('javascript:') || uniqueLinks.has(href)) return;
      uniqueLinks.add(href);
      const entry = { href, text: text(a).slice(0, 100), rel: attr(a, 'rel') };
      try {
        const u = new URL(href);
        if (u.origin === origin) internalLinks.push(entry);
        else externalLinks.push(entry);
      } catch { /* skip malformed */ }
    });

    // ── Images ────────────────────────────────────────────────────────────────
    const images = Array.from(document.querySelectorAll('img')).map((img) => ({
      src: img.src || img.getAttribute('data-src') || img.getAttribute('data-lazy-src'),
      alt: attr(img, 'alt'),
      width: img.naturalWidth || img.width || null,
      height: img.naturalHeight || img.height || null,
      loading: attr(img, 'loading'),
    })).filter((img) => img.src).slice(0, 50);

    const imagesWithoutAlt = images.filter((img) => !img.alt).length;

    // ── Content Stats ─────────────────────────────────────────────────────────
    const bodyText = document.body?.innerText || '';
    const words = bodyText.trim().split(/\s+/).filter(Boolean);
    const paragraphs = document.querySelectorAll('p').length;
    const tables = document.querySelectorAll('table').length;
    const forms = Array.from(document.querySelectorAll('form')).map((f) => ({
      id: f.id,
      action: f.action,
      method: f.method,
      inputs: f.querySelectorAll('input, textarea, select').length,
    }));

    // ── Assets ────────────────────────────────────────────────────────────────
    const assets = {
      scripts: document.querySelectorAll('script[src]').length,
      inlineScripts: document.querySelectorAll('script:not([src])').length,
      stylesheets: document.querySelectorAll('link[rel="stylesheet"]').length,
      inlineStyles: document.querySelectorAll('style').length,
      totalDOMNodes: document.querySelectorAll('*').length,
    };

    // ── Social Links ──────────────────────────────────────────────────────────
    const socialPatterns = ['facebook.com', 'twitter.com', 'x.com', 'instagram.com',
      'linkedin.com', 'youtube.com', 'tiktok.com', 'github.com', 'pinterest.com'];
    const socialLinks = externalLinks
      .filter((l) => socialPatterns.some((p) => l.href.includes(p)))
      .map((l) => l.href);

    // ── Hreflang ──────────────────────────────────────────────────────────────
    const hreflang = Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map(
      (el) => ({ lang: attr(el, 'hreflang'), href: attr(el, 'href') })
    );

    return {
      seo,
      openGraph: ogTags,
      twitterCard,
      jsonLd,
      headings,
      links: {
        totalUnique: uniqueLinks.size,
        internalCount: internalLinks.length,
        externalCount: externalLinks.length,
        internal: internalLinks.slice(0, 30),
        external: externalLinks.slice(0, 30),
        social: socialLinks,
      },
      images: {
        total: images.length,
        withoutAlt: imagesWithoutAlt,
        list: images,
      },
      content: {
        wordCount: words.length,
        paragraphCount: paragraphs,
        tableCount: tables,
        forms,
      },
      assets,
      hreflang,
    };
  }, origin);
}

module.exports = { extractPageData };
