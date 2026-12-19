import { promises as fs } from "node:fs";
import path from "node:path";
import type { PortfolioItem, ReelItem } from "@/data/portfolio";

export interface EditableContent {
  portfolioItems: PortfolioItem[];
  reelItems: ReelItem[];
}

const CONTENT_PATH = path.join(process.cwd(), "src", "data", "content.json");
const RUNTIME_CONTENT_PATH =
  process.env.CONTENT_STORE_PATH?.trim() ||
  path.join(process.env.TMPDIR || process.env.TEMP || "/tmp", "vectora-content.json");
const UPLOADS_ROOT = path.join(process.cwd(), "public", "uploads");

async function readJsonFile(filePath: string): Promise<EditableContent | null> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const data = JSON.parse(raw) as EditableContent;
    if (!Array.isArray(data.portfolioItems) || !Array.isArray(data.reelItems)) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export async function readEditableContent(): Promise<EditableContent> {
  // Prefer runtime override (written by admin in serverless environments), then source file.
  const runtime = await readJsonFile(RUNTIME_CONTENT_PATH);
  if (runtime) return runtime;

  const source = await readJsonFile(CONTENT_PATH);
  if (source) return source;

  throw new Error("content.json invalide");
}

export async function writeEditableContent(
  content: EditableContent
): Promise<{ persistedTo: "source" | "runtime" }> {
  const normalized: EditableContent = {
    portfolioItems: content.portfolioItems,
    reelItems: content.reelItems,
  };
  const payload = JSON.stringify(normalized, null, 2) + "\n";

  // Local/dev: persist to source file so changes survive rebuilds.
  try {
    await fs.writeFile(CONTENT_PATH, payload, "utf8");
    // Keep runtime copy in sync when it exists.
    try {
      await fs.mkdir(path.dirname(RUNTIME_CONTENT_PATH), { recursive: true });
      await fs.writeFile(RUNTIME_CONTENT_PATH, payload, "utf8");
    } catch {
      // ignore
    }
    return { persistedTo: "source" };
  } catch {
    // Hosted/serverless: source may be read-only. Fall back to runtime temp storage.
    await fs.mkdir(path.dirname(RUNTIME_CONTENT_PATH), { recursive: true });
    await fs.writeFile(RUNTIME_CONTENT_PATH, payload, "utf8");
    return { persistedTo: "runtime" };
  }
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

export async function saveUploadBuffer(options: {
  kind: "cover" | "slide" | "misc";
  itemId: string;
  originalName: string;
  buffer: Buffer;
}): Promise<{ publicPath: string; absolutePath: string }> {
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
  const folder =
    options.kind === "cover"
      ? path.join(UPLOADS_ROOT, "covers", sanitizeFileName(options.itemId))
      : options.kind === "slide"
        ? path.join(UPLOADS_ROOT, "slides", sanitizeFileName(options.itemId))
        : path.join(UPLOADS_ROOT, "misc", sanitizeFileName(options.itemId));

  await fs.mkdir(folder, { recursive: true });
  const fileName = `${base || options.kind}-${stamp}${safeExt}`;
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
