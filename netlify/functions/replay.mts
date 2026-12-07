import { getStore } from "@netlify/blobs"
import type { Config } from "@netlify/functions"

// Stores a whole-battle replay (gzipped JSON) and returns a link that plays it. Links last 90 days.
const DAYS = 90
const clean = (v: string | null, n: number) => (v ?? "").replace(/[\u0000-\u001f<>]/g, "").slice(0, n)

export default async (req: Request) => {
  const buf = new Uint8Array(await req.arrayBuffer())
  if (buf.length < 100 || buf.length > 5_800_000) return Response.json({ error: "Replay size not allowed" }, { status: 413 })
  if (buf[0] !== 0x1f || buf[1] !== 0x8b) return Response.json({ error: "Not a replay" }, { status: 415 })
  const u = new URL(req.url)
  const s = u.searchParams.get("s") ?? ""
  const sz = Number(u.searchParams.get("sz"))
  const meta = {
    s: /^[a-f0-9]{12}$/.test(s) ? s : "",
    sz: [128, 176, 224].includes(sz) ? sz : 128,
    title: clean(u.searchParams.get("t"), 110) || "Watch my battle · Kinetic Strike",
    desc: clean(u.searchParams.get("d"), 200) || "See how it was won, start to finish.",
    at: Date.now(),
    exp: Date.now() + DAYS * 86_400_000,
  }
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 12)
  await getStore("replays").set(id, buf.buffer as ArrayBuffer, { metadata: meta })
  return Response.json({ url: `${u.origin}/r/${id}`, id })
}

export const config: Config = { path: "/api/replay", method: "POST" }
