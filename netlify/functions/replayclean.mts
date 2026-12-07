import { getStore } from "@netlify/blobs"
import type { Config } from "@netlify/functions"

// Once a day, deletes replays older than 90 days so storage stays small.
export default async () => {
  const store = getStore("replays")
  const now = Date.now()
  let removed = 0
  for await (const page of store.list({ paginate: true })) {
    for (const b of page.blobs) {
      const m = await store.getMetadata(b.key)
      const exp = Number((m?.metadata as { exp?: number } | undefined)?.exp ?? 0)
      if (exp && exp < now) { await store.delete(b.key); removed++ }
    }
  }
  console.log(`replay cleanup: removed ${removed}`)
}

export const config: Config = { schedule: "@daily" }
