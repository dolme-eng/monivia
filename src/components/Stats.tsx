'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import statsBg from '../../public/assets/stats_bg.webp';
import { ArrowRight, FileText, Users, Award, Star } from 'lucide-react';
import { useReducedMotion, fadeInUp } from '@/lib/motion';

function AnimatedStat({ end, suffix = '' }: { end: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        if (reducedMotion) {
          setValue(end);
          observer.disconnect();
          return;
        }

        const duration = 1300;
        const startTime = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(Math.round(end * eased));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [end, reducedMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {value.toLocaleString('it-IT')}
      {suffix}
    </span>
  );
}

const stats = [
  {
    num: 38226,
    label: 'Pratiche finanziate',
    Icon: FileText,
    iconBg: 'bg-secondary/15',
    iconColor: 'text-secondary',
  },
  {
    num: 3400,
    label: 'Imprese italiane',
    Icon: Users,
    iconBg: 'bg-secondary/15',
    iconColor: 'text-secondary',
  },
  {
    num: 10,
    suffix: '+',
    label: 'Anni di esperienza',
    Icon: Award,
    iconBg: 'bg-accent/15',
    iconColor: 'text-accent',
  },
  {
    num: 2019,
    label: 'Iscritto OAM dal',
    Icon: Star,
    iconBg: 'bg-secondary/15',
    iconColor: 'text-secondary',
    static: true,
  },
];

export default function Stats() {
  return (
    <section className="grain relative overflow-hidden bg-primary-deep py-20 sm:py-24">
      <div className="absolute inset-0" aria-hidden>
        <Image
          src={statsBg}
          alt=""
          fill
          sizes="100vw"
          placeholder="blur"
          className="object-cover object-center opacity-60"
        />
      </div>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,13,26,0.88) 0%, rgba(5,13,26,0.62) 50%, rgba(5,13,26,0.88) 100%)',
        }}
        aria-hidden
      />
      <div className="aurora aurora-cyan left-[-10%] top-[20%] h-[420px] w-[420px] opacity-35" aria-hidden />
      <div className="aurora aurora-indigo bottom-[10%] right-[-8%] h-[380px] w-[380px] opacity-30" aria-hidden />

      <div className="site-container relative z-10">
        <motion.div {...fadeInUp} className="mb-14 text-center">
          <div className="badge-dark inline-flex mb-5">I nostri numeri</div>
          <h2 className="text-section-title text-white">
            Risultati che <span className="font-serif-accent text-secondary">parlano da soli</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.09 }}
              className="rounded-3xl border border-white/10 bg-ink-800/70 p-5 backdrop-blur-md sm:p-7"
            >
              <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${stat.iconBg} ${stat.iconColor}`}>
                <stat.Icon size={24} aria-hidden />
              </div>
              <div className="font-display text-4xl font-bold text-white sm:text-5xl">
                {'static' in stat && stat.static ? (
                  <span className="tabular-nums">{stat.num}</span>
                ) : (
                  <AnimatedStat end={stat.num} suffix={stat.suffix} />
                )}
              </div>
              <p className="mt-2 text-[11px] font-bold uppercase tracking-widest text-white/45 sm:text-xs">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link href="/#richiedi" className="btn-cyan px-8 py-4">
            Unisciti ai nostri clienti
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
