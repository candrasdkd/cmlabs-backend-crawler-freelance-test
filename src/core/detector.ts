import { Page } from 'playwright';
import { WebsiteType } from '../types';

/**
 * DETECTOR
 * Berfungsi untuk mengenali jenis teknologi yang digunakan website
 * dan bagaimana cara website tersebut di-render.
 */

/**
 * Mendeteksi tipe rendering website (SPA / SSR / PWA)
 * dengan melihat sinyal-sinyal di dalam DOM.
 */
export async function detectWebsiteType(page: Page): Promise<WebsiteType> {
  return page.evaluate((): WebsiteType => {
    // Sinyal PWA: ada Manifest dan Service Worker
    const hasManifest = !!document.querySelector('link[rel="manifest"]');
    const hasServiceWorker = 'serviceWorker' in navigator;

    // Fingerprint framework SSR (Next.js, Nuxt.js)
    const isNext = !!document.getElementById('__NEXT_DATA__');
    const isNuxt = !!document.getElementById('__NUXT__');

    // Cek apakah ada konten teks yang cukup banyak saat awal load
    // (Website SSR biasanya sudah punya ribuan karakter teks, SPA biasanya kosong/sedikit)
    const bodyText = (document.body?.innerText ?? '').trim();
    const hasSubstantialSSRContent = bodyText.length > 500;
    const scriptTags = document.querySelectorAll('script[src]').length;

    if (hasManifest && hasServiceWorker) return 'pwa';

    // Framework SSR atau konten yang sudah terisi di awal load
    if (isNext || isNuxt || hasSubstantialSSRContent) return 'ssr';

    // Jika banyak script tapi teks dikit banget = SPA (React/Vue/Angular murni)
    if (scriptTags > 8 && bodyText.length < 300) return 'spa';

    return hasSubstantialSSRContent ? 'ssr' : 'spa';
  });
}

/**
 * Mendeteksi tumpukan teknologi (Tech Stack) yang digunakan.
 * Berguna untuk analisis kompetitor atau audit teknis.
 */
export async function detectTechStack(page: Page): Promise<string[]> {
  return page.evaluate((): string[] => {
    const stack: string[] = [];
    const html = document.documentElement.innerHTML;

    // Framework JavaScript
    if (document.getElementById('__NEXT_DATA__')) stack.push('Next.js');
    if (document.getElementById('__NUXT__')) stack.push('Nuxt.js');
    if ((window as any)['React'] || html.includes('data-reactroot')) stack.push('React');
    if ((window as any)['Vue'] || html.includes('__vue__')) stack.push('Vue.js');
    if ((window as any)['angular'] || html.includes('ng-version')) stack.push('Angular');
    if ((window as any)['Svelte'] || html.includes('__svelte')) stack.push('Svelte');

    // Library CSS
    if (html.includes('tailwind')) stack.push('Tailwind CSS');
    if (document.querySelector('[class*="bootstrap"]') || (window as any)['bootstrap']) stack.push('Bootstrap');

    // Tools Analytics & Tracking
    if ((window as any)['ga'] || html.includes('google-analytics')) stack.push('Google Analytics');
    if ((window as any)['fbq'] || html.includes('facebook.net/en_US/fbevents')) stack.push('Facebook Pixel');
    if ((window as any)['dataLayer'] || html.includes('googletagmanager')) stack.push('Google Tag Manager');
    if ((window as any)['Hotjar'] || html.includes('hotjar')) stack.push('Hotjar');

    // CMS & Backend Hints
    if (html.includes('wp-content') || html.includes('wp-json')) stack.push('WordPress');
    if (html.includes('Shopify') || html.includes('shopify')) stack.push('Shopify');
    if (html.includes('csrf-token')) stack.push('Laravel/Rails (CSRF)');

    // Fitur PWA
    if ('serviceWorker' in navigator) stack.push('Service Worker');
    if (document.querySelector('link[rel="manifest"]')) stack.push('Web App Manifest');

    return [...new Set(stack)];
  });
}

