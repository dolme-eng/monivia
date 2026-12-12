import { siteConfig } from '@/config/site';
import type { LoanProduct } from '@/config/loans';

const MAX_AMOUNT_BY_SLUG: Record<string, number> = {
  personale: 100_000,
  auto: 50_000,
  immobiliare: 500_000,
  consolidamento: 200_000,
  business: 50_000,
};

type ProductJsonLdProps = {
  product: LoanProduct;
};

export default function ProductJsonLd({ product }: ProductJsonLdProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LoanOrCredit',
    name: product.title,
    description: product.seoDescription,
    provider: {
      '@type': 'FinancialService',
      name: siteConfig.name,
      url: siteConfig.url,
    },
    areaServed: {
      '@type': 'Country',
      name: 'Italy',
    },
    interestRate: {
      '@type': 'QuantitativeValue',
      value: product.tan * 100,
      unitText: 'TAN %',
      minValue: product.tan * 100,
    },
    amount: {
      '@type': 'MonetaryAmount',
      currency: 'EUR',
      maxValue: MAX_AMOUNT_BY_SLUG[product.slug] ?? 100_000,
    },
    url: `${siteConfig.url}/prestiti/${product.slug}`,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
