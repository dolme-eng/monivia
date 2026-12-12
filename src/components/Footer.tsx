import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { ArrowRight, Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react';

const serviceLinks = [
	{ name: 'Prestito Personale', href: '/prestiti/personale' },
	{ name: 'Prestito Auto', href: '/prestiti/auto' },
	{ name: 'Prestito Immobiliare', href: '/prestiti/immobiliare' },
	{ name: 'Prestito Aziendale', href: '/prestiti/business' },
	{ name: 'Consolidamento Debiti', href: '/prestiti/consolidamento' },
	{ name: 'Tariffe e condizioni', href: '/tariffe' },
	{ name: 'Calcola la rata', href: '/calcola' },
];

const companyLinks = [
	{ name: 'Chi siamo', href: '/chi-siamo' },
	{ name: 'Blog', href: '/blog' },
	{ name: 'FAQ', href: '/faq' },
	{ name: 'Lavora con noi', href: '/lavora-con-noi' },
	{ name: 'Contatti', href: '/contatti' },
	{ name: 'Trasparenza', href: '/trasparenza' },
	{ name: 'Note legali', href: '/note-legali' },
	{ name: 'Privacy Policy', href: '/privacy-policy' },
	{ name: 'Cookie Policy', href: '/cookie-policy' },
];

const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
	siteConfig.contact.address
)}`;

export default function Footer() {
	return (
		<footer className="grain relative overflow-hidden bg-primary-deep text-slate-400">
			{/* Halo lumineux + trame */}
			<div
				className="aurora aurora-cyan -top-32 right-[-10%] h-[420px] w-[420px] opacity-40"
				aria-hidden
			/>
			<div
				className="aurora aurora-indigo bottom-[-20%] left-[-5%] h-[380px] w-[380px] opacity-30"
				aria-hidden
			/>
			<div
				className="dot-grid-dark pointer-events-none absolute inset-0 opacity-40"
				aria-hidden
			/>

			<div className="site-container relative z-10">
				{/* CTA Banner */}
				<div className="py-12 sm:py-16">
					<div className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-800/80 p-6 backdrop-blur-md sm:p-8 lg:p-12">
						<div
							className="aurora aurora-cyan -right-20 -top-24 h-72 w-72 opacity-60"
							aria-hidden
						/>
						<div className="relative flex flex-col items-center gap-8 text-center lg:flex-row lg:items-center lg:justify-between lg:text-left">
							<div>
								<div className="badge-dark inline-flex mb-4">Inizia oggi</div>
								<h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
									Richiedi il tuo prestito
									<br className="hidden sm:block" /> in{' '}
									<span className="font-serif-accent text-secondary">
										meno di 5 minuti
									</span>
									.
								</h2>
								<p className="mt-3 text-slate-400 sm:text-base">
									Simulazione gratuita, senza impegno.
								</p>
							</div>
							<div className="flex flex-col gap-3 sm:flex-row">
								<Link
									href="/#calcolatore"
									className="btn-ghost-white px-7 py-3.5 text-sm"
								>
									Calcola la rata
								</Link>
								<Link
									href="/#richiedi"
									className="btn-cyan px-7 py-3.5 text-sm"
								>
									Richiedi ora
									<ArrowRight size={15} />
								</Link>
							</div>
						</div>
					</div>
				</div>

				{/* Griglia principale */}
				<div className="border-t border-white/8 py-12 sm:py-16">
					<div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
						{/* Col 1 — Brand */}
						<div>
							<div className="font-display mb-5 text-2xl font-bold tracking-tight text-white">
								MO<span className="text-secondary">NIVIA</span>
							</div>
							<p className="text-sm leading-relaxed text-slate-500">
								Soluzione fintech per la richiesta di prestiti online in Italia.
								Trasparente, digitale, guidato.
							</p>
							<div className="mt-6 flex gap-3">
								{[
									{ href: siteConfig.links.facebook, label: 'Facebook', Icon: Facebook },
									{ href: siteConfig.links.instagram, label: 'Instagram', Icon: Instagram },
								].map((social) => (
									<a
										key={social.label}
										href={social.href}
										target="_blank"
										rel="noopener noreferrer"
										aria-label={social.label}
										className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 transition-all duration-300 hover:-translate-y-0.5 hover:border-secondary/50 hover:text-secondary"
									>
										<social.Icon size={16} aria-hidden />
									</a>
								))}
							</div>
						</div>

						{/* Col 2 — Servizi */}
						<div>
							<h3 className="mb-5 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
								Servizi
							</h3>
							<ul className="space-y-3">
								{serviceLinks.map((link) => (
									<li key={link.name}>
										<Link
											href={link.href}
											prefetch={false}
											className="group flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-secondary"
										>
											<span
												className="h-px w-0 bg-secondary transition-all duration-300 group-hover:w-3"
												aria-hidden
											/>
											{link.name}
										</Link>
									</li>
								))}
							</ul>
						</div>

						{/* Col 3 — Azienda */}
						<div>
							<h3 className="mb-5 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
								Azienda
							</h3>
							<ul className="space-y-3">
								{companyLinks.map((link) => (
									<li key={link.name}>
										<Link
											href={link.href}
											prefetch={false}
											className="group flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-secondary"
										>
											<span
												className="h-px w-0 bg-secondary transition-all duration-300 group-hover:w-3"
												aria-hidden
											/>
											{link.name}
										</Link>
									</li>
								))}
							</ul>
						</div>

						{/* Col 4 — Contatti */}
						<div>
							<h3 className="mb-5 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
								Contattaci
							</h3>
							<ul className="space-y-4">
								<li>
									<a
										href={`tel:${siteConfig.contact.phone.link}`}
										className="group flex items-start gap-3 text-sm text-slate-400 transition-colors hover:text-secondary"
									>
										<Phone
											size={15}
											className="mt-0.5 shrink-0 text-secondary"
										/>
										{siteConfig.contact.phone.display}
									</a>
								</li>
								<li>
									<a
										href={`mailto:${siteConfig.contact.email}`}
										className="group flex items-start gap-3 text-sm text-slate-400 transition-colors hover:text-secondary"
									>
										<Mail
											size={15}
											className="mt-0.5 shrink-0 text-secondary"
										/>
										{siteConfig.contact.email}
									</a>
								</li>
								<li>
									<a
										href={mapsUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="group flex items-start gap-3 text-sm text-slate-400 transition-colors hover:text-secondary"
									>
										<MapPin
											size={15}
											className="mt-0.5 shrink-0 text-secondary"
										/>
										{siteConfig.contact.address}
										<span className="sr-only">(apre in una nuova finestra)</span>
									</a>
								</li>
							</ul>
						</div>
					</div>
				</div>

				{/* Wordmark géant en fond */}
				<div
					className="pointer-events-none relative select-none overflow-hidden"
					aria-hidden
				>
					<p className="font-display translate-y-[28%] text-center text-[clamp(4rem,14vw,13rem)] font-bold leading-none tracking-tight text-white/[0.04]">
						MONIVIA
					</p>
				</div>

				{/* Bottom bar */}
				<div className="relative border-t border-white/8 pt-8 pb-32 md:pb-8">
					<div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
						<p className="text-xs text-slate-500">
							© 2026 Monivia S.r.l. — P.IVA / C.F. 10984760583 — OAM n. A23741 — REA
							MI-2139056 — Cap. Soc. € 95.000 i.v.
						</p>
						<p className="text-[10px] text-slate-500">
							Ultimo aggiornamento: giugno 2026
						</p>
					</div>
					<p className="mt-4 text-[11px] leading-relaxed text-slate-500">
						Monivia S.r.l. iscritta all&apos;Albo degli Intermediari OAM con n. A23741. Sede
						legale: Via Savona, 15 — 20144 Milano (MI). Monivia opera in qualità di
						intermediario di finanza ai sensi dell&apos;art. 106 TUB. I servizi di prestito
						sono erogati in collaborazione con istituti di credito autorizzati. Messaggio
						pubblicitario con finalità promozionale. Per le condizioni contrattuali e i
						costi si rimanda ai fogli informativi disponibili in filiale e su questo
						sito. Il credito è soggetto all&apos;approvazione del finanziatore. Esempio
						rappresentativo: importo 10.000€, durata 60 mesi, TAN fisso 2%, TAEG indicativo
						3,18%, assicurazione inclusa, rata mensile 180,28€, totale dovuto 10.816,66€.
					</p>
				</div>
			</div>
		</footer>
	);
}
