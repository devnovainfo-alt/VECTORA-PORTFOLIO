import {
  Check,
  Code2,
  Megaphone,
  Palette,
  Share2,
  Sparkles,
  Video,
} from "lucide-react";
import { SERVICE_PILLARS, type ServicePillar } from "@/data/portfolio";

function ServiceIcon({ iconName }: { iconName: ServicePillar["iconName"] }) {
  switch (iconName) {
    case "share2":
      return <Share2 className="h-5 w-5" aria-hidden="true" />;
    case "video":
      return <Video className="h-5 w-5" aria-hidden="true" />;
    case "code":
      return <Code2 className="h-5 w-5" aria-hidden="true" />;
    case "megaphone":
      return <Megaphone className="h-5 w-5" aria-hidden="true" />;
    case "palette":
      return <Palette className="h-5 w-5" aria-hidden="true" />;
  }
}

export function ServicesSection() {
  return (
    <section
      id="services"
      className="relative py-16 sm:py-24 border-t border-[var(--border-subtle)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent-cyan)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Expertise 360°</span>
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Nos 5 Pôles de{" "}
            <span className="vectora-gradient-text">Services Intégrés</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)]">
            Un seul partenaire à Alger pour concevoir votre identité, tourner
            vos vidéos cinéma, développer votre plateforme web et piloter vos
            campagnes d&apos;acquisition.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
          {SERVICE_PILLARS.map((service, idx) => {
            // Top 2 cards span 3 cols each on desktop; bottom 3 cards span 2 cols each
            const spanClass = idx < 2 ? "lg:col-span-3" : "lg:col-span-2";
            return (
              <article
                key={service.id}
                className={`glass-card flex flex-col justify-between rounded-3xl p-6 transition duration-200 hover:-translate-y-1 hover:border-[var(--border-strong)] ${spanClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl vectora-gradient-bg text-white shadow-lg shadow-[#0340F3]/25">
                      <ServiceIcon iconName={service.iconName} />
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-2xl font-bold text-[var(--text-muted)]/60">
                      {service.number}
                    </span>
                  </div>

                  <h3 className="mt-5 font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--text-primary)]">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[var(--accent-cyan)]">
                    {service.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {service.description}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#0340F3]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-4">
                  {service.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
