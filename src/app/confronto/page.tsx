import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Confronti Prestiti | Monivia',
  description:
    'Confronti chiari tra prestito online e banca, consolidamento debiti e riprovvidentazione, prestito personale e revolving.',
  path: '/confronto',
  keywords: ['confronto prestiti', 'prestito online o banca', 'quale prestito scegliere'],
});

const COMPARISONS = [
  {
    href: '/confronto/prestito-online-vs-banca',
    title: 'Prestito Online vs Banca',
    description:
      'Tasso, tempi, costi e comodità: cosa cambia davvero tra un prestito online e un prestito in banca.',
  },
  {
    href: '/confronto/consolidamento-vs-riprovvidentazione',
    title: 'Consolidamento Debiti vs Riprovvidentazione',
    description:
      'Scopri le differenze, i costi e quale soluzione è più adatta alla tua situazione finanziaria.',
  },
  {
    href: '/confronto/migliori-prestiti-personali-2026',
    title: 'Migliori Prestiti Personali 2026',
    description:
      'TAN, TAEG, condizioni e recensioni dei migliori prestiti personali del 2026, comparati punto per punto.',
  },
  {
    href: '/confronto/prestito-personale-vs-revolving',
    title: 'Prestito Personale vs Revolving',
    description:
      'Confronto completo su tasso, costi, durata e migliori utilizzi delle due soluzioni.',
  },
];

export default function ConfrontoPage() {
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.monivia.it' },
      { '@type': 'ListItem', position: 2, name: 'Confronto', item: 'https://www.monivia.it/confronto' },
    ],
  };

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Confronti prestiti Monivia',
    itemListElement: COMPARISONS.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.title,
      url: `https://www.monivia.it${item.href}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <Navbar />
      <main>
        <section className="grain relative overflow-hidden bg-primary-deep pb-20 pt-32 text-white sm:pb-24 sm:pt-36">
          <div className="absolute inset-0 bg-linear-to-r from-primary-deep via-primary/80 to-primary/60" aria-hidden />
          <div className="site-container relative z-10">
            <div className="badge-dark inline-flex mb-6">Guide comparative</div>
            <h1 className="text-display text-balance">Confronti prestiti</h1>
            <p className="section-copy mt-6 max-w-2xl text-white/70">
              Confronti chiari, senza gergo: tassi, costi, tempi e condizioni delle diverse soluzioni di
              credito, spiegati punto per punto.
            </p>
          </div>
        </section>

        <section className="section-pad">
          <div className="site-container">
            <div className="grid gap-6 sm:grid-cols-2">
              {COMPARISONS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="surface-card card-lift group flex flex-col p-6 transition-shadow sm:p-8"
                >
                  <h2 className="font-display text-xl font-bold tracking-tight text-primary sm:text-2xl">
                    {item.title}
                  </h2>
                  <p className="section-copy mt-3 grow">{item.description}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-secondary">
                    Leggi il confronto
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
