import { promises as fs } from "node:fs";
import path from "node:path";
import {
  PRICING_PACKS,
  PRICING_PACKS_FOOTNOTE,
  type PortfolioItem,
  type PricingPack,
  type ReelItem,
} from "@/data/portfolio";
import {
  ensureContentTable,
  getSql,
  isBlobConfigured,
  isDatabaseConfigured,
  isServerlessRuntime,
} from "./db";

export interface EditableContent {
  portfolioItems: PortfolioItem[];
  reelItems: ReelItem[];
  pricingPacks: PricingPack[];
  pricingPacksFootnote: string;
}

interface StoredContent {
  portfolioItems: PortfolioItem[];
  reelItems: ReelItem[];
  pricingPacks?: unknown;
  pricingPacksFootnote?: unknown;
}

export type StorageMode = "database" | "source" | "unconfigured";

export interface StorageStatus {
  contentStorage: StorageMode;
  uploadStorage: "blob" | "database" | "local" | "unconfigured";
}

const CONTENT_ROW_ID = "default";
const CONTENT_PATH = path.join(process.cwd(), "src", "data", "content.json");
const RUNTIME_CONTENT_PATH =
  process.env.CONTENT_STORE_PATH?.trim() ||
  path.join(process.env.TMPDIR || process.env.TEMP || "/tmp", "vectora-content.json");
const UPLOADS_ROOT = path.join(process.cwd(), "public", "uploads");

function isValidContent(data: unknown): data is StoredContent {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;
  return Array.isArray(d.portfolioItems) && Array.isArray(d.reelItems);
}

export function cloneDefaultPricingPacks(): PricingPack[] {
  return PRICING_PACKS.map((pack) => ({
    ...pack,
    features: [...pack.features],
  }));
}

function asTrimmedString(value: unknown): string | null {
  return typeof value === "string" ? value.trim() : null;
}

function normalizePricingPack(raw: unknown, fallbackId: string): PricingPack | null {
  if (!raw || typeof raw !== "object") return null;
  const pack = raw as Record<string, unknown>;
  const name = asTrimmedString(pack.name);
  const viewsGuarantee = asTrimmedString(pack.viewsGuarantee);
  const monthlyPrice =
    typeof pack.monthlyPrice === "number"
      ? pack.monthlyPrice
      : typeof pack.monthlyPrice === "string"
        ? Number(pack.monthlyPrice.replace(/\s/g, "").replace(",", "."))
        : NaN;

  if (!name || !viewsGuarantee || !Number.isFinite(monthlyPrice) || monthlyPrice < 0) {
    return null;
  }

  const features = Array.isArray(pack.features)
    ? pack.features
        .filter((feature): feature is string => typeof feature === "string")
        .map((feature) => feature.trim())
        .filter(Boolean)
    : [];

  const id = asTrimmedString(pack.id) || fallbackId;
  const tagline = asTrimmedString(pack.tagline) ?? "";

  return {
    id,
    name,
    monthlyPrice: Math.round(monthlyPrice),
    tagline,
    viewsGuarantee,
    features,
    popular: pack.popular === true,
    websiteIncluded: pack.websiteIncluded === true,
  };
}

export function parsePricingPacks(raw: unknown): PricingPack[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const packs = raw.map((pack, index) =>
    normalizePricingPack(pack, `pack-${index + 1}`)
  );
  if (packs.some((pack) => pack === null)) return null;
  return packs as PricingPack[];
}

export function normalizePricingPacks(raw: unknown): PricingPack[] {
  return parsePricingPacks(raw) ?? cloneDefaultPricingPacks();
}

export function isPricingPacksPayload(data: unknown): data is {
  pricingPacks: unknown;
  pricingPacksFootnote?: unknown;
} {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;
  return Array.isArray(d.pricingPacks);
}

