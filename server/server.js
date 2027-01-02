// Kinetic Strike multiplayer server.
// Serves the game from ./public, runs a lobby over WebSocket (/ws), and runs each battle
// in a hidden browser tab on this machine so every player is equal.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const { chromium } = require('playwright-core');

const PORT = +process.env.PORT || 8790;
const PUB = fs.existsSync(path.join(__dirname, 'public')) ? path.join(__dirname, 'public') : path.join(__dirname, '..', 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

/* ---------- static files ---------- */
const srv = http.createServer((req, res) => {
  let u = decodeURIComponent((req.url || '/').split('?')[0]);
  if (u === '/health') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: true, rooms: rooms.size, battles: [...rooms.values()].filter(r => r.page).length })) }
  if (u === '/') u = '/index.html';
  const f = path.normalize(path.join(PUB, u));
  if (!f.startsWith(PUB)) { res.writeHead(403); return res.end() }
  fs.readFile(f, (e, b) => {
    if (e) { res.writeHead(404); return res.end('Not found') }
    res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': u.endsWith('.html') ? 'no-cache' : 'public, max-age=3600' });
    res.end(b);
  });
});

/* ---------- headless browser for battles ---------- */
let browserP = null;
function browser() {
  if (!browserP) {
    const opt = { headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] };
    if (process.env.KS_BROWSER) opt.executablePath = process.env.KS_BROWSER; else opt.channel = process.env.KS_CHANNEL || 'msedge';
    browserP = chromium.launch(opt).catch(e => { browserP = null; throw e });
  }
  return browserP;
}

/* ---------- lobby ---------- */
const rooms = new Map(), clients = new Map();
const COLS = 8, code = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c; do { c = Array.from({ length: 5 }, () => A[crypto.randomInt(A.length)]).join('') } while (rooms.has(c)); return c };
const send = (c, m) => { if (c && c.ws.readyState === 1) c.ws.send(typeof m === 'string' ? m : JSON.stringify(m)) };
function roomView(r) { return { code: r.code, host: r.host, hostName: (clients.get(r.host) || {}).name, map: r.map, mapName: r.mapName, sz: r.sz, started: !!r.page, slots: r.slots.map(s => ({ k: s.k, id: s.id, name: s.name, d: s.d, side: s.side, col: s.col, fl: s.fl || '' })) } }
function pushRoom(r) { const v = { t: 'room', room: roomView(r) }; for (const s of r.slots) if (s.k === 'h') send(clients.get(s.id), v) }
function leaveRoom(c, explicit) {
  const r = c.room && rooms.get(c.room); c.room = null; if (!r) return;
  const s = r.slots.find(s => s.id === c.id);
  if (s) {
    if (r.page) {
      s.gone = 1; s.id = null; for (const q of r.slots) if (q.k === 'h' && !q.gone) send(clients.get(q.id), { t: 'left', name: s.name, back: !explicit });
      clearTimeout(s.goneT);
      if (explicit) dropSide(r, s); else s.goneT = setTimeout(() => { if (s.gone && rooms.has(r.code)) dropSide(r, s) }, 90000);
    } else { s.k = 'open'; s.id = null; s.name = '' }
  }
  if (r.host === c.id) { const nx = r.slots.find(s => s.k === 'h' && s.id && !s.gone); r.host = nx ? nx.id : null }
  if (!r.slots.some(s => s.k === 'h' && !s.gone)) {
    if (!r.page) { endRoom(r); return }
    clearTimeout(r.emptyT); r.emptyT = setTimeout(() => { if (!r.slots.some(s => s.k === 'h' && !s.gone)) endRoom(r) }, 90000);
  }
  pushRoom(r);
}
// a player who left for good: an ally still playing gets an AI partner in their place; a side left with no humans forfeits
function dropSide(r, s) {
  if (!r.page || s.dropped) return; s.dropped = 1;
  const mate = r.slots.some(q => q !== s && q.k === 'h' && !q.gone && q.side === s.side);
  const how = mate ? 'ai' : 'out';
  r.page.evaluate(([T, how]) => how === 'ai' ? __ksSrv.toAI(T, 2) : __ksSrv.forfeit(T), [s.team, how]).catch(() => { });
  for (const q of r.slots) if (q.k === 'h' && !q.gone) send(clients.get(q.id), { t: 'dropped', name: s.name, how });
  log('battle', r.code, s.name, how === 'ai' ? 'replaced by AI' : 'forfeited');
}
async function endRoom(r) { if (!rooms.has(r.code)) return; rooms.delete(r.code); clearTimeout(r.emptyT); for (const s of r.slots) clearTimeout(s.goneT); if (r.page) { try { await r.page.evaluate(() => window.__ksSrv && __ksSrv.stop()) } catch (e) { } try { await r.page.close() } catch (e) { } r.page = null } clearInterval(r.cmdT); log('room', r.code, 'closed') }

