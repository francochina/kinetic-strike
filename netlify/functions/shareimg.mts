import { getStore } from "@netlify/blobs"
import type { Config, Context } from "@netlify/functions"

// Serves the stored result card for a share link's preview.
export default async (req: Request, context: Context) => {
  const id = (context.params.id ?? "").replace(/\.jpg$/, "")
  if (!/^[a-f0-9]{12}$/.test(id)) return new Response("Not found", { status: 404 })
  const data = await getStore("shares").get(id, { type: "arrayBuffer" })
  if (data === null) return new Response("Not found", { status: 404 })
  return new Response(data, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } })
}

export const config: Config = { path: "/i/:id" }
