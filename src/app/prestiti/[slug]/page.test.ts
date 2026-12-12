// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  notFound: () => {
    const error = new Error('NEXT_NOT_FOUND');
    (error as Error & { digest?: string }).digest = 'NEXT_HTTP_ERROR_FALLBACK;404';
    throw error;
  },
  useParams: () => ({}),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  redirect: vi.fn(),
}));

const { default: PrestitoPage, dynamicParams } = await import('./page');

type RenderedNode = {
  type?: unknown;
  props?: {
    children?: RenderedNode | RenderedNode[];
    dangerouslySetInnerHTML?: { __html?: string };
  };
};

function collectJsonLd(node: RenderedNode | RenderedNode[] | null): Record<string, any>[] {
  if (!node) return [];
  if (Array.isArray(node)) return node.flatMap(collectJsonLd);
  const found: Record<string, any>[] = [];
  if (node.type === 'script' && node.props?.dangerouslySetInnerHTML?.__html) {
    try {
      found.push(JSON.parse(node.props.dangerouslySetInnerHTML.__html));
    } catch {
      /* not a JSON-LD block */
    }
  }
  if (node.props?.children) found.push(...collectJsonLd(node.props.children));
  return found;
}

describe('/prestiti/[slug]', () => {
  it('rejects unknown params at the routing level so the status is a real 404', () => {
    expect(dynamicParams).toBe(false);
  });

  it('renders a 404 for an unknown slug', async () => {
    await expect(
      PrestitoPage({ params: Promise.resolve({ slug: 'inesistente' }) })
    ).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('renders a 404 for an inherited object key', async () => {
    await expect(
      PrestitoPage({ params: Promise.resolve({ slug: 'toString' }) })
    ).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('publishes a breadcrumb that points to an existing page', async () => {
    const jsonLd = collectJsonLd(
      await PrestitoPage({ params: Promise.resolve({ slug: 'personale' }) })
    );
    const breadcrumb = jsonLd.find((node) => node['@type'] === 'BreadcrumbList');
    expect(breadcrumb).toBeDefined();
    // /prestiti does not exist: the anchor is the section of the landing page.
    expect(breadcrumb?.itemListElement[1].item).toBe('https://www.monivia.it/#prestiti');
  });
});
