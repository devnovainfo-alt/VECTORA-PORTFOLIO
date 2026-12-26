"use client";

import {
  Clapperboard,
  ImagePlus,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Package,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PacksEditor } from "@/components/admin/PacksEditor";
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_SECTORS,
  PRICING_PACKS,
  PRICING_PACKS_FOOTNOTE,
  REEL_FORMATS,
  type PortfolioItem,
  type PortfolioSlide,
  type PricingPack,
  type ReelItem,
  type ReelVideoSourceType,
} from "@/data/portfolio";

type TabId = "reels" | "portfolio" | "packs";

type LinkKind =
  | "youtube"
  | "drive-folder"
  | "drive-file"
  | "local"
  | "instagram";

interface EditableContent {
  portfolioItems: PortfolioItem[];
  reelItems: ReelItem[];
  pricingPacks: PricingPack[];
  pricingPacksFootnote: string;
}

function clonePacks(packs: PricingPack[]): PricingPack[] {
  return packs.map((pack) => ({
    ...pack,
    features: [...pack.features],
  }));
}

function defaultEditablePacks(): Pick<
  EditableContent,
  "pricingPacks" | "pricingPacksFootnote"
> {
  return {
    pricingPacks: clonePacks(PRICING_PACKS),
    pricingPacksFootnote: PRICING_PACKS_FOOTNOTE,
  };
}

interface StorageStatus {
  contentStorage: "database" | "source" | "unconfigured";
  uploadStorage: "blob" | "database" | "local" | "unconfigured";
}

const LINK_KIND_LABELS: Record<LinkKind, string> = {
  youtube: "YouTube",
  "drive-folder": "Drive (dossier)",
  "drive-file": "Drive (fichier)",
  local: "Fichier local (public/)",
  instagram: "Instagram",
};

function detectLinkKind(reel: ReelItem): LinkKind {
  if (reel.videoType === "youtube") return "youtube";
  if (reel.videoType === "instagram") return "instagram";
  if (reel.videoType === "local") return "local";
  if (/\/drive\/folders\//.test(reel.videoUrl)) return "drive-folder";
  return "drive-file";
}

function applyLinkKind(kind: LinkKind, url: string): Pick<
  ReelItem,
  "videoType" | "videoUrl"
> {
  const videoType: ReelVideoSourceType =
    kind === "drive-folder" || kind === "drive-file" ? "drive" : kind;
  return { videoType, videoUrl: url };
}

function linkPlaceholder(kind: LinkKind): string {
  switch (kind) {
    case "youtube":
      return "https://youtu.be/… ou https://www.youtube.com/watch?v=…";
    case "drive-folder":
      return "https://drive.google.com/drive/folders/…";
    case "drive-file":
      return "https://drive.google.com/file/d/…/view";
    case "local":
      return "/reels/mon-video.mp4";
    case "instagram":
      return "https://www.instagram.com/reel/…";
  }
}

async function readJsonResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    const snippet = text.replace(/\s+/g, " ").trim().slice(0, 180);
    if (res.status === 413) {
      throw new Error(
        "Fichier ou contenu trop volumineux pour le serveur. Réduisez la taille des images puis réessayez."
      );
    }
    throw new Error(snippet || `Erreur serveur (${res.status})`);
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") resolve(result);
      else reject(new Error("Lecture du fichier impossible"));
    };
    reader.onerror = () => reject(new Error("Lecture du fichier impossible"));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Impossible de lire l'image"));
    img.src = src;
  });
}

async function fileToOptimizedDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) return readFileAsDataUrl(file);
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    return readFileAsDataUrl(file);
  }

  const dataUrl = await readFileAsDataUrl(file);
  try {
    const img = await loadImage(dataUrl);
    const maxDim = 1280;
    let { width, height } = img;
    const scale = Math.min(1, maxDim / Math.max(width, height));
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return dataUrl;
    ctx.drawImage(img, 0, 0, width, height);

    const preferred = file.type === "image/png" ? "image/webp" : "image/jpeg";
    const quality = 0.78;
    let out = canvas.toDataURL(preferred, quality);
    if (!out.startsWith("data:" + preferred)) {
      out = canvas.toDataURL("image/jpeg", quality);
    }
    // If still heavy, reduce quality/size to keep content.json payload manageable.
    if (out.length > 450000) {
      out = canvas.toDataURL("image/jpeg", 0.68);
    }
    if (out.length > 450000) {
      const smallCanvas = document.createElement("canvas");
      const s = Math.min(1, 960 / Math.max(width, height));
      smallCanvas.width = Math.max(1, Math.round(width * s));
      smallCanvas.height = Math.max(1, Math.round(height * s));
      const sctx = smallCanvas.getContext("2d");
      if (sctx) {
        sctx.drawImage(img, 0, 0, smallCanvas.width, smallCanvas.height);
        out = smallCanvas.toDataURL("image/jpeg", 0.68);
      }
    }
    return out.length < dataUrl.length * 0.98 ? out : dataUrl;
  } catch {
    return dataUrl;
  }
}

