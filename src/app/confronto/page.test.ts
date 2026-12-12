// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

const { default: ConfrontoPage, metadata } = await import('./page');

type RenderedNode = {
  type?: unknown;
  props?: { children?: RenderedNode | RenderedNode[]; href?: string };
};

function collectHrefs(node: RenderedNode | RenderedNode[] | null): string[] {
  if (!node) return [];
  if (Array.isArray(node)) return node.flatMap(collectHrefs);
  const found: string[] = [];
  if (typeof node.props?.href === 'string') found.push(node.props.href);
  if (node.props?.children) found.push(...collectHrefs(node.props.children));
  return found;
}

const COMPARISONS = [
  '/confronto/prestito-online-vs-banca',
  '/confronto/consolidamento-vs-riprovvidentazione',
  '/confronto/migliori-prestiti-personali-2026',
  '/confronto/prestito-personale-vs-revolving',
];

describe('/confronto', () => {
  it('is the target of the "Confronto" breadcrumb of every comparison page', async () => {
    const hrefs = collectHrefs(await ConfrontoPage());
    for (const path of COMPARISONS) {
      expect(hrefs).toContain(path);
    }
  });

  it('exposes a self-referencing canonical URL', () => {
    const alternates = metadata.alternates as { canonical?: string } | undefined;
    expect(alternates?.canonical).toBe('https://www.monivia.it/confronto');
  });
});
