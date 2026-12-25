import { NextResponse } from "next/server";
import { readEditableContent } from "@/lib/content-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 60;

export async function GET() {
  try {
    const content = await readEditableContent();
    return NextResponse.json(content, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    });
  } catch (error) {
    console.error("[api/content GET]", error);
    return NextResponse.json(
      { error: "Impossible de lire le contenu" },
      { status: 500 }
    );
  }
}