function normalizeContent(content: StoredContent): EditableContent {
  return {
    portfolioItems: content.portfolioItems,
    reelItems: content.reelItems,
    pricingPacks: normalizePricingPacks(content.pricingPacks),
    pricingPacksFootnote:
      typeof content.pricingPacksFootnote === "string"
        ? content.pricingPacksFootnote
        : PRICING_PACKS_FOOTNOTE,
  };
}

async function readJsonFile(filePath: string): Promise<EditableContent | null> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const data = JSON.parse(raw) as unknown;
    return isValidContent(data) ? normalizeContent(data) : null;
  } catch {
    return null;
  }
}

async function removeFileIfExists(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch {
    // ignore
  }
}

export function getStorageStatus(): StorageStatus {
  const contentStorage: StorageMode = isDatabaseConfigured()
    ? "database"
    : isServerlessRuntime()
      ? "unconfigured"
      : "source";

  const uploadStorage = isBlobConfigured()
    ? "blob"
    : isDatabaseConfigured()
      ? "database"
      : isServerlessRuntime()
        ? "unconfigured"
        : "local";

  return { contentStorage, uploadStorage };
}

async function persistMaterializedContent(
  content: EditableContent
): Promise<EditableContent> {
  const { materializeContentMedia } = await import("./media-store");
  const materialized = await materializeContentMedia(content);
  if (!materialized.changed) return content;

  try {
    await writeEditableContent(materialized.content, { skipMaterialize: true });
  } catch (error) {
    console.warn(
      "[content-store] Impossible d'enregistrer les médias extraits, contenu servi quand même.",
      error
    );
  }
  return materialized.content;
}

export async function readEditableContent(): Promise<EditableContent> {
  if (isDatabaseConfigured()) {
    await ensureContentTable();
    const sql = getSql();
    const rows = (await sql`
      SELECT payload
      FROM site_content
      WHERE id = ${CONTENT_ROW_ID}
      LIMIT 1
    `) as Array<{ payload: unknown }>;

    const existing = rows[0]?.payload;
    if (isValidContent(existing)) {
      return persistMaterializedContent(normalizeContent(existing));
    }

    // First run on an empty database: seed from bundled src/data/content.json.
    const seed = await readJsonFile(CONTENT_PATH);
    if (!seed) {
      throw new Error("content.json invalide ou introuvable pour initialiser la base.");
    }

    await sql`
      INSERT INTO site_content (id, payload, updated_at)
      VALUES (${CONTENT_ROW_ID}, ${JSON.stringify(seed)}::jsonb, NOW())
      ON CONFLICT (id) DO NOTHING
    `;

    const seededRows = (await sql`
      SELECT payload
      FROM site_content
      WHERE id = ${CONTENT_ROW_ID}
      LIMIT 1
    `) as Array<{ payload: unknown }>;

    const seeded = seededRows[0]?.payload;
    const content = isValidContent(seeded) ? normalizeContent(seeded) : seed;
    return persistMaterializedContent(content);
  }

  // Fallback when DATABASE_URL is not configured yet.
  const source = await readJsonFile(CONTENT_PATH);
  if (source) return persistMaterializedContent(source);

  throw new Error("content.json invalide");
}

