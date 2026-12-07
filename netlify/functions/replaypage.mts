import { getStore } from "@netlify/blobs"
import type { Config, Context } from "@netlify/functions"

// The page a replay link opens. Chat apps read its tags for the preview; people are sent on to the game, which plays the replay.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export default async (req: Request, context: Context) => {
  const id = context.params.id ?? ""
  const origin = new URL(req.url).origin
  if (!/^[a-f0-9]{12}$/.test(id)) return Response.redirect(`${origin}/`, 302)
  const meta = await getStore("replays").getMetadata(id)
  const m = (meta?.metadata ?? {}) as { title?: string; desc?: string; s?: string; sz?: number; exp?: number }
  if (meta === null || (m.exp && m.exp < Date.now())) {
    return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Replay expired · Kinetic Strike</title><style>body{margin:0;background:#0b1216;color:#e2eaec;font:600 17px system-ui;display:grid;place-items:center;min-height:100vh;text-align:center}a{color:#f2b33d}</style><div><p>This replay has expired. Replays last 90 days.</p><a href="/">Play Kinetic Strike</a></div>`, { status: 404, headers: { "content-type": "text/html; charset=utf-8" } })
  }
  const title = esc(String(m.title ?? "Watch my battle · Kinetic Strike"))
  const desc = esc(String(m.desc ?? "See how it was won, start to finish."))
  const img = m.s ? `${origin}/i/${m.s}.jpg` : `${origin}/og.jpg`
  const go = `/?${Number(m.sz) && Number(m.sz) !== 128 ? `sz=${Number(m.sz)}&` : ""}rp=${id}`
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Kinetic Strike">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:url" content="${origin}/r/${id}">
<meta property="og:image" content="${img}"><meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${img}">
<meta http-equiv="refresh" content="0;url=${go}">
<style>body{margin:0;background:#0b1216;color:#e2eaec;font:600 16px system-ui;display:grid;place-items:center;min-height:100vh;text-align:center}img{max-width:min(92vw,720px);border-radius:12px;display:block;margin:0 auto 18px}a{color:#f2b33d}</style>
</head><body><div><img src="${img}" alt="${title}"><a href="${go}">Watch the replay</a></div>
<script>location.replace(${JSON.stringify(go)})</script></body></html>`
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } })
}

export const config: Config = { path: "/r/:id" }
