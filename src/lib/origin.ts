const ALLOWED_ORIGINS = [
  'https://www.monivia.it',
  'https://monivia.it',
];

type HeaderSource = {
  headers: { get(name: string): string | null };
};

/**
 * Rejects state-changing requests that do not come from the site's own origin.
 *
 * The CSRF token alone is not enough: it is fetchable by any page on the same
 * origin and stays valid for an hour, so a cross-site request that manages to
 * read it would still be accepted. The Origin header is the second, independent
 * gate — and it is set by the browser, never by the calling script.
 */
export function checkOrigin(req: HeaderSource): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;

  try {
    const originUrl = new URL(origin);
    // Plain HTTP is only tolerated on the local dev server. Everywhere else a
    // downgrade would mean the request did not come from the real site.
    const isLocalDev = originUrl.hostname === 'localhost' || originUrl.hostname === '127.0.0.1';
    if (originUrl.protocol !== 'https:' && !isLocalDev) return false;

    if (ALLOWED_ORIGINS.includes(origin)) return true;

    // Same-host fallback for preview deployments and the apex domain.
    const host = req.headers.get('host');
    return !!host && originUrl.host === host;
  } catch {
    return false;
  }
}
