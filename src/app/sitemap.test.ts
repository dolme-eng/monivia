import { describe, expect, it } from 'vitest';
import sitemap from './sitemap';
import { siteConfig } from '@/config/site';

describe('sitemap', () => {
  it('lists every /confronto sub-page', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${siteConfig.url}/confronto/prestito-online-vs-banca`);
    expect(urls).toContain(`${siteConfig.url}/confronto/consolidamento-vs-riprovvidentazione`);
    expect(urls).toContain(`${siteConfig.url}/confronto/migliori-prestiti-personali-2026`);
    expect(urls).toContain(`${siteConfig.url}/confronto/prestito-personale-vs-revolving`);
  });

  it('lists the /confronto hub page itself', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${siteConfig.url}/confronto`);
  });

  it('does not list the noindex thank-you page', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).not.toContain(`${siteConfig.url}/grazie`);
  });
});
