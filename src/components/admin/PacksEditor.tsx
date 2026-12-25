"use client";

import { Plus, Trash2 } from "lucide-react";
import type { PricingPack } from "@/data/portfolio";

interface PacksEditorProps {
  packs: PricingPack[];
  footnote: string;
  onPacksChange: (packs: PricingPack[]) => void;
  onFootnoteChange: (footnote: string) => void;
}

export function PacksEditor({
  packs,
  footnote,
  onPacksChange,
  onFootnoteChange,
}: PacksEditorProps) {
  const updatePack = (id: string, patch: Partial<PricingPack>) => {
    onPacksChange(
      packs.map((pack) => (pack.id === id ? { ...pack, ...patch } : pack))
    );
  };

  const addPack = () => {
    const id = `pack-${Date.now()}`;
    onPacksChange([
      ...packs,
      {
        id,
        name: "Nouveau pack",
        monthlyPrice: 0,
        tagline: "À définir",
        viewsGuarantee: "Vues à définir",
        features: ["Nouvelle prestation"],
      },
    ]);
  };

  const removePack = (id: string) => {
    const target = packs.find((pack) => pack.id === id);
    if (!target) return;
    if (packs.length <= 1) return;
    if (!window.confirm(`Supprimer le pack "${target.name}" ?`)) return;
    onPacksChange(packs.filter((pack) => pack.id !== id));
  };

  return (
    <div className="space-y-6">
      <section className="glass-card space-y-4 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
              Packs marketing
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Modifiez les noms, prix, vues, prestations et la remarque affichée
              sous la grille tarifaire.
            </p>
          </div>
          <button
            type="button"
            onClick={addPack}
            className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-white px-3 py-2 text-sm font-medium hover:bg-[var(--surface-muted)]"
          >
            <Plus className="h-4 w-4" />
            Ajouter un pack
          </button>
        </div>

        <label className="block text-sm font-medium text-[var(--text-secondary)]">
          <span className="mb-1.5 block">Remarque sous les packs</span>
          <textarea
            className="vectora-input min-h-[80px] w-full rounded-xl px-3 py-2 text-sm"
            value={footnote}
            onChange={(e) => onFootnoteChange(e.target.value)}
          />
        </label>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {packs.map((pack) => (
          <section
            key={pack.id}
            className="glass-card space-y-4 rounded-2xl p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-[family-name:var(--font-heading)] text-base font-semibold">
                {pack.name || "Pack sans nom"}
              </h3>
              <button
                type="button"
                disabled={packs.length <= 1}
                onClick={() => removePack(pack.id)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-red-600 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Supprimer
              </button>
            </div>

            <label className="block text-sm font-medium text-[var(--text-secondary)]">
              <span className="mb-1.5 block">Nom</span>
              <input
                className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                value={pack.name}
                onChange={(e) => updatePack(pack.id, { name: e.target.value })}
              />
            </label>

            <label className="block text-sm font-medium text-[var(--text-secondary)]">
              <span className="mb-1.5 block">Accroche</span>
              <input
                className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                value={pack.tagline}
                onChange={(e) =>
                  updatePack(pack.id, { tagline: e.target.value })
                }
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <label className="block text-sm font-medium text-[var(--text-secondary)]">
                <span className="mb-1.5 block">Prix mensuel (DA)</span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                  value={Number.isFinite(pack.monthlyPrice) ? pack.monthlyPrice : 0}
                  onChange={(e) =>
                    updatePack(pack.id, {
                      monthlyPrice: Number(e.target.value),
                    })
                  }
                />
              </label>
              <label className="block text-sm font-medium text-[var(--text-secondary)]">
                <span className="mb-1.5 block">Vues</span>
                <input
                  className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                  value={pack.viewsGuarantee}
                  onChange={(e) =>
                    updatePack(pack.id, { viewsGuarantee: e.target.value })
                  }
                />
              </label>
            </div>

            <label className="block text-sm font-medium text-[var(--text-secondary)]">
              <span className="mb-1.5 block">Prestations (une par ligne)</span>
              <textarea
                className="vectora-input min-h-[160px] w-full rounded-xl px-3 py-2 text-sm"
                value={pack.features.join("\n")}
                onChange={(e) =>
                  updatePack(pack.id, {
                    features: e.target.value.split("\n"),
                  })
                }
              />
            </label>

            <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)]">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#0075FF]"
                checked={Boolean(pack.popular)}
                onChange={(e) =>
                  updatePack(pack.id, { popular: e.target.checked })
                }
              />
              Mettre en avant (Populaire)
            </label>

            <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)]">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#0075FF]"
                checked={Boolean(pack.websiteIncluded)}
                onChange={(e) =>
                  updatePack(pack.id, { websiteIncluded: e.target.checked })
                }
              />
              Site web professionnel inclus
            </label>
          </section>
        ))}
      </div>
    </div>
  );
}
