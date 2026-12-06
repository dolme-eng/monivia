'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Clock, ShieldCheck, Star } from 'lucide-react';
import { useReducedMotion } from '@/lib/motion';

const steps = ['Simuli la rata', 'Invii la richiesta', "Ricevi l'esito"];

export default function Hero() {
  const reducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', reducedMotion ? '0%' : '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, reducedMotion ? 1.05 : 1.18]);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', reducedMotion ? '0%' : '24%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  const rise = (delay: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 34, filter: 'blur(6px)' },
          animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
          transition: { type: 'spring' as const, stiffness: 160, damping: 24, delay },
        };

  return (
    <section
      ref={heroRef}
      className="grain relative flex min-h-svh flex-col overflow-hidden bg-primary-deep text-white lg:min-h-[900px]"
    >
      <motion.div className="absolute inset-0" style={{ y: bgY, scale: bgScale }} aria-hidden>
        <Image
          src="/assets/hero_architecture.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-45"
        />
      </motion.div>
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,13,26,0.55) 0%, rgba(5,13,26,0.25) 45%, rgba(5,13,26,0.88) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            'linear-gradient(to right, rgba(5,13,26,0.92) 0%, rgba(5,13,26,0.55) 55%, rgba(5,13,26,0.15) 100%)',
        }}
      />
      <div className="aurora aurora-cyan left-[-10%] top-[15%] h-[480px] w-[480px] opacity-70" aria-hidden />
      <div className="aurora aurora-indigo bottom-[5%] left-[35%] h-[420px] w-[420px] opacity-50" aria-hidden />

      <motion.div className="site-container relative z-10 flex flex-1 items-center pb-24 pt-32 sm:pt-36 lg:pb-32 lg:pt-40" style={{ y: contentY, opacity: contentOpacity }}>
        <div className="grid w-full items-center gap-14 lg:grid-cols-[1.08fr_0.92fr]">

          <div className="max-w-3xl">
            <motion.div {...rise(0)}>
              <div className="badge-dark inline-flex">
                <span className="inline-flex h-2 w-2 animate-pulse-soft rounded-full bg-secondary" aria-hidden />
                Oltre 38.000 pratiche finanziate
              </div>
            </motion.div>

            <motion.h1 {...rise(0.08)} className="text-display mt-7 text-balance">
              Prestiti online{' '}
              <span className="font-serif-accent text-gradient-pan">chiari, veloci</span>
              ,<br className="hidden sm:block" /> e guidati.
            </motion.h1>

            <motion.p {...rise(0.16)} className="text-hero-lead mt-7 max-w-xl text-white/75">
              Da 5.000€ a oltre 500.000€ con consulenza dedicata, richiesta
              digitale e risposta entro 48 ore lavorative.
            </motion.p>

            <motion.div {...rise(0.24)} className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="#calcolatore" className="btn-cyan px-8 py-4">
                Calcola la rata
                <ArrowRight size={16} />
              </Link>
              <Link href="#richiedi" className="btn-ghost-white px-8 py-4">
                Richiedi ora
              </Link>
            </motion.div>

            <motion.div
              {...rise(0.32)}
              className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm text-white/60"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-secondary" aria-hidden />
                Intermediario OAM
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock size={16} className="text-secondary" aria-hidden />
                Risposta in 48h
              </span>
              <span className="inline-flex items-center gap-2">
                <Star size={16} className="text-secondary" aria-hidden />
                4.8/5 · 326 recensioni
              </span>
            </motion.div>
          </div>

          <motion.div {...rise(0.2)} className="relative hidden lg:block">
            <div className="card-premium relative z-10 ml-auto max-w-sm p-7 text-primary">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">
                Percorso Monivia
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold leading-snug">
                Una richiesta semplice, senza passaggi inutili.
              </h2>
              <ol className="mt-6 space-y-2.5">
                {steps.map((step, index) => (
                  <li key={step} className="flex items-center gap-4 rounded-xl bg-surface px-4 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="text-sm font-semibold text-slate-700">{step}</span>
                    {index < steps.length - 1 && (
                      <span className="ml-auto h-px w-8 bg-linear-to-r from-secondary to-transparent" aria-hidden />
                    )}
                  </li>
                ))}
              </ol>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-primary p-4 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/45">TAN fisso</p>
                  <p className="mt-1 font-display text-2xl font-bold">2%</p>
                </div>
                <div className="rounded-xl bg-secondary/12 p-4 text-primary">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Da</p>
                  <p className="mt-1 font-display text-2xl font-bold">5.000€</p>
                </div>
              </div>
            </div>

            <div className="animate-float absolute -left-6 -top-24 z-20 rounded-2xl border border-white/10 bg-ink-800/80 p-5 text-white shadow-[0_24px_60px_-16px_rgba(5,13,26,0.6)] backdrop-blur-xl sm:-left-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Rata da</p>
              <p className="mt-1 font-display text-3xl font-bold">
                180,28<span className="text-secondary">€</span>
              </p>
              <p className="text-[11px] text-white/45">esempio 10.000€ · 60 mesi</p>
            </div>

            <div className="animate-float-slow absolute -bottom-16 left-6 z-20 rounded-2xl border border-white/10 bg-ink-800/80 p-5 text-white shadow-[0_24px_60px_-16px_rgba(5,13,26,0.6)] backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/15 text-secondary">
                  <Clock size={20} aria-hidden />
                </span>
                <div>
                  <p className="font-display text-lg font-bold">48 ore</p>
                  <p className="text-[11px] text-white/50">tempo di risposta</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.8 }}
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
        aria-hidden
      >
        <span className="flex h-9 w-6 items-start justify-center rounded-full border border-white/25 p-1.5">
          <span className="block h-1.5 w-1 animate-scroll-wheel rounded-full bg-secondary" />
        </span>
      </motion.div>
    </section>
  );
}
