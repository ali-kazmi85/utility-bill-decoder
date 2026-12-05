/**
 * GET /api/status — whether the page must ask for the visitor's own OpenAI key
 * (record 010 §9). Reveals only whether a server key exists, never the key.
 */
import { connection } from "next/server";
import { serverHasKey } from "@/lib/web/byok";

export async function GET() {
  await connection(); // evaluate per request: the key is runtime config, not build-time
  return Response.json({ needsKey: !serverHasKey() }, { headers: { "cache-control": "no-store" } });
}
