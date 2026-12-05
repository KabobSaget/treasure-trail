// Treasure Trail API — a Cloudflare Worker that stores sales people post on Treasure Trail.
// Data lives in a Cloudflare D1 database (see schema.sql). No secrets are kept in this file:
// the Turnstile secret is a Worker secret (TURNSTILE_SECRET), and the moderation and hashing keys
// are random values the Worker creates in its own database on first use.
//
// Routes
//   GET    /health
//   GET    /sales?lat=..&lon=..&miles=25     posted sales near a point (active, not yet over)
//   GET    /sales/:id                         one sale
//   POST   /sales                             post a sale (Turnstile check, rate limit, address lookup)
//   DELETE /sales/:id                         seller removes their sale (Authorization: Bearer <seller key>)
//   POST   /sales/:id/report                  report a listing (3 reports hide it until reviewed)
//   GET    /admin/hide?id=..&sig=..           one-click hide link from the owner's alert email
//   GET    /admin/show?id=..&sig=..           undo a hide
// Scheduled: removes sales two days after they end, and old rate-limit rows.

const ALLOWED_ORIGINS = ['https://treasuretrail.pixelpeaktools.com', 'http://treasuretrail.pixelpeaktools.com'];
const TYPES = ['garage', 'yard', 'estate', 'moving', 'community', 'church'];
const STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
const OWNER_EMAIL = 'pixelpeaktools@gmail.com';
const FROM_EMAIL = 'treasuretrail@pixelpeaktools.com';
const SITE = 'https://treasuretrail.pixelpeaktools.com';
const API = 'https://treasuretrail-api.pixelpeaktools.com';
const MAX_POSTS_PER_DAY = 3;
const HIDE_AFTER_REPORTS = 3;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cors = corsHeaders(request);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      const parts = url.pathname.split('/').filter(Boolean);
      if (url.pathname === '/health') return json({ ok: true }, 200, cors);
      if (parts[0] === 'sales') {
        if (parts.length === 1 && request.method === 'GET') return await listSales(url, env, cors);
        if (parts.length === 1 && request.method === 'POST') return await createSale(request, env, ctx, cors);
        if (parts.length === 2 && request.method === 'GET') return await getSale(parts[1], env, cors);
        if (parts.length === 2 && request.method === 'DELETE') return await deleteSale(parts[1], request, env, cors);
        if (parts.length === 3 && parts[2] === 'report' && request.method === 'POST') return await reportSale(parts[1], request, env, ctx, cors);
      }
      if (parts[0] === 'admin' && request.method === 'GET' && (parts[1] === 'hide' || parts[1] === 'show')) return await adminToggle(parts[1], url, env);
      return json({ error: 'Not found.' }, 404, cors);
    } catch (e) {
      console.error(e);
      return json({ error: 'Something went wrong on our side. Please try again in a moment.' }, 500, cors);
    }
  },
  async scheduled(event, env) {
    const cutoff = isoDay(-2);
    await env.DB.prepare('DELETE FROM sales WHERE end_date < ?').bind(cutoff).run();
    await env.DB.prepare('DELETE FROM reports WHERE sale_id NOT IN (SELECT id FROM sales)').run();
    await env.DB.prepare("DELETE FROM posts WHERE created < datetime('now','-2 days')").run();
  }
};

/* ---------- private keys kept in the database ---------- */
let CONFIG = null;
async function config(env) {
  if (CONFIG) return CONFIG;
  for (const k of ['admin_secret', 'ip_salt']) await env.DB.prepare('INSERT OR IGNORE INTO config (key, value) VALUES (?, ?)').bind(k, randomId(40)).run();
  const { results } = await env.DB.prepare('SELECT key, value FROM config').all();
  CONFIG = Object.fromEntries(results.map(r => [r.key, r.value]));
  return CONFIG;
}

