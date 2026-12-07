import { getStore } from "@netlify/blobs"
import type { Config } from "@netlify/functions"

// Stores one end-of-battle result card (JPEG) and returns a short link whose preview shows it.
const clean = (v: string | null, n: number) => (v ?? "").replace(/[\u0000-\u001f<>]/g, "").slice(0, n)

export default async (req: Request) => {
  if (!(req.headers.get("content-type") ?? "").startsWith("image/jpeg")) {
    return Response.json({ error: "Send the card as image/jpeg" }, { status: 415 })
  }
  const buf = new Uint8Array(await req.arrayBuffer())
  if (buf.length < 2000 || buf.length > 600_000) return Response.json({ error: "Image size not allowed" }, { status: 413 })
  if (buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return Response.json({ error: "Not a JPEG" }, { status: 415 })
  const u = new URL(req.url)
  const title = clean(u.searchParams.get("t"), 90) || "Kinetic Strike"
  const desc = clean(u.searchParams.get("d"), 180) || "Can you beat it?"
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 12)
  await getStore("shares").set(id, buf, { metadata: { title, desc, at: Date.now() } })
  return Response.json({ url: `${u.origin}/s/${id}` })
}

export const config: Config = { path: "/api/share", method: "POST" }
