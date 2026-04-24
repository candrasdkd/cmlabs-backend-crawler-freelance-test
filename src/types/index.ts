// ─────────────────────────────────────────────────────────────────────────────
// Shared domain types for the crawler application
// ─────────────────────────────────────────────────────────────────────────────

export type WebsiteType = 'spa' | 'ssr' | 'pwa';
export type CrawlStatus = 'success' | 'failed';

export interface CrawlTarget {
  name: string;
  url: string;
  hint?: WebsiteType;
}

export interface CrawlFiles {
  html: string | null;
  screenshot: string | null;
}

// ── SEO ───────────────────────────────────────────────────────────────────────
export interface SeoData {
  title: string;
  metaDescription: string;
  keywords: string;
  robots: string;
  canonical: string;
  charset: string;
  lang: string;
  viewport: string;
  themeColor: string;
}

// ── Links ─────────────────────────────────────────────────────────────────────
export interface LinkEntry {
  href: string;
  text: string;
  rel: string;
}

export interface LinksData {
  totalUnique: number;
  internalCount: number;
  externalCount: number;
  internal: LinkEntry[];
  external: LinkEntry[];
  social: string[];
}

// ── Images ────────────────────────────────────────────────────────────────────
export interface ImageEntry {
  src: string;
  alt: string;
  width: number | null;
  height: number | null;
  loading: string;
}

export interface ImagesData {
  total: number;
  withoutAlt: number;
  list: ImageEntry[];
}

// ── Content ───────────────────────────────────────────────────────────────────
export interface FormEntry {
  id: string;
  action: string;
  method: string;
  inputs: number;
}

export interface ContentData {
  wordCount: number;
  paragraphCount: number;
  tableCount: number;
  forms: FormEntry[];
}

// ── Assets ────────────────────────────────────────────────────────────────────
export interface AssetsData {
  scripts: number;
  inlineScripts: number;
  stylesheets: number;
  inlineStyles: number;
  totalDOMNodes: number;
}

// ── Full Page Data ────────────────────────────────────────────────────────────
export interface PageData {
  seo: SeoData;
  openGraph: Record<string, string>;
  twitterCard: Record<string, string>;
  jsonLd: unknown[];
  headings: Record<string, string[]>;
  links: LinksData;
  images: ImagesData;
  content: ContentData;
  assets: AssetsData;
  hreflang: Array<{ lang: string; href: string }>;
}

// ── Crawl Result ──────────────────────────────────────────────────────────────
export interface CrawlResult {
  name: string;
  url: string;
  crawledAt: string;
  detectedType: WebsiteType | null;
  techStack: string[];
  data: PageData | null;
  files: CrawlFiles;
  status: CrawlStatus;
  error: string | null;
  durationMs: number;
}

// ── API Request / Response ────────────────────────────────────────────────────
export interface CrawlRequestBody {
  targets: CrawlTarget[];
}

export interface CrawlResponseSummary {
  total: number;
  success: number;
  failed: number;
}

export interface HtmlFileRef {
  name: string;
  url: string;
}

export interface CrawlResponse {
  message: string;
  summary: CrawlResponseSummary;
  htmlFiles: HtmlFileRef[];
  results: CrawlResult[];
}