/* ---------- helpers ---------- */
function corsHeaders(request) {
  const o = request.headers.get('Origin');
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(o) ? o : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}
function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } });
}
function isoDay(offsetDays = 0) { const d = new Date(Date.now() + offsetDays * 864e5); return d.toISOString().slice(0, 10); }
async function sha256(text) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function hmac(secret, text) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text));
  return [...new Uint8Array(sig)].map(x => x.toString(16).padStart(2, '0')).join('');
}
function randomId(len) { const a = 'abcdefghijkmnpqrstuvwxyz23456789'; const r = crypto.getRandomValues(new Uint8Array(len)); return [...r].map(x => a[x % a.length]).join(''); }
function ipOf(request) { return request.headers.get('CF-Connecting-IP') || '0.0.0.0'; }
const clean = v => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
const hasLink = v => /(https?:\/\/|www\.|\.(com|net|org|ly|io)\b)/i.test(v);
const hasEmail = v => /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(v);
const PUBLIC_FIELDS = 'id,title,type,description,items,address,city,state,zip,lat,lon,start_date,end_date,start_time,end_time,created';
function milesBetween(a, b, c, d) { const R = 3958.8, r = x => x * Math.PI / 180; const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }

async function sendAlert(env, subject, text) {
  if (!env.EMAIL) return;
  try { await env.EMAIL.send({ to: OWNER_EMAIL, from: FROM_EMAIL, subject, text }); } catch (e) { console.error('email failed', e); }
}

/* ---------- routes ---------- */
async function listSales(url, env, cors) {
  const lat = parseFloat(url.searchParams.get('lat')), lon = parseFloat(url.searchParams.get('lon'));
  const miles = Math.min(100, Math.max(1, parseFloat(url.searchParams.get('miles')) || 25));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return json({ error: 'A location is required.' }, 400, cors);
  const dLat = miles / 69, dLon = miles / (69 * Math.max(0.2, Math.cos(lat * Math.PI / 180)));
  const { results } = await env.DB.prepare(
    `SELECT ${PUBLIC_FIELDS} FROM sales WHERE status = 'active' AND end_date >= ? AND lat BETWEEN ? AND ? AND lon BETWEEN ? AND ? LIMIT 400`
  ).bind(isoDay(-1), lat - dLat, lat + dLat, lon - dLon, lon + dLon).all();
  const sales = results.map(s => ({ ...s, miles: Math.round(milesBetween(lat, lon, s.lat, s.lon) * 10) / 10 }))
    .filter(s => s.miles <= miles)
    .sort((a, b) => a.start_date.localeCompare(b.start_date) || a.miles - b.miles)
    .slice(0, 100);
  return json({ sales }, 200, { ...cors, 'Cache-Control': 'public, max-age=60' });
}

async function getSale(id, env, cors) {
  if (!/^[a-z0-9]{10}$/.test(id)) return json({ error: 'Sale not found.' }, 404, cors);
  const s = await env.DB.prepare(`SELECT ${PUBLIC_FIELDS}, status FROM sales WHERE id = ?`).bind(id).first();
  if (!s) return json({ error: 'Sale not found. It may have ended or been removed.' }, 404, cors);
  return json({ sale: s }, 200, cors);
}