const wss = new WebSocketServer({ server: srv, path: '/ws', maxPayload: 256 * 1024 });
wss.on('connection', (ws, req) => {
  const c = { id: crypto.randomUUID(), ws, name: 'Player', room: null, alive: true };
  clients.set(c.id, c); send(c, { t: 'hi', id: c.id });
  ws.on('pong', () => c.alive = true);
  ws.on('close', () => { leaveRoom(c); clients.delete(c.id) });
  ws.on('message', buf => {
    let m; try { m = JSON.parse(buf) } catch (e) { return }
    const r = c.room && rooms.get(c.room);
    switch (m.t) {
      case 'hello': c.name = String(m.name || 'Player').replace(/[<>]/g, '').slice(0, 16) || 'Player'; break;
      case 'create': {
        leaveRoom(c); const R = { code: code(), host: c.id, map: 0, mapName: 'Crossroads', sz: 128, M: null, page: null, q: [], slots: [] };
        for (let i = 0; i < 4; i++) R.slots.push({ k: i === 0 ? 'h' : i === 1 ? 'open' : 'closed', id: i === 0 ? c.id : null, name: i === 0 ? c.name : '', d: 1, side: i % 2, col: i });
        rooms.set(R.code, R); c.room = R.code; pushRoom(R); log('room', R.code, 'created by', c.name); break;
      }
      case 'join': {
        const R = rooms.get(String(m.code || '').toUpperCase()); if (!R) { send(c, { t: 'err', msg: 'No room with that code' }); break }
        if (R.page) { const s = R.slots.find(s => s.k === 'h' && s.name === c.name && s.gone); if (!s) { send(c, { t: 'err', msg: 'That battle has already started' }); break } if (s.dropped) { send(c, { t: 'err', msg: 'Your side has already been handed over' }); break } clearTimeout(s.goneT); clearTimeout(R.emptyT); s.id = c.id; s.gone = 0; c.room = R.code; for (const q of R.slots) if (q.k === 'h' && !q.gone && q.id !== c.id) send(clients.get(q.id), { t: 'back', name: s.name }); send(c, { t: 'start', cfg: R.cfg, you: s.team, code: R.code }); break }
        let s = R.slots.find(s => s.k === 'open'); if (!s) { send(c, { t: 'err', msg: 'That room is full' }); break }
        leaveRoom(c); s.k = 'h'; s.id = c.id; s.name = c.name; c.room = R.code; pushRoom(R); break;
      }
      case 'leave': leaveRoom(c, !!m.forfeit); break;
      case 'slot': {
        if (!r || r.page) break; const s = r.slots[m.i | 0]; if (!s) break; const host = r.host === c.id;
        if (m.k !== undefined && host && s.k !== 'h' && ['open', 'ai', 'closed'].includes(m.k)) { s.k = m.k; s.d = Math.max(0, Math.min(3, m.d | 0)) }
        if (m.side !== undefined && (host || s.id === c.id)) s.side = (m.side | 0) % 4;
        if (m.col !== undefined && (host || s.id === c.id)) { let col = (m.col | 0) % COLS; for (let k = 0; k < COLS && r.slots.some(q => q !== s && q.k !== 'closed' && q.col === col); k++) col = (col + 1) % COLS; s.col = col }
        if (m.fl !== undefined && s.id === c.id) s.fl = /^[a-z-]{2,7}$/.test(m.fl) ? m.fl : '';
        pushRoom(r); break;
      }
      case 'map': if (r && r.host === c.id && !r.page) { r.map = m.i | 0; r.sz = [128, 176, 224].includes(m.sz) ? m.sz : 128; r.M = m.M || null; r.mapName = String(m.n || '').slice(0, 40); pushRoom(r) } break;
      case 'start': if (r && r.host === c.id && !r.page) startBattle(r).catch(e => { log('start failed', e.message); for (const s of r.slots) if (s.k === 'h') send(clients.get(s.id), { t: 'err', msg: 'The server could not start the battle: ' + e.message }); r.page = null }); break;
      case 'ready': log('ready from', c.name); if (r && r.page) { const s = r.slots.find(s => s.id === c.id); if (s) { r.page.evaluate(() => __ksSrv.key()).then(k => { send(c, k); s.ready = 1 }).catch(() => { }) } } break;
      case 'cmd': if (r && r.page && m.c) { const s = r.slots.find(s => s.id === c.id); if (s && s.team !== undefined && r.q.length < 400) r.q.push([s.team, m.c]) } break;
      case 'chat': if (r) { const msg = String(m.msg || '').slice(0, 120); for (const s of r.slots) if (s.k === 'h') send(clients.get(s.id), { t: 'chat', from: c.name, msg }) } break;
    }
  });
});
setInterval(() => { for (const c of clients.values()) { if (!c.alive) { try { c.ws.terminate() } catch (e) { } continue } c.alive = false; try { c.ws.ping() } catch (e) { } } }, 20000);

