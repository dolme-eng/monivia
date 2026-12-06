import type { Metadata } from "next";
import "./globals.css";
import SkipToContent from "@/components/SkipToContent";
import ClientWidgets from "@/components/ClientWidgets";
import MotionProvider from "@/components/MotionProvider";
import ScrollProgress from "@/components/ScrollProgress";
import { siteConfig } from "@/config/site";
import localFont from "next/font/local";
import GoogleAnalyticsWrapper from "@/components/GoogleAnalyticsWrapper";
import { headers } from "next/headers";

/* Polices auto-hébergées (@fontsource) : aucune requête Google Fonts au build ni au runtime. */
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});
const sora = localFont({
  src: "../../node_modules/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-sora",
  display: "swap",
});
const instrumentSerif = localFont({
  src: [
    { path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: siteConfig.name,
  description: siteConfig.description,
  alternates: {
    canonical: siteConfig.url,
    languages: {
      'it': siteConfig.url,
    },
  },
  keywords: [
    'prestiti personali',
    'prestito online',
    'finanziamento veloce',
    'tasso fisso',
    'credito italia',
    'Monivia',
  ],
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    locale: 'it_IT',
    type: 'website',
    url: siteConfig.url,
    siteName: siteConfig.name,
    images: [
      {
        url: '/og-default.webp',
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.name,
    description: siteConfig.description,
    images: ['/og-default.webp'],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? "";
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FinancialService',
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo.svg`,
    description: 'Prestiti online chiari, veloci e sicuri, con assistenza dedicata e risposta in 48 ore.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Via Savona, 15',
      addressLocality: 'Milano',
      postalCode: '20144',
      addressCountry: 'IT',
    },
    telephone: siteConfig.contact.phone.link,
    email: siteConfig.contact.email,
    priceRange: '€€',
    areaServed: 'IT',
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: siteConfig.contact.phone.link,
        email: siteConfig.contact.email,
        availableLanguage: ['it'],
      },
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      reviewCount: '326',
      bestRating: '5',
      worstRating: '1',
    },
    review: [
      {
        '@type': 'Review',
        reviewRating: { '@type': 'Rating', ratingValue: '5', bestRating: '5' },
        author: { '@type': 'Person', name: 'Marco R.' },
        reviewBody: 'Processo velocissimo e tasso conveniente. Ho ottenuto il prestito in meno di una settimana.',
      },
      {
        '@type': 'Review',
        reviewRating: { '@type': 'Rating', ratingValue: '5', bestRating: '5' },
        author: { '@type': 'Person', name: 'Giulia T.' },
        reviewBody: 'Assistenza puntuale e chiara. Nessuna sorpresa nei costi, tutto come preventivato.',
      },
      {
        '@type': 'Review',
        reviewRating: { '@type': 'Rating', ratingValue: '4', bestRating: '5' },
        author: { '@type': 'Person', name: 'Luca M.' },
        reviewBody: 'Molto semplice da usare. Il simulatore mi ha aiutato a scegliere la rata giusta.',
      },
    ],
  };

  const siteNavigationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SiteNavigationElement',
    name: 'Menu principale',
    url: siteConfig.url,
    hasPart: [
      { '@type': 'SiteNavigationElement', name: 'Prestiti', url: `${siteConfig.url}/#prestiti` },
      { '@type': 'SiteNavigationElement', name: 'Tariffe', url: `${siteConfig.url}/tariffe` },
      { '@type': 'SiteNavigationElement', name: 'Calcola', url: `${siteConfig.url}/calcola` },
      { '@type': 'SiteNavigationElement', name: 'Blog', url: `${siteConfig.url}/blog` },
      { '@type': 'SiteNavigationElement', name: 'FAQ', url: `${siteConfig.url}/faq` },
      { '@type': 'SiteNavigationElement', name: 'Chi siamo', url: `${siteConfig.url}/chi-siamo` },
      { '@type': 'SiteNavigationElement', name: 'Contatti', url: `${siteConfig.url}/contatti` },
    ],
  };

  return (
    <html lang="it" className="scroll-smooth" data-scroll-behavior="smooth">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon-16x16.png" sizes="16x16" type="image/png" />
        <link rel="icon" href="/favicon-32x32.png" sizes="32x32" type="image/png" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="alternate" type="application/rss+xml" title={`${siteConfig.name} Blog`} href="/rss" />
        <meta name="msapplication-TileColor" content="#0a1628" />
        <meta name="theme-color" content="#0a1628" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteNavigationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'Monivia',
              url: siteConfig.url,
              lastReviewed: '2026-08-16',
              potentialAction: {
                '@type': 'SearchAction',
                target: {
                  '@type': 'EntryPoint',
                  urlTemplate: `${siteConfig.url}/blog?q={search_term_string}`,
                },
                'query-input': 'required name=search_term_string',
              },
            }),
          }}
        />
      </head>
      <body className={`${inter.variable} ${sora.variable} ${instrumentSerif.variable} antialiased relative`}>
        <MotionProvider>
          <ScrollProgress />
          <SkipToContent />
          <div id="site-content" tabIndex={-1}>
            {children}
          </div>
          <ClientWidgets />
        </MotionProvider>
        <GoogleAnalyticsWrapper gaId={process.env.NEXT_PUBLIC_GA_ID || ""} nonce={nonce} />
      </body>
    </html>
  );
}
