export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function normalizeText(value: unknown) {
  if (typeof value !== 'string') return '';
  // Collapse spaces/tabs but keep newlines — multi-line messages stay readable.
  return value.trim().replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n');
}

export function formatEuro(value: number, maximumFractionDigits = 0) {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits,
  }).format(value);
}
