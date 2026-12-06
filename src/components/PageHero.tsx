'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { springIn, useReducedMotion } from '@/lib/motion';

type PageHeroProps = {
  badge: string;
  title: string;
  description: string;
  centered?: boolean;
  variant?: 'radial' | 'image';
  imageSrc?: string;
  imageAlt?: string;
};

export default function PageHero({
  badge,
  title,
  description,
  centered = true,
  variant = 'radial',
  imageSrc,
  imageAlt = '',
}: PageHeroProps) {
  const reducedMotion = useReducedMotion();

  return (
    <section className="grain relative overflow-hidden bg-primary-deep pb-20 pt-32 text-white sm:pb-24 sm:pt-36">
      {/* Sfondo fotografico, aloni e trama condivisi con la homepage */}
      {variant === 'image' && imageSrc ? (
        <motion.div
          className="absolute inset-0"
          initial={reducedMotion ? false : { scale: 1.08, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: reducedMotion ? 0 : 1, ease: 'easeOut' }}
          aria-hidden
        >
          <Image src={imageSrc} alt={imageAlt} fill priority sizes="100vw" className="object-cover opacity-25" />
        </motion.div>
      ) : null}
      <div className="absolute inset-0 bg-linear-to-b from-primary-deep/65 via-primary/85 to-primary" aria-hidden />
      <div className="aurora aurora-cyan -left-24 top-8 h-80 w-80 opacity-40" aria-hidden />
      <div className="aurora aurora-indigo -right-24 bottom-0 h-80 w-80 opacity-30" aria-hidden />
      <div className="dot-grid-dark absolute inset-0 opacity-25" aria-hidden />

      <div className="site-container relative z-10">
        <motion.div
          {...springIn}
          className={centered ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl'}
        >
          <div className="badge-dark inline-flex mb-6">{badge}</div>
          <h1 className="text-section-title text-balance text-white">{title}</h1>
          <p className={`section-copy mt-6 max-w-2xl text-white/70 ${centered ? 'mx-auto' : ''}`}>{description}</p>
        </motion.div>
      </div>
    </section>
  );
}
