'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Mail, Menu, Phone, X } from 'lucide-react';
import { siteConfig } from '@/config/site';

const navLinks = [
  { name: 'Prestiti', href: '/#prestiti' },
  { name: 'Tariffe', href: '/tariffe' },
  { name: 'Calcola', href: '/calcola' },
  { name: 'Blog', href: '/blog' },
  { name: 'FAQ', href: '/faq' },
  { name: 'Chi siamo', href: '/chi-siamo' },
  { name: 'Contatti', href: '/contatti' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const menuVisible = isOpen;

  /* Aggiorna lo stato scrolled al scroll della pagina */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Blocca lo scroll del body quando il menu è aperto */
  useEffect(() => {
    document.body.style.overflow = menuVisible ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuVisible]);

  /* Focus trap nel drawer mobile */
  const drawerRef = useRef<HTMLDivElement>(null);
  const handleCloseRef = useRef<HTMLButtonElement>(null);

  const openMenu = () => {
    setIsOpen(true);
  };
  const closeMenu = () => {
    setIsOpen(false);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!menuVisible || !drawerRef.current) return;
    if (e.key === 'Escape') {
      closeMenu();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }, [menuVisible]);

  useEffect(() => {
    if (menuVisible) {
      document.addEventListener('keydown', handleKeyDown);
      // Focus first focusable element after animation
      setTimeout(() => handleCloseRef.current?.focus(), 100);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuVisible, handleKeyDown]);

  const transparent = pathname === '/' && !scrolled && !menuVisible;

  const isActive = (href: string) => !href.includes('#') && pathname === href;

  return (
    <header
      className={`fixed left-0 top-0 z-50 w-full transition-all duration-500 ${
        transparent
          ? 'bg-linear-to-b from-black/30 to-transparent text-white'
          : 'border-b border-slate-200/60 bg-white/85 text-primary shadow-[0_1px_24px_-8px_rgba(10,22,40,0.12)] backdrop-blur-xl'
      }`}
    >
      {/* ── Barra utilità solo desktop ── */}
      <div
        className={`hidden border-b text-[11px] font-bold uppercase tracking-[0.18em] transition-all duration-300 md:block ${
          transparent ? 'border-white/10 text-white/65' : 'border-slate-100 text-slate-500'
        }`}
      >
        <div className="site-container flex h-9 items-center justify-between">
          <div className="flex items-center gap-6">
            <a
              href={`tel:${siteConfig.contact.phone.link}`}
              className="flex items-center gap-1.5 transition-colors hover:text-secondary"
            >
              <Phone size={12} />
              {siteConfig.contact.phone.display}
            </a>
            <a
              href={`mailto:${siteConfig.contact.email}`}
              className="flex items-center gap-1.5 transition-colors hover:text-secondary"
            >
              <Mail size={12} />
              {siteConfig.contact.email}
            </a>
          </div>
          <span className="hidden lg:block">Risposta entro 48 ore lavorative</span>
        </div>
      </div>

      {/* ── Barra principale ── */}
      <div className="site-container flex h-[68px] items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="relative z-50 flex items-center gap-2 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-secondary/50"
        >
          <span className={`font-display text-[1.35rem] font-bold tracking-[-0.02em] ${transparent ? 'text-white' : 'text-primary'}`}>
            MO<span className={transparent ? 'text-secondary' : 'text-secondary-text'}>NIVIA</span>
            <span className={`ml-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle ${transparent ? 'bg-secondary' : 'bg-secondary'}`} aria-hidden />
          </span>
        </Link>

        {/* Link desktop */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Menu principale">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`link-underline rounded-full px-4 py-2 text-[13px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-secondary/50 ${
                isActive(link.href)
                  ? transparent
                    ? 'bg-white/10 text-white'
                    : 'bg-secondary/10 text-secondary-text'
                  : transparent
                    ? 'text-white/70 hover:bg-white/8 hover:text-white'
                    : 'text-slate-500 hover:bg-slate-100/80 hover:text-primary'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Lato destro */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* CTA mobile — nascosta quando il menu è aperto */}
          {!menuVisible && (
            <Link
              href="/#richiedi"
              className="inline-flex items-center rounded-full bg-secondary px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-primary transition-all md:hidden"
            >
              Richiedi
            </Link>
          )}

          {/* CTA desktop */}
          <Link
            href="/#richiedi"
            className={`hidden items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-widest transition-all lg:inline-flex ${
              transparent
                ? 'bg-white text-primary shadow-lg hover:bg-secondary'
                : 'bg-primary text-white hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-10px_rgba(10,22,40,0.5)]'
            }`}
          >
            Richiedi prestito
            <ArrowRight size={14} />
          </Link>

          {/* Pulsante hamburger */}
          <button
            type="button"
            onClick={() => (menuVisible ? closeMenu() : openMenu())}
            className={`relative z-50 rounded-lg p-3 transition-colors md:hidden ${
              menuVisible
                ? 'bg-slate-100 text-primary hover:bg-slate-200'
                : transparent
                  ? 'bg-white/10 text-white hover:bg-white/20'
                  : 'bg-slate-100 text-primary hover:bg-slate-200'
            }`}
            aria-label={menuVisible ? 'Chiudi menu' : 'Apri menu'}
            aria-expanded={menuVisible}
            aria-controls="mobile-menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuVisible ? 'close' : 'open'}
                initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                transition={{ duration: 0.18 }}
                className="flex"
              >
                {menuVisible ? <X size={22} /> : <Menu size={22} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* ── Drawer mobile ── */}
      <AnimatePresence>
        {menuVisible && (
          <motion.div
            ref={drawerRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu principale"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'tween', duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
            className="fixed inset-0 z-40 flex flex-col bg-primary md:hidden"
          >
            {/* Spaziatura uguale all'altezza dell'header fisso (68px) */}
            <div className="h-[68px] shrink-0" aria-hidden />

            {/* Link di navigazione */}
            <nav className="flex-1 overflow-y-auto px-4 pt-3">
              <div className="space-y-2">
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.name}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 + index * 0.05 }}
                  >
                    <Link
                      href={link.href}
                      onClick={closeMenu}
                      className={`flex items-center justify-between rounded-xl border px-5 py-4 font-display text-lg font-bold text-white transition-colors ${
                        isActive(link.href)
                          ? 'border-secondary/40 bg-secondary/10'
                          : 'border-white/10 bg-ink-800 hover:bg-ink-700'
                      }`}
                    >
                      {link.name}
                      <ArrowRight size={18} className={isActive(link.href) ? 'text-secondary' : 'text-white/30'} />
                    </Link>
                  </motion.div>
                ))}
              </div>
            </nav>

            {/* Carta contatto in fondo */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="m-4 mt-3 rounded-2xl border border-white/10 bg-ink-800 p-5"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">Contatto rapido</p>
              <a
                href={`tel:${siteConfig.contact.phone.link}`}
                className="mt-3 flex items-center gap-3 font-display text-lg font-bold text-white"
              >
                <Phone size={18} className="text-secondary" />
                {siteConfig.contact.phone.display}
              </a>
              <Link
                href="/#richiedi"
                onClick={closeMenu}
                className="btn-cyan mt-4 flex w-full items-center justify-center text-sm uppercase tracking-widest"
              >
                Richiedi ora
                <ArrowRight size={15} className="ml-2" />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