async function fileFromOptimizedImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  const optimized = await fileToOptimizedDataUrl(file);
  if (!optimized.startsWith("data:")) return file;
  const res = await fetch(optimized);
  const blob = await res.blob();
  const ext =
    blob.type === "image/webp"
      ? ".webp"
      : blob.type === "image/png"
        ? ".png"
        : ".jpg";
  const base = file.name.replace(/\.[^.]+$/, "") || "image";
  return new File([blob], `${base}${ext}`, { type: blob.type || file.type });
}

async function uploadFile(
  file: File,
  itemId: string,
  kind: "cover" | "slide" | "misc"
): Promise<{ path: string; warning?: string }> {
  // Compress images before upload, then store the file outside content JSON
  // (Blob, Neon media table, or public/uploads) so any number of items can be saved.
  const payload = file.type.startsWith("image/")
    ? await fileFromOptimizedImage(file)
    : file;
  const form = new FormData();
  form.append("file", payload);
  form.append("itemId", itemId);
  form.append("kind", kind);
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  const data = await readJsonResponse<{
    path?: string;
    error?: string;
    warning?: string;
  }>(res);

  if (res.ok && data.path) {
    return { path: data.path, warning: data.warning };
  }
  throw new Error(data.error || "Échec de l'upload");
}
export function AdminDashboard() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<TabId>("reels");
  const [content, setContent] = useState<EditableContent | null>(null);
  const [selectedReelId, setSelectedReelId] = useState<string | null>(null);
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<string | null>(
    null
  );
  const [loadingContent, setLoadingContent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [mediaDirty, setMediaDirty] = useState(false);
  const [storageStatus, setStorageStatus] = useState<StorageStatus | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadContent = useCallback(async () => {
    setLoadingContent(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/content?ts=${Date.now()}`, {
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" },
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = await readJsonResponse<
        EditableContent & { error?: string; storage?: StorageStatus }
      >(res);
      if (data.storage) setStorageStatus(data.storage);
      if (!res.ok) throw new Error(data.error || "Chargement impossible");
      const fallbackPacks = defaultEditablePacks();
      setContent({
        portfolioItems: data.portfolioItems,
        reelItems: data.reelItems,
        pricingPacks:
          Array.isArray(data.pricingPacks) && data.pricingPacks.length > 0
            ? clonePacks(data.pricingPacks)
            : fallbackPacks.pricingPacks,
        pricingPacksFootnote:
          typeof data.pricingPacksFootnote === "string" &&
          data.pricingPacksFootnote.trim()
            ? data.pricingPacksFootnote
            : fallbackPacks.pricingPacksFootnote,
      });
      setHasUnsavedChanges(false);
      setMediaDirty(false);
      setSelectedReelId((prev) => prev ?? data.reelItems[0]?.id ?? null);
      setSelectedPortfolioId(
        (prev) => prev ?? data.portfolioItems[0]?.id ?? null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de chargement");
    } finally {
      setLoadingContent(false);
    }
  }, []);

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedChanges]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/auth");
        const data = await readJsonResponse<{ authenticated?: boolean }>(res);
        if (cancelled) return;
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) await loadContent();
      } catch {
        if (!cancelled) setAuthenticated(false);
      } finally {
        if (!cancelled) setAuthChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadContent]);

  const selectedReel = useMemo(
    () => content?.reelItems.find((r) => r.id === selectedReelId) ?? null,
    [content, selectedReelId]
  );

  const selectedPortfolio = useMemo(
    () =>
      content?.portfolioItems.find((p) => p.id === selectedPortfolioId) ?? null,
    [content, selectedPortfolioId]
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await readJsonResponse<{ error?: string; persistedTo?: string }>(res);
      if (!res.ok) {
        setAuthError(data.error || "Connexion refusée");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await loadContent();
    } catch {
      setAuthError("Impossible de se connecter");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setContent(null);
  };

  const updateReel = (id: string, patch: Partial<ReelItem>) => {
    setContent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        reelItems: prev.reelItems.map((reel) =>
          reel.id === id ? { ...reel, ...patch } : reel
        ),
      };
    });
    setHasUnsavedChanges(true);
    setMediaDirty(true);
    setStatus(null);
  };

  const updatePortfolio = (id: string, patch: Partial<PortfolioItem>) => {
    setContent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        portfolioItems: prev.portfolioItems.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      };
    });
    setHasUnsavedChanges(true);
    setMediaDirty(true);
    setStatus(null);
  };

  const updateSlide = (
    itemId: string,
    slideId: string,
    patch: Partial<PortfolioSlide>
  ) => {
    setContent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        portfolioItems: prev.portfolioItems.map((item) => {
          if (item.id !== itemId) return item;
          return {
            ...item,
            slides: item.slides.map((slide) =>
              slide.id === slideId ? { ...slide, ...patch } : slide
            ),
          };
        }),
      };
    });
    setHasUnsavedChanges(true);
    setMediaDirty(true);
    setStatus(null);
  };

  const addSlide = (itemId: string, image = "") => {
    const slide: PortfolioSlide = {
      id: `${itemId}-slide-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      image,
      title: "Nouvelle slide",
      caption: "",
    };
    setContent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        portfolioItems: prev.portfolioItems.map((item) =>
          item.id === itemId
            ? { ...item, slides: [...item.slides, slide] }
            : item
        ),
      };
    });
    setHasUnsavedChanges(true);
    setMediaDirty(true);
  };

  const removeSlide = (itemId: string, slideId: string) => {
    setContent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        portfolioItems: prev.portfolioItems.map((item) => {
          if (item.id !== itemId) return item;
          if (item.slides.length <= 1) return item;
          return {
            ...item,
            slides: item.slides.filter((s) => s.id !== slideId),
          };
        }),
      };
    });
    setHasUnsavedChanges(true);
    setMediaDirty(true);
  };

  const addReel = () => {
    const id = `reel-${Date.now()}`;
    const reel: ReelItem = {
      id,
      title: "Nouveau reel",
      client: "Client",
      sector: "Restaurant",
      format: "Reels 9:16",
      duration: "0:30",
      viewsBadge: "Nouveau",
      resultMetric: "À définir",
      objective: "Décrivez l'objectif de cette vidéo.",
      equipment: "Tournage mobile 4K",
      poster: "/reels/posters/default.svg",
      videoType: "drive",
      videoUrl: "",
    };
    setContent((prev) => {
      if (!prev) return prev;
      return { ...prev, reelItems: [reel, ...prev.reelItems] };
    });
    setSelectedReelId(id);
    setHasUnsavedChanges(true);
    setMediaDirty(true);
    setStatus("Nouveau reel ajouté (pensez à Enregistrer).");
  };

  const deleteReel = (id: string) => {
    const target = content?.reelItems.find((r) => r.id === id);
    if (!target) return;
    if (!window.confirm(`Supprimer le reel "${target.title}" ?`)) return;
    setContent((prev) => {
      if (!prev) return prev;
      const next = prev.reelItems.filter((r) => r.id !== id);
      return { ...prev, reelItems: next };
    });
    setSelectedReelId((prev) => {
      if (prev !== id) return prev;
      const remaining = (content?.reelItems || []).filter((r) => r.id !== id);
      return remaining[0]?.id ?? null;
    });
    setHasUnsavedChanges(true);
    setMediaDirty(true);
    setStatus("Reel supprimé (pensez à Enregistrer).");
  };

  const addPortfolioItem = () => {
    const id = `portfolio-${Date.now()}`;
    const item: PortfolioItem = {
      id,
      title: "Nouveau carrousel / maquette",
      client: "Client",
      category: "Carrousels Réseaux Sociaux",
      sector: "Restaurant",
      objective: "Décrivez l'objectif de ce projet.",
      resultBadge: "Nouveau",
      deliverables: ["À définir"],
      aspectRatio: "4/5",
      slides: [
        {
          id: `${id}-slide-1`,
          image: "",
          title: "Slide 1",
          caption: "",
        },
      ],
    };
    setContent((prev) => {
      if (!prev) return prev;
      return { ...prev, portfolioItems: [item, ...prev.portfolioItems] };
    });
    setSelectedPortfolioId(id);
    setHasUnsavedChanges(true);
    setMediaDirty(true);
    setStatus("Nouveau projet ajouté (pensez à Enregistrer).");
  };

  const deletePortfolioItem = (id: string) => {
    const target = content?.portfolioItems.find((p) => p.id === id);
    if (!target) return;
    if (!window.confirm(`Supprimer le projet "${target.title}" ?`)) return;
    setContent((prev) => {
      if (!prev) return prev;
      const next = prev.portfolioItems.filter((p) => p.id !== id);
      return { ...prev, portfolioItems: next };
    });
    setSelectedPortfolioId((prev) => {
      if (prev !== id) return prev;
      const remaining = (content?.portfolioItems || []).filter((p) => p.id !== id);
      return remaining[0]?.id ?? null;
    });
    setHasUnsavedChanges(true);
    setMediaDirty(true);
    setStatus("Projet supprimé (pensez à Enregistrer).");
  };

  const updatePacks = (pricingPacks: PricingPack[]) => {
    setContent((prev) => (prev ? { ...prev, pricingPacks } : prev));
    setHasUnsavedChanges(true);
    setStatus(null);
  };

  const updatePacksFootnote = (pricingPacksFootnote: string) => {
    setContent((prev) => (prev ? { ...prev, pricingPacksFootnote } : prev));
    setHasUnsavedChanges(true);
    setStatus(null);
  };

  const handleSave = async () => {
    if (!content) return;
    setSaving(true);
    setError(null);
    setStatus(null);
    try {
      const packsPayload = {
        pricingPacks: content.pricingPacks.map((pack) => ({
          ...pack,
          features: pack.features.map((feature) => feature.trim()).filter(Boolean),
        })),
        pricingPacksFootnote: content.pricingPacksFootnote,
      };

      const savePayload = async (payload: unknown) => {
        const res = await fetch("/api/admin/content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await readJsonResponse<{
          error?: string;
          persistedTo?: "database" | "source";
          updatedAt?: number;
          storage?: StorageStatus;
        }>(res);
        if (data.storage) setStorageStatus(data.storage);
        if (!res.ok) throw new Error(data.error || "Enregistrement impossible");
        return data;
      };

      // Save packs first with a small payload so live image JSON cannot block pack edits.
      let data = await savePayload(packsPayload);
      if (mediaDirty) {
        data = await savePayload({
          portfolioItems: content.portfolioItems,
          reelItems: content.reelItems,
          ...packsPayload,
        });
      }
      const syncStamp = String(data.updatedAt ?? Date.now());
      setContent((prev) =>
        prev
          ? {
              ...prev,
              pricingPacks: packsPayload.pricingPacks,
              pricingPacksFootnote: packsPayload.pricingPacksFootnote,
            }
          : prev
      );
      setHasUnsavedChanges(false);
      setMediaDirty(false);
      try {
        localStorage.removeItem("vectora_content_override");
        localStorage.setItem("vectora_content_updated_at", syncStamp);
      } catch {
        // ignore storage errors
      }
      try {
        if (typeof BroadcastChannel !== "undefined") {
          const channel = new BroadcastChannel("vectora_content_sync");
          channel.postMessage({ type: "CONTENT_UPDATED", ts: syncStamp });
          channel.close();
        }
      } catch {
        // ignore BroadcastChannel errors
      }
      setStatus(
        data.persistedTo === "database"
          ? "Enregistré dans la base Neon Postgres et synchronisé avec la page d’accueil."
          : "Enregistré localement dans content.json et synchronisé avec la page d’accueil."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d’enregistrement");
    } finally {
      setSaving(false);
    }
  };

  const handleCoverUpload = async (file: File) => {
    if (!selectedReel) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded = await uploadFile(file, selectedReel.id, "cover");
      updateReel(selectedReel.id, { poster: uploaded.path });
      setStatus(
        uploaded.warning
          ? `Cover importée (${uploaded.warning}) — pensez à Enregistrer.`
          : `Cover importée — pensez à Enregistrer.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload cover échoué");
    } finally {
      setUploading(false);
    }
  };

  const handleSlideUpload = async (slideId: string, file: File) => {
    if (!selectedPortfolio) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded = await uploadFile(file, selectedPortfolio.id, "slide");
      updateSlide(selectedPortfolio.id, slideId, { image: uploaded.path });
      setStatus(
        uploaded.warning
          ? `Image importée (${uploaded.warning}) — pensez à Enregistrer.`
          : `Image importée — pensez à Enregistrer.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload image échoué");
    } finally {
      setUploading(false);
    }
  };

  const handleMultiSlideUpload = async (files: File[]) => {
    if (!selectedPortfolio || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of files) {
        const uploaded = await uploadFile(file, selectedPortfolio.id, "slide");
        addSlide(selectedPortfolio.id, uploaded.path);
      }
      setStatus(
        `${files.length} slide${files.length > 1 ? "s" : ""} ajoutée${
          files.length > 1 ? "s" : ""
        } — pensez à Enregistrer.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload des slides échoué");
    } finally {
      setUploading(false);
    }
  };

  const handleBulkPortfolioUpload = async (files: File[]) => {
    if (files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const created: PortfolioItem[] = [];
      for (const file of files) {
        const id = `portfolio-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}`;
        const uploaded = await uploadFile(file, id, "slide");
        const title =
          file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() ||
          "Nouvelle maquette";
        created.push({
          id,
          title,
          client: "Client",
          category: "Maquettes Web & Mobile (UI/UX Figma)",
          sector: "Restaurant",
          objective: "Décrivez l'objectif de ce projet.",
          resultBadge: "Nouveau",
          deliverables: ["À définir"],
          aspectRatio: "4/5",
          slides: [
            {
              id: `${id}-slide-1`,
              image: uploaded.path,
              title,
              caption: "",
            },
          ],
        });
      }
      setContent((prev) => {
        if (!prev) return prev;
        return { ...prev, portfolioItems: [...created, ...prev.portfolioItems] };
      });
      setSelectedPortfolioId(created[0]?.id ?? null);
      setHasUnsavedChanges(true);
      setStatus(
        `${created.length} maquette${created.length > 1 ? "s" : ""} ajoutée${
          created.length > 1 ? "s" : ""
        } — pensez à Enregistrer.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Import des maquettes échoué"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleReelVideoUpload = async (file: File) => {
    if (!selectedReel) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded = await uploadFile(file, selectedReel.id, "misc");
      updateReel(selectedReel.id, {
        videoType: "local",
        videoUrl: uploaded.path,
      });
      setStatus(
        uploaded.warning
          ? `Vidéo importée (${uploaded.warning}) — pensez à Enregistrer.`
          : `Vidéo importée — pensez à Enregistrer.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload vidéo échoué");
    } finally {
      setUploading(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 text-[var(--text-secondary)]">
        <Loader2 className="h-5 w-5 animate-spin" />
        Chargement…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
        <div className="glass-card rounded-2xl p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl vectora-gradient-bg text-white">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-[family-name:var(--font-heading)] text-xl font-bold">
                Admin Vectora
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Connexion locale au tableau de bord
              </p>
            </div>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block text-sm font-medium">
              Mot de passe
              <input
                type="password"
                className="vectora-input mt-1.5 w-full rounded-xl px-3 py-2.5 text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                required
              />
            </label>
            {authError && (
              <p className="text-sm text-red-600" role="alert">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authLoading}
              className="vectora-gradient-bg inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {authLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              Se connecter
            </button>
          </form>
          <p className="mt-4 text-xs text-[var(--text-muted)]">
            Variable d’environnement :{" "}
            <code className="font-[family-name:var(--font-mono)]">
              ADMIN_PASSWORD
            </code>{" "}
            (défaut local : <code>vectora</code>).
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-sm text-[var(--accent-blue)] hover:underline"
          >
            ← Retour au site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${
        tab === "packs" ? "pb-28 lg:pb-16" : "pb-16"
      }`}
    >
      <header className="glass-nav sticky top-0 z-20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent-cyan)]">
              Tableau de bord
            </p>
            <h1 className="font-[family-name:var(--font-heading)] text-lg font-bold sm:text-xl">
              Édition contenu{" "}
              <span className="vectora-gradient-text">Vectora</span>
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
            >
              Voir le site
            </Link>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !content}
              className="vectora-gradient-bg inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {hasUnsavedChanges ? "Enregistrer *" : "Enregistrer"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
            >
              <LogOut className="h-4 w-4" />
              Quitter
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {storageStatus && (
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-1 font-medium ${
                storageStatus.contentStorage === "database"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : storageStatus.contentStorage === "unconfigured"
                    ? "border-amber-300 bg-amber-50 text-amber-800"
                    : "border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-secondary)]"
              }`}
            >
              {storageStatus.contentStorage === "database"
                ? "Base : Neon Postgres connectée"
                : storageStatus.contentStorage === "unconfigured"
                  ? "Base non configurée (ajoutez DATABASE_URL sur Vercel)"
                  : "Stockage : content.json (local)"}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-1 font-medium ${
                storageStatus.uploadStorage === "blob" ||
                storageStatus.uploadStorage === "database"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : storageStatus.uploadStorage === "unconfigured"
                    ? "border-amber-300 bg-amber-50 text-amber-800"
                    : "border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--text-secondary)]"
              }`}
            >
              {storageStatus.uploadStorage === "blob"
                ? "Médias : Vercel Blob connecté"
                : storageStatus.uploadStorage === "database"
                  ? "Médias : stockés dans Neon (illimité)"
                  : storageStatus.uploadStorage === "unconfigured"
                    ? "Médias : stockage non configuré"
                    : "Médias : public/uploads/ (local)"}
            </span>
            {hasUnsavedChanges && (
              <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 font-medium text-blue-700">
                Modifications non enregistrées
              </span>
            )}
          </div>
        )}
        {(status || error || uploading) && (
          <div className="mb-4 space-y-2">
            {error && (
              <p
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                role="alert"
              >
                {error}
              </p>
            )}
            {status && (
              <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-sm text-[var(--text-secondary)]">
                {status}
              </p>
            )}
            {uploading && (
              <p className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Upload en cours…
              </p>
            )}
          </div>
        )}

        <div className="mb-6 flex gap-2 border-b border-[var(--border-subtle)] pb-1">
          <TabButton
            active={tab === "reels"}
            onClick={() => setTab("reels")}
            icon={<Clapperboard className="h-4 w-4" />}
            label="Reels & vidéos"
          />
          <TabButton
            active={tab === "portfolio"}
            onClick={() => setTab("portfolio")}
            icon={<Layers className="h-4 w-4" />}
            label="Carrousels & maquettes"
          />
          <TabButton
            active={tab === "packs"}
            onClick={() => setTab("packs")}
            icon={<Package className="h-4 w-4" />}
            label="Packs marketing"
          />
        </div>

        {loadingContent || !content ? (
          <div className="flex items-center gap-2 py-16 text-[var(--text-secondary)]">
            <Loader2 className="h-5 w-5 animate-spin" />
            Chargement du contenu…
          </div>
        ) : tab === "packs" ? (
          <PacksEditor
            packs={content.pricingPacks}
            footnote={content.pricingPacksFootnote}
            onPacksChange={updatePacks}
            onFootnoteChange={updatePacksFootnote}
          />
        ) : tab === "reels" ? (
          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <aside className="max-h-[75vh] space-y-2 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={addReel}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-white px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
              >
                <Plus className="h-4 w-4" />
                Ajouter un reel
              </button>
              <p className="px-1 text-xs text-[var(--text-muted)]">
                {content.reelItems.length} reel
                {content.reelItems.length > 1 ? "s" : ""} — ajoutez-en autant
                que vous voulez.
              </p>
              {content.reelItems.map((reel) => (
                <button
                  key={reel.id}
                  type="button"
                  onClick={() => setSelectedReelId(reel.id)}
                  className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                    selectedReelId === reel.id
                      ? "border-[var(--border-strong)] bg-white shadow-sm"
                      : "border-[var(--border-subtle)] bg-[var(--surface-muted)] hover:bg-white"
                  }`}
                >
                  <span className="line-clamp-2 font-medium">{reel.title}</span>
                  <span className="mt-1 block text-xs text-[var(--text-muted)]">
                    {reel.format} · {reel.videoType}
                  </span>
                </button>
              ))}
            </aside>

            {selectedReel && (
              <section className="glass-card space-y-5 rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
                    Modifier le reel
                  </h2>
                  <button
                    type="button"
                    onClick={() => deleteReel(selectedReel.id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    Supprimer ce reel
                  </button>
                </div>

                <Field label="Titre">
                  <input
                    className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                    value={selectedReel.title}
                    onChange={(e) =>
                      updateReel(selectedReel.id, { title: e.target.value })
                    }
                  />
                </Field>

                <Field label="Description / objectif">
                  <textarea
                    className="vectora-input min-h-[96px] w-full rounded-xl px-3 py-2 text-sm"
                    value={selectedReel.objective}
                    onChange={(e) =>
                      updateReel(selectedReel.id, {
                        objective: e.target.value,
                      })
                    }
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Client">
                    <input
                      className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                      value={selectedReel.client}
                      onChange={(e) =>
                        updateReel(selectedReel.id, { client: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Secteur">
                    <select
                      className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                      value={selectedReel.sector}
                      onChange={(e) =>
                        updateReel(selectedReel.id, {
                          sector: e.target
                            .value as ReelItem["sector"],
                        })
                      }
                    >
                      {PORTFOLIO_SECTORS.filter((s) => s !== "Tous").map(
                        (sector) => (
                          <option key={sector} value={sector}>
                            {sector}
                          </option>
                        )
                      )}
                    </select>
                  </Field>
                  <Field label="Format">
                    <select
                      className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                      value={selectedReel.format}
                      onChange={(e) =>
                        updateReel(selectedReel.id, {
                          format: e.target.value as ReelItem["format"],
                        })
                      }
                    >
                      {REEL_FORMATS.filter((f) => f !== "Tous").map(
                        (format) => (
                          <option key={format} value={format}>
                            {format}
                          </option>
                        )
                      )}
                    </select>
                  </Field>
                  <Field label="Durée">
                    <input
                      className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                      value={selectedReel.duration}
                      onChange={(e) =>
                        updateReel(selectedReel.id, {
                          duration: e.target.value,
                        })
                      }
                    />
                  </Field>
                  <Field label="Badge vues">
                    <input
                      className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                      value={selectedReel.viewsBadge}
                      onChange={(e) =>
                        updateReel(selectedReel.id, {
                          viewsBadge: e.target.value,
                        })
                      }
                    />
                  </Field>
                  <Field label="Résultat / métrique">
                    <input
                      className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                      value={selectedReel.resultMetric}
                      onChange={(e) =>
                        updateReel(selectedReel.id, {
                          resultMetric: e.target.value,
                        })
                      }
                    />
                  </Field>
                </div>

                <Field label="Équipement">
                  <input
                    className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                    value={selectedReel.equipment}
                    onChange={(e) =>
                      updateReel(selectedReel.id, {
                        equipment: e.target.value,
                      })
                    }
                  />
                </Field>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <ImagePlus className="h-4 w-4 text-[var(--accent-cyan)]" />
                    Cover / vignette (poster)
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
                    <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white">
                      {selectedReel.poster ? (
                        // img: accepte chemins locaux et URL collées sans config next/image
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={selectedReel.poster}
                          alt={`Cover ${selectedReel.title}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
                          Aucune cover
                        </div>
                      )}
                    </div>
                    <div className="space-y-3">
                      <Field label="Chemin ou URL de la cover">
                        <input
                          className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                          value={selectedReel.poster}
                          onChange={(e) =>
                            updateReel(selectedReel.id, {
                              poster: e.target.value,
                            })
                          }
                          placeholder="/reels/posters/mon-cover.webp"
                        />
                      </Field>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm font-medium hover:border-[var(--border-strong)]">
                        <Upload className="h-4 w-4" />
                        Importer une cover
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void handleCoverUpload(file);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <p className="text-xs text-[var(--text-muted)]">
                        Importez l&apos;image depuis votre disque (ou collez un
                        chemin/URL), puis cliquez sur Enregistrer pour appliquer.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--border-subtle)] p-4">
                  <h3 className="mb-3 text-sm font-semibold">
                    Lien / source vidéo
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Type de lien">
                      <select
                        className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                        value={detectLinkKind(selectedReel)}
                        onChange={(e) => {
                          const kind = e.target.value as LinkKind;
                          updateReel(
                            selectedReel.id,
                            applyLinkKind(kind, selectedReel.videoUrl)
                          );
                        }}
                      >
                        {(Object.keys(LINK_KIND_LABELS) as LinkKind[]).map(
                          (kind) => (
                            <option key={kind} value={kind}>
                              {LINK_KIND_LABELS[kind]}
                            </option>
                          )
                        )}
                      </select>
                    </Field>
                    <Field label="URL ou chemin">
                      <input
                        className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                        value={selectedReel.videoUrl}
                        placeholder={linkPlaceholder(
                          detectLinkKind(selectedReel)
                        )}
                        onChange={(e) => {
                          const kind = detectLinkKind(selectedReel);
                          updateReel(
                            selectedReel.id,
                            applyLinkKind(kind, e.target.value)
                          );
                        }}
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm font-medium hover:border-[var(--border-strong)]">
                      <Upload className="h-4 w-4" />
                      Importer une vidéo MP4
                      <input
                        type="file"
                        accept="video/mp4"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleReelVideoUpload(file);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    Collez un lien YouTube, Drive ou Instagram, ou importez un
                    MP4. Vous pouvez ajouter autant de reels que nécessaire.
                    Drive dossier vs fichier est détecté via l’URL.
                  </p>
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <aside className="max-h-[75vh] space-y-2 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={addPortfolioItem}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-white px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
              >
                <Plus className="h-4 w-4" />
                Ajouter un carrousel / maquette
              </button>
              <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-white px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)]">
                <Upload className="h-4 w-4" />
                Importer plusieurs maquettes
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    if (files.length) void handleBulkPortfolioUpload(files);
                    e.target.value = "";
                  }}
                />
              </label>
              <p className="px-1 text-xs text-[var(--text-muted)]">
                {content.portfolioItems.length} projet
                {content.portfolioItems.length > 1 ? "s" : ""} — images,
                carrousels et maquettes sans limite.
              </p>
              {content.portfolioItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedPortfolioId(item.id)}
                  className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                    selectedPortfolioId === item.id
                      ? "border-[var(--border-strong)] bg-white shadow-sm"
                      : "border-[var(--border-subtle)] bg-[var(--surface-muted)] hover:bg-white"
                  }`}
                >
                  <span className="line-clamp-2 font-medium">{item.title}</span>
                  <span className="mt-1 block text-xs text-[var(--text-muted)]">
                    {item.category.split(" ")[0]} · {item.slides.length} slides
                  </span>
                </button>
              ))}
            </aside>

            {selectedPortfolio && (
              <section className="glass-card space-y-5 rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold">
                    Modifier le projet
                  </h2>
                  <button
                    type="button"
                    onClick={() => deletePortfolioItem(selectedPortfolio.id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    Supprimer ce projet
                  </button>
                </div>

                <Field label="Titre">
                  <input
                    className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                    value={selectedPortfolio.title}
                    onChange={(e) =>
                      updatePortfolio(selectedPortfolio.id, {
                        title: e.target.value,
                      })
                    }
                  />
                </Field>

                <Field label="Description / objectif">
                  <textarea
                    className="vectora-input min-h-[96px] w-full rounded-xl px-3 py-2 text-sm"
                    value={selectedPortfolio.objective}
                    onChange={(e) =>
                      updatePortfolio(selectedPortfolio.id, {
                        objective: e.target.value,
                      })
                    }
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Client">
                    <input
                      className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                      value={selectedPortfolio.client}
                      onChange={(e) =>
                        updatePortfolio(selectedPortfolio.id, {
                          client: e.target.value,
                        })
                      }
                    />
                  </Field>
                  <Field label="Catégorie">
                    <select
                      className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                      value={selectedPortfolio.category}
                      onChange={(e) =>
                        updatePortfolio(selectedPortfolio.id, {
                          category: e.target
                            .value as PortfolioItem["category"],
                        })
                      }
                    >
                      {PORTFOLIO_CATEGORIES.filter((c) => c !== "Tous").map(
                        (category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        )
                      )}
                    </select>
                  </Field>
                  <Field label="Secteur">
                    <select
                      className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                      value={selectedPortfolio.sector}
                      onChange={(e) =>
                        updatePortfolio(selectedPortfolio.id, {
                          sector: e.target.value as PortfolioItem["sector"],
                        })
                      }
                    >
                      {PORTFOLIO_SECTORS.filter((s) => s !== "Tous").map(
                        (sector) => (
                          <option key={sector} value={sector}>
                            {sector}
                          </option>
                        )
                      )}
                    </select>
                  </Field>
                  <Field label="Badge résultat">
                    <input
                      className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                      value={selectedPortfolio.resultBadge}
                      onChange={(e) =>
                        updatePortfolio(selectedPortfolio.id, {
                          resultBadge: e.target.value,
                        })
                      }
                    />
                  </Field>
                </div>

                <Field label="Livrables (un par ligne)">
                  <textarea
                    className="vectora-input min-h-[80px] w-full rounded-xl px-3 py-2 text-sm"
                    value={selectedPortfolio.deliverables.join("\n")}
                    onChange={(e) =>
                      updatePortfolio(selectedPortfolio.id, {
                        deliverables: e.target.value
                          .split("\n")
                          .map((l) => l.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </Field>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      Slides (carrousel / maquette)
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => addSlide(selectedPortfolio.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-sm font-medium hover:border-[var(--border-strong)]"
                      >
                        <Plus className="h-4 w-4" />
                        Ajouter une slide
                      </button>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-sm font-medium hover:border-[var(--border-strong)]">
                        <Upload className="h-4 w-4" />
                        Importer plusieurs slides
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            if (files.length) void handleMultiSlideUpload(files);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  {selectedPortfolio.slides.map((slide, index) => (
                    <div
                      key={slide.id}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          Slide {index + 1}
                        </span>
                        <button
                          type="button"
                          disabled={selectedPortfolio.slides.length <= 1}
                          onClick={() =>
                            removeSlide(selectedPortfolio.id, slide.id)
                          }
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-red-600 disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Supprimer
                        </button>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
                        <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white">
                          {slide.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={slide.image}
                              alt={slide.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center p-2 text-center text-xs text-[var(--text-muted)]">
                              Importez une image
                            </div>
                          )}
                        </div>
                        <div className="space-y-3">
                          <Field label="Titre slide">
                            <input
                              className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                              value={slide.title}
                              onChange={(e) =>
                                updateSlide(
                                  selectedPortfolio.id,
                                  slide.id,
                                  { title: e.target.value }
                                )
                              }
                            />
                          </Field>
                          <Field label="Légende">
                            <input
                              className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                              value={slide.caption}
                              onChange={(e) =>
                                updateSlide(
                                  selectedPortfolio.id,
                                  slide.id,
                                  { caption: e.target.value }
                                )
                              }
                            />
                          </Field>
                          <Field label="Chemin / URL image">
                            <input
                              className="vectora-input w-full rounded-xl px-3 py-2 text-sm"
                              value={slide.image}
                              onChange={(e) =>
                                updateSlide(
                                  selectedPortfolio.id,
                                  slide.id,
                                  { image: e.target.value }
                                )
                              }
                            />
                          </Field>
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm font-medium hover:border-[var(--border-strong)]">
                            <Upload className="h-4 w-4" />
                            Importer depuis le disque
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file)
                                  void handleSlideUpload(slide.id, file);
                                e.target.value = "";
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {tab === "packs" && content && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--surface-card)]/95 px-4 py-3 shadow-[0_-12px_30px_-18px_rgba(7,11,30,0.35)] backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <p
              className={`text-sm font-medium ${
                hasUnsavedChanges
                  ? "text-blue-700"
                  : "text-[var(--text-secondary)]"
              }`}
              role="status"
            >
              {hasUnsavedChanges
                ? "Modifications non enregistrées"
                : "Aucune modification"}
            </p>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !content}
              className="vectora-gradient-bg inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Enregistrer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition ${
        active
          ? "border-[var(--accent-blue)] text-[var(--text-primary)]"
          : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-[var(--text-secondary)]">
      <span className="mb-1.5 block">{label}</span>
      {children}
    </label>
  );
}