async function startBattle(r) {
  const act = r.slots.filter(s => s.k === 'h' || s.k === 'ai');
  if (act.length < 2) throw new Error('Need at least two sides');
  if (new Set(act.map(s => s.side)).size < 2) throw new Error('Put players on at least two different teams');
  const sym = act.length > 2 ? 4 : 2;
  const teams = act.map((s, i) => ({ corner: i, al: s.side, col: s.col, ai: s.k === 'ai' ? s.d : null, name: s.k === 'h' ? s.name : null, fl: s.k === 'h' ? s.fl || '' : '' }));
  act.forEach((s, i) => s.team = i);
  r.cfg = { mapI: r.map, sz: r.sz, M: r.M, sym, teams, seed: (Date.now() & 0xfffffff) | 1 };
  const b = await browser(); const ctx = b.contexts()[0] || await b.newContext({ viewport: { width: 320, height: 240 } });
  const page = await ctx.newPage(); r.page = page;
  page.on('pageerror', e => log('battle', r.code, 'page error', e.message));page.on('console', m => { if (m.type() === 'error' || /cmd error/.test(m.text())) log('battle', r.code, 'console', m.text().slice(0, 200)) });
  await page.exposeFunction('__ksOut', str => {
    if (str.startsWith('{"t":"end"')) { log('battle', r.code, 'ended'); for (const s of r.slots) if (s.k === 'h') send(clients.get(s.id), str); setTimeout(() => endRoom(r), 30000); return }
    for (const s of r.slots) if (s.k === 'h' && s.ready) send(clients.get(s.id), str);
  });
  await page.goto(`http://127.0.0.1:${PORT}/?srv=1${r.sz !== 128 ? '&sz=' + r.sz : ''}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__ksSrv && window.__iv, null, { timeout: 30000 });
  const res = await page.evaluate(cfg => __ksSrv.start(cfg), r.cfg); r.cfg.seed = res.seed;
  r.cmdT = setInterval(() => { if (!r.page || !r.q.length) return; const L = r.q.splice(0); r.page.evaluate(L => __ksSrv.cmds(L), L).catch(() => { }) }, 50);
  log('battle', r.code, 'started', r.mapName, act.map(s => s.k === 'h' ? s.name : 'AI' + s.d).join(' vs '));
  pushRoom(r);
  for (const s of act) if (s.k === 'h') send(clients.get(s.id), { t: 'start', cfg: r.cfg, you: s.team, code: r.code });
}

srv.listen(PORT, () => log(`Kinetic Strike server on http://localhost:${PORT}`));
process.on('SIGINT', async () => { for (const r of rooms.values()) await endRoom(r); process.exit(0) });
