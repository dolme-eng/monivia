import { loanSlugs } from '@/config/loans';
import { blogArticles, BLOG_CATEGORIES } from '@/config/blog';

const ARTICLE_SLUGS = new Set(blogArticles.map((article) => article.slug));
const CATEGORY_SLUGS = new Set(BLOG_CATEGORIES.map((category) => category.toLowerCase()));

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/**
 * Detects a request that targets one of the dynamic content routes with a
 * parameter that does not exist (`/prestiti/<slug>`, `/blog/<slug>`,
 * `/blog/categoria/<category>`).
 *
 * Those routes are rendered dynamically (the root layout reads the CSP nonce
 * from the request headers), so `notFound()` is thrown after the response has
 * already been flushed: the client gets a 200 with a "not found" body, i.e. a
 * soft 404 that search engines index. The middleware detects the unknown
 * parameter before any rendering and rewrites the request to the 404 route, so
 * the HTTP status is a real 404.
 */
export function isUnknownContentPath(pathname: string): boolean {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) return false;

  if (segments[0] === 'prestiti') {
    if (segments.length !== 2) return false;
    return !loanSlugs.includes(decodeSegment(segments[1]) as (typeof loanSlugs)[number]);
  }

  if (segments[0] === 'blog') {
    if (segments[1] === 'categoria') {
      if (segments.length !== 3) return true;
      return !CATEGORY_SLUGS.has(decodeSegment(segments[2]).toLowerCase());
    }
    if (segments.length !== 2) return false;
    return !ARTICLE_SLUGS.has(decodeSegment(segments[1]));
  }

  return false;
}
