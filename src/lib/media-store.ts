import { createHash, randomBytes } from "node:crypto";
import { put } from "@vercel/blob";
import {
  buildUploadMeta,
  saveUploadBuffer,
  type EditableContent,
} from "./content-store";
import {
  ensureMediaTable,
  getSql,
  isBlobConfigured,
  isDatabaseConfigured,
  isServerlessRuntime,
} from "./db";

const DATA_URL_RE = /^data:([^;,]+)?(?:;charset=[^;,]+)?;base64,([\s\S]+)$/i;
const MEDIA_ID_RE = /^[A-Za-z0-9_-]{8,80}$/;

export interface SavedMedia {
  publicPath: string;
  persistedTo: "blob" | "database" | "local";
}

export interface StoredMedia {
  mime: string;
  buffer: Buffer;
}

function extFromMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    case "image/gif":
      return ".gif";
    case "image/svg+xml":
      return ".svg";
    case "video/mp4":
      return ".mp4";
    default:
      return ".bin";
  }
}

export function parseDataUrl(
  value: string
): { mime: string; buffer: Buffer } | null {
  const match = value.match(DATA_URL_RE);
  if (!match) return null;
  const mime = (match[1] || "application/octet-stream").trim().toLowerCase();
  try {
    const buffer = Buffer.from(match[2].replace(/\s+/g, ""), "base64");
    if (!buffer.length) return null;
    return { mime, buffer };
  } catch {
    return null;
  }
}

export function isMediaId(id: string): boolean {
  return MEDIA_ID_RE.test(id);
}

function hashMediaId(buffer: Buffer): string {
  return `h${createHash("sha256").update(buffer).digest("hex").slice(0, 24)}`;
}

function randomMediaId(): string {
  return `u${Date.now().toString(36)}${randomBytes(6).toString("hex")}`;
}

async function saveMediaToDatabase(options: {
  id: string;
  mime: string;
  buffer: Buffer;
}): Promise<void> {
  await ensureMediaTable();
  const sql = getSql();
  const dataBase64 = options.buffer.toString("base64");
  await sql`
    INSERT INTO site_media (id, mime, data_base64, created_at)
    VALUES (${options.id}, ${options.mime}, ${dataBase64}, NOW())
    ON CONFLICT (id) DO NOTHING
  `;
}

export async function readStoredMedia(id: string): Promise<StoredMedia | null> {
  if (!isDatabaseConfigured() || !isMediaId(id)) return null;
  await ensureMediaTable();
  const sql = getSql();
  const rows = (await sql`
    SELECT mime, data_base64
    FROM site_media
    WHERE id = ${id}
    LIMIT 1
  `) as Array<{ mime?: string; data_base64?: string }>;
  const row = rows[0];
  if (!row?.mime || !row.data_base64) return null;
  return {
    mime: row.mime,
    buffer: Buffer.from(row.data_base64, "base64"),
  };
}

export async function saveUploadedMedia(options: {
  kind: "cover" | "slide" | "misc";
  itemId: string;
  originalName: string;
  mime: string;
  buffer: Buffer;
  stableId?: boolean;
}): Promise<SavedMedia> {
  const mime = options.mime || "application/octet-stream";
  const originalName =
    options.originalName || `upload${extFromMime(mime)}`;

  if (isBlobConfigured()) {
    const { blobPathname } = buildUploadMeta({
      kind: options.kind,
      itemId: options.itemId,
      originalName,
    });
    const blob = await put(blobPathname, options.buffer, {
      access: "public",
      contentType: mime,
      addRandomSuffix: true,
    });
    return { publicPath: blob.url, persistedTo: "blob" };
  }

  if (isDatabaseConfigured()) {
    const id = options.stableId ? hashMediaId(options.buffer) : randomMediaId();
    await saveMediaToDatabase({ id, mime, buffer: options.buffer });
    return { publicPath: `/api/media/${id}`, persistedTo: "database" };
  }

  if (!isServerlessRuntime()) {
    const saved = await saveUploadBuffer({
      kind: options.kind,
      itemId: options.itemId,
      originalName,
      buffer: options.buffer,
    });
    return { publicPath: saved.publicPath, persistedTo: "local" };
  }

  throw new Error(
    "Stockage média indisponible. Configurez DATABASE_URL (Neon) ou BLOB_READ_WRITE_TOKEN (Vercel Blob) pour importer des fichiers."
  );
}

async function materializeMediaValue(
  value: string,
  kind: "cover" | "slide" | "misc",
  itemId: string
): Promise<string> {
  if (!value.startsWith("data:")) return value;
  const parsed = parseDataUrl(value);
  if (!parsed) return value;
  const saved = await saveUploadedMedia({
    kind,
    itemId,
    originalName: `${kind}${extFromMime(parsed.mime)}`,
    mime: parsed.mime,
    buffer: parsed.buffer,
    stableId: true,
  });
  return saved.publicPath;
}

export async function materializeContentMedia(
  content: EditableContent
): Promise<{ content: EditableContent; changed: boolean }> {
  let changed = false;

  const portfolioItems = [];
  for (const item of content.portfolioItems) {
    const slides = [];
    for (const slide of item.slides || []) {
      const image = await materializeMediaValue(
        slide.image || "",
        "slide",
        item.id
      );
      if (image !== slide.image) changed = true;
      slides.push({ ...slide, image });
    }
    portfolioItems.push({ ...item, slides });
  }

  const reelItems = [];
  for (const reel of content.reelItems) {
    const poster = await materializeMediaValue(
      reel.poster || "",
      "cover",
      reel.id
    );
    const videoUrl = await materializeMediaValue(
      reel.videoUrl || "",
      "misc",
      reel.id
    );
    if (poster !== reel.poster || videoUrl !== reel.videoUrl) changed = true;
    reelItems.push({ ...reel, poster, videoUrl });
  }

  return {
    content: { ...content, portfolioItems, reelItems },
    changed,
  };
}
