// Refonte du hero blog : ressource locale, halos animés et accent éditorial.
import Image from 'next/image';

export default function BlogHero() {
  return (
    <section className="grain relative overflow-hidden bg-primary-deep pb-20 pt-32 text-white sm:pt-36">
      <div className="absolute inset-0">
        <Image
          src="/assets/img_planning.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20"
        />
      </div>
      <div className="absolute inset-0 bg-linear-to-b from-primary-deep/65 via-primary/85 to-primary" aria-hidden />
      <div className="aurora aurora-cyan -right-24 -top-20 h-96 w-96 opacity-40" aria-hidden />
      <div className="aurora aurora-indigo -bottom-24 -left-24 h-96 w-96 opacity-30" aria-hidden />
      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
        <p className="badge-dark mb-6">
          Blog Monivia
        </p>
        <h1 className="text-display text-balance">
          Consigli, guide e{' '}
          <span className="font-serif-accent text-gradient-pan">aggiornamenti</span>
        </h1>
        <p className="text-hero-lead mx-auto mt-7 max-w-2xl text-white/65">
          Tutto quello che devi sapere sui prestiti, le finanze personali e come gestire al meglio il tuo budget.
        </p>
      </div>
    </section>
  );
}
