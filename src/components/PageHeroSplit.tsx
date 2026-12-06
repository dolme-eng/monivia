'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { springIn, useReducedMotion } from '@/lib/motion';

type PageHeroSplitProps = {
  badge: string;
  title: string;
  description: string;
  chips?: string[];
  imageSrc: string;
  imageAlt: string;
  imageCaption?: { label: string; text: string };
};

export default function PageHeroSplit({
  badge,
  title,
  description,
  chips = [],
  imageSrc,
  imageAlt,
  imageCaption,
}: PageHeroSplitProps) {
  const reducedMotion = useReducedMotion();

  return (
    <section className="grain relative overflow-hidden bg-primary-deep pb-20 pt-32 text-white sm:pb-24 sm:pt-36">
      <div className="absolute inset-0" aria-hidden>
        <Image src="/assets/img_office.webp" alt="" fill priority sizes="100vw" className="object-cover opacity-15" />
      </div>
      <div className="absolute inset-0 bg-linear-to-r from-primary-deep/95 via-primary/80 to-primary/60" />
      <div className="aurora aurora-cyan -left-20 top-12 h-80 w-80 opacity-35" aria-hidden />
      <div className="aurora aurora-indigo -right-20 bottom-0 h-80 w-80 opacity-30" aria-hidden />

      <div className="site-container relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <motion.div {...springIn} className="max-w-2xl">
            <div className="badge-dark inline-flex mb-6">{badge}</div>
            <h1 className="text-display text-balance">{title}</h1>
            <p className="section-copy mt-6 max-w-xl text-white/70">{description}</p>
            {chips.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                {chips.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/15 bg-white/8 px-4 py-2 text-xs font-semibold text-white/80 backdrop-blur-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24, rotate: 1.5 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 26, delay: 0.12 }}
            className="relative h-[300px] overflow-hidden rounded-3xl border border-white/15 bg-ink-800 sm:h-[380px] lg:h-[440px]"
            style={{ boxShadow: 'var(--shadow-lift)' }}
          >
            <Image src={imageSrc} alt={imageAlt} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-primary-deep/75 via-transparent to-transparent" />
            {imageCaption && (
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/15 bg-primary-deep/75 p-5 backdrop-blur-xl">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-secondary">{imageCaption.label}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/80">{imageCaption.text}</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
