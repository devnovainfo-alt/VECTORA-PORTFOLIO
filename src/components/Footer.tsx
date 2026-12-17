import { Mail, MapPin, Phone } from "lucide-react";
import { AGENCY_CONFIG } from "@/data/portfolio";
import { VectoraLogo } from "./VectoraLogo";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <VectoraLogo showSubtext />
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {AGENCY_CONFIG.tagline}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={AGENCY_CONFIG.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Vectora Digital"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--accent-cyan)]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={AGENCY_CONFIG.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Vectora Digital"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--accent-cyan)]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a
                href={AGENCY_CONFIG.socials.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok Vectora Digital"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--accent-cyan)]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Navigation
            </p>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <a href="#realisations" className="hover:text-[var(--accent-cyan)]">
                  Maquettes &amp; Carrousels
                </a>
              </li>
              <li>
                <a href="#reels" className="hover:text-[var(--accent-cyan)]">
                  Reels &amp; Vidéos Pro
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[var(--accent-cyan)]">
                  Nos 5 Pôles de Services
                </a>
              </li>
              <li>
                <a href="#packs" className="hover:text-[var(--accent-cyan)]">
                  Packs Clés en Main
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Coordonnées — Alger
            </p>
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0BD7F5]" aria-hidden="true" />
                <a
                  href={AGENCY_CONFIG.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--accent-cyan)]"
                >
                  {AGENCY_CONFIG.addressDetail}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#0BD7F5]" aria-hidden="true" />
                <a href={AGENCY_CONFIG.phoneHref} className="hover:text-[var(--accent-cyan)]">
                  {AGENCY_CONFIG.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#0BD7F5]" aria-hidden="true" />
                <a
                  href={`mailto:${AGENCY_CONFIG.email}`}
                  className="hover:text-[var(--accent-cyan)]"
                >
                  {AGENCY_CONFIG.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {AGENCY_CONFIG.brandName} — Alger,
            Algérie. Tous droits réservés.
          </p>
          <p>
            Paiements compatibles : CIB • Edahabia • BaridiMob • Virement
          </p>
        </div>
      </div>
    </footer>
  );
}
