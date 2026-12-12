/**
 * Parses `page`/`limit` query params defensively.
 * `parseInt('abc')` is NaN, and `Math.max(1, NaN)` stays NaN — which used to
 * reach Prisma as `skip: NaN` and explode into a 500. Invalid values now fall
 * back to safe defaults instead.
 */
export function parsePagination(
  searchParams: URLSearchParams,
  { defaultLimit = 20, maxLimit = 50 }: { defaultLimit?: number; maxLimit?: number } = {}
) {
  const rawPage = Number.parseInt(searchParams.get('page') ?? '', 10);
  const rawLimit = Number.parseInt(searchParams.get('limit') ?? '', 10);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(maxLimit, rawLimit) : defaultLimit;
  return { page, limit, skip: (page - 1) * limit };
}
