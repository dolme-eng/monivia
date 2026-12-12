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

const { default: BlogCategoryPage, dynamicParams } = await import('./page');

describe('/blog/categoria/[category]', () => {
  it('rejects unknown params at the routing level so the status is a real 404', () => {
    expect(dynamicParams).toBe(false);
  });

  it('renders a 404 for an unknown category', async () => {
    await expect(
      BlogCategoryPage({ params: Promise.resolve({ category: 'prestiti' }) })
    ).rejects.toThrow('NEXT_NOT_FOUND');
  });
});
