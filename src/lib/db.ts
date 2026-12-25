import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export function getDatabaseUrl(): string | null {
  const url =
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    process.env.POSTGRES_URL_NON_POOLING?.trim() ||
    "";
  return url.length > 0 ? url : null;
}

export function isDatabaseConfigured(): boolean {
  return getDatabaseUrl() !== null;
}

export function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function isServerlessRuntime(): boolean {
  return Boolean(
    process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.K_SERVICE
  );
}

let cachedSql: NeonQueryFunction<false, false> | null = null;
let cachedUrl: string | null = null;

/**
 * Lazy Neon Postgres client initialization so `next build` never fails
 * when DATABASE_URL is not yet configured in the build environment.
 */
export function getSql(): NeonQueryFunction<false, false> {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error(
      "Base de données non configurée : ajoutez DATABASE_URL (Neon Postgres) dans les variables d'environnement."
    );
  }
  if (!cachedSql || cachedUrl !== url) {
    cachedSql = neon(url);
    cachedUrl = url;
  }
  return cachedSql;
}

let schemaReadyPromise: Promise<void> | null = null;
let mediaSchemaReadyPromise: Promise<void> | null = null;

export async function ensureContentTable(): Promise<void> {
  if (!schemaReadyPromise) {
    const sql = getSql();
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS site_content (
          id TEXT PRIMARY KEY,
          payload JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

export async function ensureMediaTable(): Promise<void> {
  if (!mediaSchemaReadyPromise) {
    const sql = getSql();
    mediaSchemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS site_media (
          id TEXT PRIMARY KEY,
          mime TEXT NOT NULL,
          data_base64 TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch((err) => {
      mediaSchemaReadyPromise = null;
      throw err;
    });
  }
  await mediaSchemaReadyPromise;
}