export async function writeEditableContent(
  content: EditableContent,
  options?: { skipMaterialize?: boolean }
): Promise<{ persistedTo: "database" | "source"; updatedAt: number }> {
  let normalized = normalizeContent(content);
  if (!options?.skipMaterialize) {
    const { materializeContentMedia } = await import("./media-store");
    const materialized = await materializeContentMedia(normalized);
    normalized = materialized.content;
  }

  if (isDatabaseConfigured()) {
    await ensureContentTable();
    const sql = getSql();
    const rows = (await sql`
      INSERT INTO site_content (id, payload, updated_at)
      VALUES (${CONTENT_ROW_ID}, ${JSON.stringify(normalized)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE
      SET payload = EXCLUDED.payload, updated_at = NOW()
      RETURNING updated_at
    `) as Array<{ updated_at?: string | Date }>;

    const rawUpdatedAt = rows[0]?.updated_at;
    const updatedAt = rawUpdatedAt ? new Date(rawUpdatedAt).getTime() : Date.now();
    return {
      persistedTo: "database",
      updatedAt: Number.isFinite(updatedAt) ? updatedAt : Date.now(),
    };
  }

  // Never silently write to ephemeral /tmp on serverless hosts (data would vanish on refresh).
  if (isServerlessRuntime()) {
    throw new Error(
      "Base de données non configurée (DATABASE_URL manquante). Connectez Neon Postgres sur Vercel pour enregistrer vos modifications durablement."
    );
  }

  // Local development without DATABASE_URL: write directly to src/data/content.json.
  // Do NOT silently fall back to %TEMP% (which readEditableContent would ignore on refresh).
  const payload = JSON.stringify(normalized, null, 2) + "\n";
  await fs.writeFile(CONTENT_PATH, payload, "utf8");
  await removeFileIfExists(RUNTIME_CONTENT_PATH);
  return { persistedTo: "source", updatedAt: Date.now() };
}

export async function writePricingPacks(options: {
  pricingPacks: unknown;
  pricingPacksFootnote?: unknown;
}): Promise<{ persistedTo: "database" | "source"; updatedAt: number }> {
  const packs = parsePricingPacks(options.pricingPacks);
  if (!packs) {
    throw new Error(
      "Packs invalides : chaque pack doit avoir un nom, un prix et un nombre de vues."
    );
  }
  const current = await readEditableContent();
  return writeEditableContent({
    ...current,
    pricingPacks: packs,
    pricingPacksFootnote:
      typeof options.pricingPacksFootnote === "string"
        ? options.pricingPacksFootnote
        : current.pricingPacksFootnote,
  });
}

export function sanitizeFileName(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[^\w.\-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase()
    .slice(0, 80);
}

export function buildUploadMeta(options: {
  kind: "cover" | "slide" | "misc";
  itemId: string;
  originalName: string;
}): { folderSegment: string; fileName: string; blobPathname: string } {
  const ext =
    path.extname(options.originalName).toLowerCase() ||
    guessExtFromName(options.originalName);
  const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".mp4"].includes(
    ext
  )
    ? ext
    : ".png";
  const stamp = Date.now();
  const base = sanitizeFileName(
    path.basename(options.originalName, path.extname(options.originalName)) ||
      options.kind
  );
  const folderSegment =
    options.kind === "cover"
      ? "covers"
      : options.kind === "slide"
        ? "slides"
        : "misc";
  const safeItemId = sanitizeFileName(options.itemId) || "misc";
  const fileName = `${base || options.kind}-${stamp}${safeExt}`;
  const blobPathname = `uploads/${folderSegment}/${safeItemId}/${fileName}`;
  return { folderSegment, fileName, blobPathname };
}

export async function saveUploadBuffer(options: {
  kind: "cover" | "slide" | "misc";
  itemId: string;
  originalName: string;
  buffer: Buffer;
}): Promise<{ publicPath: string; absolutePath: string }> {
  const { folderSegment, fileName } = buildUploadMeta(options);
  const safeItemId = sanitizeFileName(options.itemId) || "misc";
  const folder = path.join(UPLOADS_ROOT, folderSegment, safeItemId);

  await fs.mkdir(folder, { recursive: true });
  const absolutePath = path.join(folder, fileName);
  await fs.writeFile(absolutePath, options.buffer);

  const publicPath = absolutePath
    .slice(path.join(process.cwd(), "public").length)
    .replaceAll("\\", "/");

  return { publicPath, absolutePath };
}

function guessExtFromName(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("jpeg")) return ".jpg";
  if (lower.includes("png")) return ".png";
  if (lower.includes("webp")) return ".webp";
  if (lower.includes("gif")) return ".gif";
  if (lower.includes("svg")) return ".svg";
  if (lower.includes("mp4")) return ".mp4";
  return ".png";
}
