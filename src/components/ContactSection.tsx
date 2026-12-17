"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { AGENCY_CONFIG, PORTFOLIO_SECTORS } from "@/data/portfolio";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface ContactSectionProps {
  prefilledSelection: string;
  message: string;
  onMessageChange: (value: string) => void;
  onClearSelection: () => void;
}

export function ContactSection({
  prefilledSelection,
  message,
  onMessageChange,
  onClearSelection,
}: ContactSectionProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [sector, setSector] = useState("Cabinet médical");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    setSubmitted(true);
  };

  const compiledWhatsApp = buildWhatsAppUrl(
    [
      `Bonjour ${AGENCY_CONFIG.brandName},`,
      `Nom / Entreprise : ${fullName || "Prospect"}`,
      `Téléphone : ${phone || "Non renseigné"}`,
      email ? `Email : ${email}` : null,
      `Secteur : ${sector}`,
      message ? `Détails :\n${message}` : null,
    ]
      .filter(Boolean)
      .join("\n")
  );

  return (
    <section
      id="contact"
      className="relative py-16 sm:py-24 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Coordinates & Direct WhatsApp */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent-cyan)]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Prendre Rendez-Vous</span>
              </span>
              <h2 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Lançons Votre{" "}
                <span className="vectora-gradient-text">Prochaine Campagne</span>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)]">
                Rencontrons-nous dans nos bureaux à Alger ou en visioconférence
                pour auditer votre présence actuelle et planifier votre
                tournage ou refonte.
              </p>
            </div>

            <div className="space-y-3">
              <a
                href={AGENCY_CONFIG.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card flex items-start gap-4 rounded-2xl p-4 transition hover:border-[var(--border-strong)]"
              >
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#02C5FB]/15 text-[#008FD4]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Adresse Agence
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                    {AGENCY_CONFIG.addressDetail}
                  </p>
                </div>
              </a>

              <a
                href={AGENCY_CONFIG.phoneHref}
                className="glass-card flex items-start gap-4 rounded-2xl p-4 transition hover:border-[var(--border-strong)]"
              >
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0340F3]/12 text-[#0340F3]">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Téléphone Direct
                  </p>
                  <p className="mt-0.5 font-[family-name:var(--font-mono)] text-sm font-bold text-[var(--text-primary)]">
                    {AGENCY_CONFIG.phoneDisplay}
                  </p>
                </div>
              </a>

              <a
                href={`mailto:${AGENCY_CONFIG.email}`}
                className="glass-card flex items-start gap-4 rounded-2xl p-4 transition hover:border-[var(--border-strong)]"
              >
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#8805FF]/12 text-[#8805FF]">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Email Commercial
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                    {AGENCY_CONFIG.email}
                  </p>
                </div>
              </a>

              <div className="glass-card flex items-start gap-4 rounded-2xl p-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Horaires d&apos;ouverture
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                    {AGENCY_CONFIG.hours}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <div className="glass-card rounded-3xl p-6 sm:p-8">
              {prefilledSelection && (
                <div className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-[#0340F3]/35 bg-[#0340F3]/8 p-4">
                  <div className="text-xs">
                    <p className="font-bold uppercase tracking-wider text-[var(--accent-cyan)]">
                      Sélection attachée à votre demande
                    </p>
                    <p className="mt-1 whitespace-pre-line font-medium text-[var(--text-primary)]">
                      {prefilledSelection}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClearSelection}
                    className="shrink-0 text-xs font-semibold text-[var(--text-secondary)] hover:underline cursor-pointer"
                  >
                    Retirer
                  </button>
                </div>
              )}

              {submitted ? (
                <div className="py-8 text-center">
                  <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600">
                    <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-bold text-[var(--text-primary)]">
                    Demande préparée avec succès
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                    Pour un traitement immédiat avec notre équipe à Alger,
                    transférez ce récapitulatif directement sur notre WhatsApp
                    Business :
                  </p>
                  <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                    <a
                      href={compiledWhatsApp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl vectora-gradient-bg px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0075FF]/30"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Ouvrir dans WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[var(--border-subtle)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
                    >
                      Modifier la demande
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]"
                      >
                        Nom complet / Entreprise *
                      </label>
                      <span
                        id="name-hint"
                        className="mt-0.5 block text-[11px] text-[var(--text-muted)]"
                      >
                        Ex : Dr. Karim Benali — Clinique Aura
                      </span>
                      <input
                        id="contact-name"
                        name="fullName"
                        type="text"
                        required
                        minLength={2}
                        autoComplete="name"
                        aria-describedby="name-hint"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Votre nom ou enseigne"
                        className="vectora-input mt-1.5 min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm"
                      />
                      <p className="field-error-msg mt-1.5 items-center gap-1.5 text-xs text-red-600">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Veuillez renseigner votre nom (min. 2 caractères).</span>
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]"
                      >
                        Téléphone / WhatsApp *
                      </label>
                      <span
                        id="phone-hint"
                        className="mt-0.5 block text-[11px] text-[var(--text-muted)]"
                      >
                        Format : 05 50 00 00 00 ou +213...
                      </span>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        required
                        minLength={9}
                        autoComplete="tel"
                        aria-describedby="phone-hint"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+213 5XX XX XX XX"
                        className="vectora-input mt-1.5 min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm"
                      />
                      <p className="field-error-msg mt-1.5 items-center gap-1.5 text-xs text-red-600">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Veuillez indiquer un numéro de téléphone valide.</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]"
                      >
                        Email professionnel
                      </label>
                      <span
                        id="email-hint"
                        className="mt-0.5 block text-[11px] text-[var(--text-muted)]"
                      >
                        Format : vous@entreprise.dz
                      </span>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        aria-describedby="email-hint"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="contact@entreprise.dz"
                        className="vectora-input mt-1.5 min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm"
                      />
                      <p className="field-error-msg mt-1.5 items-center gap-1.5 text-xs text-red-600">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Saisissez une adresse email valide (ex: nom@domaine.dz).</span>
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-sector"
                        className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]"
                      >
                        Secteur d&apos;activité
                      </label>
                      <span
                        id="sector-hint"
                        className="mt-0.5 block text-[11px] text-[var(--text-muted)]"
                      >
                        Nous adaptons nos références à votre métier
                      </span>
                      <select
                        id="contact-sector"
                        name="sector"
                        aria-describedby="sector-hint"
                        value={sector}
                        onChange={(e) => setSector(e.target.value)}
                        className="vectora-input mt-1.5 min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm cursor-pointer"
                      >
                        {PORTFOLIO_SECTORS.filter((s) => s !== "Tous").map(
                          (sec) => (
                            <option
                              key={sec}
                              value={sec}
                              className="bg-white text-[#080E23]"
                            >
                              {sec}
                            </option>
                          )
                        )}
                        <option value="Autre secteur" className="bg-white text-[#080E23]">
                          Autre secteur
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]"
                    >
                      Votre besoin ou objectif *
                    </label>
                    <span
                      id="msg-hint"
                      className="mt-0.5 block text-[11px] text-[var(--text-muted)]"
                    >
                      Pack souhaité, besoin en Reels, site web ou prise de RDV
                    </span>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      minLength={10}
                      rows={4}
                      aria-describedby="msg-hint"
                      value={message}
                      onChange={(e) => onMessageChange(e.target.value)}
                      placeholder="Décrivez brièvement votre activité et vos objectifs de visibilité..."
                      className="vectora-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm"
                    />
                    <p className="field-error-msg mt-1.5 items-center gap-1.5 text-xs text-red-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Décrivez votre besoin en quelques mots (min. 10 caractères).</span>
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                    <button
                      type="submit"
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl vectora-gradient-bg px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#0340F3]/25 transition hover:opacity-95 cursor-pointer"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Valider ma demande de RDV</span>
                    </button>

                    <a
                      href={compiledWhatsApp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-5 py-3.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
                    >
                      <MessageCircle
                        className="h-4 w-4 text-[#0BD7F5]"
                        aria-hidden="true"
                      />
                      <span>Direct WhatsApp</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp Quick-Action Button */}
      <a
        href={buildWhatsAppUrl(
          `Bonjour ${AGENCY_CONFIG.brandName}, je consulte votre portfolio et j'aimerais échanger sur un projet.`
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Discuter directement sur WhatsApp"
        className="fixed bottom-5 right-5 z-30 inline-flex h-14 items-center gap-2.5 rounded-full vectora-gradient-bg px-5 text-sm font-semibold text-white shadow-2xl shadow-[#0340F3]/35 transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0340F3]"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">WhatsApp Direct</span>
      </a>
    </section>
  );
}
