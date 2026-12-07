import { getStore } from "@netlify/blobs"
import type { Config, Context } from "@netlify/functions"

// Sends a stored replay to the game. Expired replays are removed on first request after they expire.
export default async (_req: Request, context: Context) => {
  const id = context.params.id ?? ""
  if (!/^[a-f0-9]{12}$/.test(id)) return new Response("Not found", { status: 404 })
  const store = getStore("replays")
  const r = await store.getWithMetadata(id, { type: "arrayBuffer" })
  if (r === null) return new Response("Not found", { status: 404 })
  const exp = Number((r.metadata as { exp?: number }).exp ?? 0)
  if (exp && exp < Date.now()) {
    await store.delete(id)
    return new Response("Expired", { status: 404 })
  }
  return new Response(r.data, { headers: { "content-type": "application/octet-stream", "cache-control": "public, max-age=86400" } })
}

export const config: Config = { path: "/api/replay/:id", method: "GET" }