async function createSale(request, env, ctx, cors) {
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Please send the form again.' }, 400, cors); }
  if (b.website) return json({ error: 'Please send the form again.' }, 400, cors); // honeypot
  const s = {
    title: clean(b.title), type: clean(b.type), description: clean(b.description), items: clean(b.items),
    address: clean(b.address), city: clean(b.city), state: clean(b.state).toUpperCase(), zip: clean(b.zip),
    start_date: clean(b.start_date), end_date: clean(b.end_date) || clean(b.start_date), start_time: clean(b.start_time), end_time: clean(b.end_time)
  };
  const err = validate(s);
  if (err) return json({ error: err }, 422, cors);

  // Turnstile: proves a person filled in the form
  if (!env.TURNSTILE_SECRET) return json({ error: 'Posting opens very soon. Please try again later.' }, 503, cors);
  const ip = ipOf(request);
  const tv = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(b.turnstile || ''), remoteip: ip }) }).then(r => r.json()).catch(() => ({ success: false }));
  if (!tv.success) return json({ error: 'Please complete the "I am human" check and try again.' }, 403, cors);

  // Rate limit by a salted hash of the IP address (the address itself is never stored)
  const ipHash = await sha256((await config(env)).ip_salt + ip);
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM posts WHERE ip_hash = ? AND created > datetime('now','-1 day')").bind(ipHash).first();
  if (recent.n >= MAX_POSTS_PER_DAY) return json({ error: `You can post up to ${MAX_POSTS_PER_DAY} sales a day. Please try again tomorrow.` }, 429, cors);

  // Find the address on the map (OpenStreetMap Nominatim, one lookup per post)
  const q = new URLSearchParams({ street: s.address, city: s.city, state: s.state, postalcode: s.zip, countrycodes: 'us', format: 'jsonv2', limit: '1' });
  const geo = await fetch('https://nominatim.openstreetmap.org/search?' + q, { headers: { 'User-Agent': `TreasureTrail/1.0 (${SITE}; ${FROM_EMAIL})`, 'Accept-Language': 'en' } }).then(r => r.ok ? r.json() : []).catch(() => []);
  let lat, lon, approx = false;
  if (geo[0]) { lat = +geo[0].lat; lon = +geo[0].lon; }
  else {
    // fall back to the ZIP code centre so the sale still shows up nearby
    const z = new URLSearchParams({ postalcode: s.zip, countrycodes: 'us', format: 'jsonv2', limit: '1' });
    const g2 = await fetch('https://nominatim.openstreetmap.org/search?' + z, { headers: { 'User-Agent': `TreasureTrail/1.0 (${SITE}; ${FROM_EMAIL})` } }).then(r => r.ok ? r.json() : []).catch(() => []);
    if (!g2[0]) return json({ error: "We couldn't find that address or ZIP code. Please check it and try again." }, 422, cors);
    lat = +g2[0].lat; lon = +g2[0].lon; approx = true;
  }

  const id = randomId(10), key = randomId(24);
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO sales (id,title,type,description,items,address,city,state,zip,lat,lon,start_date,end_date,start_time,end_time,token_hash,ip_hash,status,reports,created)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'active',0,datetime('now'))`)
      .bind(id, s.title, s.type, s.description, s.items, s.address, s.city, s.state, s.zip, lat, lon, s.start_date, s.end_date, s.start_time, s.end_time, await sha256(key), ipHash),
    env.DB.prepare("INSERT INTO posts (ip_hash, created) VALUES (?, datetime('now'))").bind(ipHash)
  ]);
  const hide = `${API}/admin/hide?id=${id}&sig=${await hmac((await config(env)).admin_secret, 'hide:' + id)}`;
  ctx.waitUntil(sendAlert(env, `New sale posted: ${s.title}`,
    `A new sale was posted on Treasure Trail.\n\n${s.title} (${s.type})\n${s.address}, ${s.city}, ${s.state} ${s.zip}\n${s.start_date} to ${s.end_date}, ${s.start_time}–${s.end_time}\n\n${s.description}\nItems: ${s.items}\n\nIf this listing breaks the posting rules, hide it with one click:\n${hide}\n`));
  return json({ id, key, approx }, 201, cors);
}

function validate(s) {
  if (s.title.length < 4 || s.title.length > 80) return 'Give your sale a name between 4 and 80 characters.';
  if (!TYPES.includes(s.type)) return 'Choose a sale type.';
  if (s.address.length < 5 || s.address.length > 120) return 'Enter the street address of the sale.';
  if (s.city.length < 2 || s.city.length > 60) return 'Enter the city.';
  if (!STATES.includes(s.state)) return 'Choose a state.';
  if (!/^\d{5}$/.test(s.zip)) return 'Enter a 5-digit ZIP code.';
  if (s.description.length > 600) return 'Keep the description under 600 characters.';
  if (s.items.length > 200) return 'Keep the item list under 200 characters.';
  const day = /^\d{4}-\d{2}-\d{2}$/, time = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!day.test(s.start_date) || !day.test(s.end_date)) return 'Choose the sale dates.';
  if (!time.test(s.start_time) || !time.test(s.end_time)) return 'Choose the opening and closing times.';
  if (s.start_date < isoDay(-1)) return 'The sale date has already passed.';
  if (s.start_date > isoDay(90)) return 'Sales can be posted up to 90 days ahead.';
  if (s.end_date < s.start_date) return 'The last day must be on or after the first day.';
  if ((Date.parse(s.end_date) - Date.parse(s.start_date)) / 864e5 > 6) return 'A sale can run for up to 7 days.';
  if (s.end_date === s.start_date && s.end_time <= s.start_time) return 'Closing time must be after opening time.';
  for (const f of ['title', 'description', 'items']) {
    if (hasLink(s[f])) return 'Please leave out web links.';
    if (hasEmail(s[f])) return 'Please leave out email addresses. Shoppers will come to the address you posted.';
    if (/\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/.test(s[f])) return 'Please leave out phone numbers. Shoppers will come to the address you posted.';
  }
  return '';
}

async function deleteSale(id, request, env, cors) {
  const key = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!/^[a-z0-9]{10}$/.test(id) || !/^[a-z0-9]{24}$/.test(key)) return json({ error: 'This seller link is not valid.' }, 403, cors);
  const r = await env.DB.prepare('DELETE FROM sales WHERE id = ? AND token_hash = ?').bind(id, await sha256(key)).run();
  if (!r.meta.changes) return json({ error: 'This seller link is not valid, or the sale was already removed.' }, 403, cors);
  await env.DB.prepare('DELETE FROM reports WHERE sale_id = ?').bind(id).run();
  return json({ ok: true }, 200, cors);
}

async function reportSale(id, request, env, ctx, cors) {
  if (!/^[a-z0-9]{10}$/.test(id)) return json({ error: 'Sale not found.' }, 404, cors);
  let b = {}; try { b = await request.json(); } catch {}
  const reasons = ['scam', 'wrong', 'offensive', 'prohibited', 'other'];
  const reason = reasons.includes(b.reason) ? b.reason : 'other';
  const sale = await env.DB.prepare('SELECT id, title, status FROM sales WHERE id = ?').bind(id).first();
  if (!sale) return json({ error: 'Sale not found.' }, 404, cors);
  const ipHash = await sha256((await config(env)).ip_salt + ipOf(request));
  const ins = await env.DB.prepare("INSERT OR IGNORE INTO reports (sale_id, ip_hash, reason, created) VALUES (?,?,?,datetime('now'))").bind(id, ipHash, reason).run();
  if (ins.meta.changes) {
    await env.DB.prepare(`UPDATE sales SET reports = reports + 1, status = CASE WHEN reports + 1 >= ${HIDE_AFTER_REPORTS} THEN 'hidden' ELSE status END WHERE id = ?`).bind(id).run();
    const hide = `${API}/admin/hide?id=${id}&sig=${await hmac((await config(env)).admin_secret, 'hide:' + id)}`;
    const show = `${API}/admin/show?id=${id}&sig=${await hmac((await config(env)).admin_secret, 'show:' + id)}`;
    ctx.waitUntil(sendAlert(env, `Listing reported: ${sale.title}`, `Someone reported a Treasure Trail listing as "${reason}".\n\n${sale.title}\n${SITE}/#sale-${id}\n\nListings are hidden automatically after ${HIDE_AFTER_REPORTS} reports.\nHide it now: ${hide}\nShow it again: ${show}\n`));
  }
  return json({ ok: true }, 200, cors);
}

async function adminToggle(action, url, env) {
  const id = url.searchParams.get('id') || '', sig = url.searchParams.get('sig') || '';
  const good = /^[a-z0-9]{10}$/.test(id) && sig === await hmac((await config(env)).admin_secret, action + ':' + id);
  const page = (msg) => new Response(`<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Treasure Trail</title><body style="font:18px system-ui;max-width:32em;margin:15vh auto;padding:0 20px;text-align:center"><p style="font-size:40px">🧭</p><p>${msg}</p><p><a href="${SITE}">Back to Treasure Trail</a></p>`, { status: good ? 200 : 403, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } });
  if (!good) return page('This link is not valid.');
  const r = await env.DB.prepare('UPDATE sales SET status = ? WHERE id = ?').bind(action === 'hide' ? 'hidden' : 'active', id).run();
  if (!r.meta.changes) return page('That sale was not found. It may have ended or been removed.');
  return page(action === 'hide' ? 'The listing is now hidden.' : 'The listing is visible again.');
}
