'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { HelpCircle, Phone } from 'lucide-react';
import { faqItems, FAQ_CATEGORIES, type FaqCategory } from '@/config/faq';
import FaqAccordion from '@/components/FaqAccordion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function FaqClient() {
  const [activeCategory, setActiveCategory] = useState<FaqCategory | 'Tutte'>('Tutte');

  const filteredItems = activeCategory === 'Tutte'
    ? faqItems
    : faqItems.filter((item) => item.category === activeCategory);

  return (
    <>
      <Navbar />
      {/* Hero */}
      <section className="grain relative overflow-hidden bg-primary-deep pb-20 pt-36 text-white">
        <div className="absolute inset-0">
          <Image
            src="/assets/img_support.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-20"
          />
        </div>
        <div className="absolute inset-0 bg-linear-to-b from-primary-deep/70 via-primary/85 to-primary" />
        <div className="aurora aurora-cyan -right-20 top-0 h-80 w-80 opacity-35" aria-hidden />
        <div className="aurora aurora-indigo -left-20 bottom-0 h-80 w-80 opacity-30" aria-hidden />
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
          <div className="badge-dark mb-5 inline-flex">Assistenza</div>
          <h1 className="text-section-title text-balance">
            Domande{' '}
            <span className="font-serif-accent text-gradient-pan">frequenti</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-white/60">
            Trova le risposte alle domande più comuni sui nostri prestiti e servizi.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-3xl px-4 py-16">
        {/* Category filter */}
        <div className="mb-10 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory('Tutte')}
            aria-pressed={activeCategory === 'Tutte'}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              activeCategory === 'Tutte'
                ? 'bg-secondary text-primary'
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            }`}
          >
            Tutte ({faqItems.length})
          </button>
          {FAQ_CATEGORIES.map((cat) => {
            const count = faqItems.filter((i) => i.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                aria-pressed={activeCategory === cat}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  activeCategory === cat
                    ? 'bg-secondary text-primary'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* FAQ list */}
        <FaqAccordion items={filteredItems} />

        {/* Contact CTA */}
        <div className="mt-16 rounded-2xl bg-slate-50 p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-secondary/10 text-secondary">
            <HelpCircle size={24} />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Non trovi la risposta?</h2>
          <p className="mt-2 text-sm text-slate-500">
            La nostra squadra è pronta ad aiutarti. Contattaci e ti risponderemo entro 48 ore.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link href="/contatti" className="btn-cyan inline-flex items-center gap-2">
              Contattaci
            </Link>
            <a href="tel:+393508533366" className="btn-secondary inline-flex items-center gap-2">
              <Phone size={16} />
              +39 350 853 3366
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
