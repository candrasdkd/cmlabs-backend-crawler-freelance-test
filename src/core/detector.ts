import { Page } from 'playwright';
import { WebsiteType } from '../types';

/**
 * Detects the website rendering type by inspecting DOM signals.
 */
export async function detectWebsiteType(page: Page): Promise<WebsiteType> {
  return page.evaluate((): WebsiteType => {
    const hasManifest = !!document.querySelector('link[rel="manifest"]');
    const hasServiceWorker = 'serviceWorker' in navigator;
    const isNext = !!document.getElementById('__NEXT_DATA__');
    const isNuxt = !!document.getElementById('__NUXT__');

    const bodyText = (document.body?.innerText ?? '').trim();
    const hasSubstantialSSRContent = bodyText.length > 500;
    const scriptTags = document.querySelectorAll('script[src]').length;

    if (hasManifest && hasServiceWorker) return 'pwa';
    if (isNext || isNuxt || hasSubstantialSSRContent) return 'ssr';
    if (scriptTags > 8 && bodyText.length < 300) return 'spa';
    return hasSubstantialSSRContent ? 'ssr' : 'spa';
  });
}

/**
 * Detect frontend frameworks and analytics libraries used on the page.
 */
export async function detectTechStack(page: Page): Promise<string[]> {
  return page.evaluate((): string[] => {
    const stack: string[] = [];
    const html = document.documentElement.innerHTML;

    // Frameworks
    if (document.getElementById('__NEXT_DATA__')) stack.push('Next.js');
    if (document.getElementById('__NUXT__')) stack.push('Nuxt.js');
    if ((window as unknown as Record<string, unknown>)['React'] || html.includes('data-reactroot')) stack.push('React');
    if ((window as unknown as Record<string, unknown>)['Vue'] || html.includes('__vue__')) stack.push('Vue.js');
    if ((window as unknown as Record<string, unknown>)['angular'] || html.includes('ng-version')) stack.push('Angular');
    if ((window as unknown as Record<string, unknown>)['Svelte'] || html.includes('__svelte')) stack.push('Svelte');

    // CSS Frameworks
    if (html.includes('tailwind')) stack.push('Tailwind CSS');
    if (document.querySelector('[class*="bootstrap"]') || (window as unknown as Record<string, unknown>)['bootstrap']) stack.push('Bootstrap');

    // Analytics
    if ((window as unknown as Record<string, unknown>)['ga'] || html.includes('google-analytics')) stack.push('Google Analytics');
    if ((window as unknown as Record<string, unknown>)['fbq'] || html.includes('facebook.net/en_US/fbevents')) stack.push('Facebook Pixel');
    if ((window as unknown as Record<string, unknown>)['dataLayer'] || html.includes('googletagmanager')) stack.push('Google Tag Manager');
    if ((window as unknown as Record<string, unknown>)['Hotjar'] || html.includes('hotjar')) stack.push('Hotjar');

    // CMS hints
    if (html.includes('wp-content') || html.includes('wp-json')) stack.push('WordPress');
    if (html.includes('Shopify') || html.includes('shopify')) stack.push('Shopify');
    if (html.includes('csrf-token')) stack.push('Laravel/Rails (CSRF)');

    // PWA
    if ('serviceWorker' in navigator) stack.push('Service Worker');
    if (document.querySelector('link[rel="manifest"]')) stack.push('Web App Manifest');

    return [...new Set(stack)];
  });
}
