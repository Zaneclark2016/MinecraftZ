const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store"
};

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...extra }
  });
}

function cors(response) {
  const headers = new Headers(response.headers);
  headers.set("access-control-allow-origin", "*");
  headers.set("access-control-allow-methods", "GET,POST,OPTIONS");
  headers.set("access-control-allow-headers", "content-type,authorization");
  headers.set("access-control-max-age", "86400");
  return new Response(response.body, { status: response.status, headers });
}

function randomToken(bytes = 32) {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(data, b => b.toString(16).padStart(2, "0")).join("");
}

async function hashToken(token) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}

// Staff ranks. 4 = top admin (only FIRST_ADMIN), 3 = admin, 2 = supervisor, 1 = mod.
const FIRST_ADMIN = "player666thegoat";
const RANK_NAMES = { 4: "Top admin", 3: "Admin", 2: "Supervisor", 1: "Mod" };

// Who is asking? Bearer <ADMIN_KEY> (emergency key, top admin), or Bearer <username>:<session token> for an account with a rank.
// Returns { ok, user, rank }.
async function adminAuth(request, env) {
  const given = (request.headers.get("authorization") || "").slice(7);
  if (env.ADMIN_KEY && given.length === env.ADMIN_KEY.length && given === env.ADMIN_KEY) return { ok: true, user: "(admin key)", rank: 4 };
  const i = given.indexOf(":");
  if (i < 3) return { ok: false };
  const user = given.slice(0, i).toLowerCase(), token = given.slice(i + 1);
  if (!/^[a-z0-9_]{3,16}$/.test(user) || !token) return { ok: false };
  let rank = 4;
  if (user !== FIRST_ADMIN) {
    const r = await env.REGISTRY.get(env.REGISTRY.idFromName("registry")).fetch("https://registry.internal/rank?u=" + user);
    const d = await r.json().catch(() => ({}));
    rank = Number(d.rank) || 0;
    if (rank < 1) return { ok: false };
  }
  const stub = env.ACCOUNTS.get(env.ACCOUNTS.idFromName("u:" + user));
  const c = await stub.fetch("https://account.internal/check", { method: "POST", headers: { authorization: "Bearer " + token, "content-type": "application/json" }, body: "{}" });
  const cd = await c.json().catch(() => ({}));
  if (!cd.ok) return { ok: false };
  return { ok: true, user, rank };
}

function validId(value) {
  return typeof value === "string" && /^[a-f0-9]{24}$/.test(value);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return cors(new Response(null, { status: 204 }));
    const url = new URL(request.url);
    const parts = url.pathname.split("/").filter(Boolean);

    try {
      if (url.pathname === "/api/health" && request.method === "GET") {
        return cors(json({ ok: true, service: "MinecraftZ Worlds API", version: 1 }));
      }

      if (url.pathname === "/api/worlds" && request.method === "POST") {
        const body = await request.json();
        const id = randomToken(12);
        const ownerToken = randomToken();
        const stub = env.WORLDS.get(env.WORLDS.idFromName(id));
        const result = await stub.fetch("https://world.internal/init", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            id,
            ownerHash: await hashToken(ownerToken),
            meta: {
              name: String(body.name || "My MinecraftZ World").slice(0, 48),
              visibility: body.visibility === "public" ? "public" : "private",
              created: Date.now(),
              settings: body.settings && typeof body.settings === "object" ? body.settings : {}
            }
          })
        });
        if (!result.ok) return cors(json({ error: "Could not create world." }, 500));
        if (body.visibility === "public") {
          await env.REGISTRY.get(env.REGISTRY.idFromName("registry")).fetch("https://registry.internal/touch", {
            method: "POST", body: JSON.stringify({ id, name: String(body.name || "My MinecraftZ World").slice(0, 48), mode: String((body.settings && body.settings.mode) || "creative").slice(0, 12) })
          });
        }
        return cors(json({ id, ownerToken }));
      }

      if (parts[0] === "api" && parts[1] === "account" && parts.length === 3) {
        const action = parts[2];
        let user = "";
        let body = {};
        if (request.method === "POST") body = await request.json().catch(() => ({}));
        user = String(body.username || url.searchParams.get("u") || "");
        if (user.includes("@")) return cors(json({ error: "@ is reserved for ranked users only." }, 400));
        if (!/^[A-Za-z0-9_]{3,16}$/.test(user)) return cors(json({ error: "Usernames are 3 to 16 letters, numbers or underscores." }, 400));
        if (!["register", "login", "logout", "data", "rename", "play"].includes(action)) return cors(json({ error: "Not found." }, 404));
        if ((action === "register" || action === "login" || action === "rename") && (typeof body.password !== "string" || body.password.length < 6 || body.password.length > 100)) {
          return cors(json({ error: "Passwords need 6 to 100 characters." }, 400));
        }
        if (action !== "logout") {
          const bres = await env.REGISTRY.get(env.REGISTRY.idFromName("registry")).fetch("https://registry.internal/banned?u=" + encodeURIComponent(user));
          const bd = await bres.json().catch(() => ({}));
          if (bd.banned) {
            const when = bd.until > 9e15 ? "permanently" : "until " + new Date(bd.until).toUTCString();
            return cors(json({ error: "This account is banned " + when + ". Reason: " + bd.reason }, 403));
          }
        }
        const stub = env.ACCOUNTS.get(env.ACCOUNTS.idFromName("u:" + user.toLowerCase()));
        const headers = new Headers({ "content-type": "application/json" });
        const auth = request.headers.get("authorization");
        if (auth) headers.set("authorization", auth);
        if (action === "rename") {
          const nu = String(body.newUsername || "");
          if (nu.includes("@")) return cors(json({ error: "@ is reserved for ranked users only." }, 400));
          if (!/^[A-Za-z0-9_]{3,16}$/.test(nu)) return cors(json({ error: "Usernames are 3 to 16 letters, numbers or underscores." }, 400));
          const call = (s, path, payload) => s.fetch("https://account.internal/" + path, { method: "POST", headers, body: JSON.stringify(payload) });
          if (nu.toLowerCase() === user.toLowerCase()) {
            return cors(await call(stub, "recase", { username: user, password: body.password, newUsername: nu }));
          }
          const ex = await call(stub, "export", { username: user, password: body.password });
          if (!ex.ok) return cors(ex);
          const exported = await ex.json();
          const newStub = env.ACCOUNTS.get(env.ACCOUNTS.idFromName("u:" + nu.toLowerCase()));
          const im = await call(newStub, "import", { username: nu, salt: exported.salt, hash: exported.hash, data: exported.data });
          if (!im.ok) return cors(im);
          await call(stub, "close", { username: user });
          return cors(im);
        }
        const res = await stub.fetch("https://account.internal/" + action + "?method=" + request.method, {
          method: "POST", headers, body: JSON.stringify({ ...body, username: user })
        });
        if (res.ok && (action === "login" || action === "register")) {
          try { await env.REGISTRY.get(env.REGISTRY.idFromName("registry")).fetch("https://registry.internal/noteacct", { method: "POST", body: JSON.stringify({ u: user }) }); } catch (e) {}
        }
        return cors(res);
      }

      if (url.pathname === "/api/presence" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        if (!body || typeof body.cid !== "string" || body.cid.length < 4) return cors(json({ error: "Bad request." }, 400));
        return cors(await env.REGISTRY.get(env.REGISTRY.idFromName("registry")).fetch("https://registry.internal/presence", { method: "POST", body: JSON.stringify(body) }));
      }

      if (url.pathname.startsWith("/api/admin/")) {
        const who = await adminAuth(request, env);
        if (!who.ok) return cors(json({ error: "Not an admin." }, 401));
        if (url.pathname === "/api/admin/me" && request.method === "GET") return cors(json({ admin: true, user: who.user, rank: who.rank, rankName: RANK_NAMES[who.rank], first: who.rank === 4 }));
        const reg = env.REGISTRY.get(env.REGISTRY.idFromName("registry"));
        if (url.pathname === "/api/admin/online" && request.method === "GET") {
          if (who.rank < 2) return cors(json({ error: "Your rank cannot see this." }, 403));
          return cors(await reg.fetch("https://registry.internal/online"));
        }
        if (url.pathname === "/api/admin/chat" && request.method === "GET") {
          if (who.rank < 2) return cors(json({ error: "Your rank cannot see this." }, 403));
          return cors(await reg.fetch("https://registry.internal/chat?wid=" + encodeURIComponent(url.searchParams.get("wid") || "")));
        }
        if (url.pathname === "/api/admin/lists" && request.method === "GET") return cors(await reg.fetch("https://registry.internal/admin-lists?by=" + encodeURIComponent(who.user) + "&rank=" + who.rank));
        if (url.pathname === "/api/admin/act" && request.method === "POST") {
          const ab = await request.json().catch(() => ({}));
          if (ab.action === "setrank" && Number(ab.rank) > 0) {   // never give a rank to a name nobody has registered (someone could register it later)
            const un = String(ab.username || "").toLowerCase();
            if (!/^[a-z0-9_]{3,16}$/.test(un)) return cors(json({ error: "Bad username." }, 400));
            const ex = await env.ACCOUNTS.get(env.ACCOUNTS.idFromName("u:" + un)).fetch("https://account.internal/exists", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
            const exd = await ex.json().catch(() => ({}));
            if (!exd.exists) return cors(json({ error: "There is no account with that username." }, 404));
          }
          return cors(await reg.fetch("https://registry.internal/admin-act", { method: "POST", body: JSON.stringify({ ...ab, _by: who.user, _rank: who.rank }) }));
        }
        return cors(json({ error: "Not found." }, 404));
      }

      if (url.pathname === "/api/codes" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        if (!/^[a-f0-9]{24}$/.test(String(body.cid || "")) || typeof body.token !== "string" || body.token.length < 32 || body.token.length > 200) return cors(json({ error: "Bad request." }, 400));
        return cors(await env.REGISTRY.get(env.REGISTRY.idFromName("registry")).fetch("https://registry.internal/code-new", { method: "POST", headers: { "x-ip": request.headers.get("cf-connecting-ip") || "?" }, body: JSON.stringify({ cid: body.cid, token: body.token }) }));
      }
      if (url.pathname.startsWith("/api/codes/") && request.method === "GET") {
        const code = url.pathname.slice(11).toUpperCase();
        if (!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) return cors(json({ error: "Not found." }, 404));
        return cors(await env.REGISTRY.get(env.REGISTRY.idFromName("registry")).fetch("https://registry.internal/code-get?c=" + code, { headers: { "x-ip": request.headers.get("cf-connecting-ip") || "?" } }));
      }

      if (url.pathname === "/api/realms" && request.method === "GET") {
        return cors(await env.REGISTRY.get(env.REGISTRY.idFromName("registry")).fetch("https://registry.internal/counts"));
      }

      if (url.pathname === "/api/public" && request.method === "GET") {
        return cors(await env.REGISTRY.get(env.REGISTRY.idFromName("registry")).fetch("https://registry.internal/list"));
      }

      if (parts[0] === "api" && parts[1] === "worlds" && validId(parts[2])) {
        const id = parts[2];
        const stub = env.WORLDS.get(env.WORLDS.idFromName(id));
        const headers = new Headers(request.headers);
        headers.set("x-world-id", id);

        if (parts.length === 3 && request.method === "GET") {
          return cors(await stub.fetch("https://world.internal/world" + url.search, { headers }));
        }
        if (parts[3] === "ping" && request.method === "POST") {
          const r = await stub.fetch("https://world.internal/ping", { method: "POST", headers });
          const info = await r.json();
          if (r.ok && info.visibility === "public") {
            await env.REGISTRY.get(env.REGISTRY.idFromName("registry")).fetch("https://registry.internal/touch", {
              method: "POST", body: JSON.stringify({ id, name: info.name, mode: info.mode })
            });
          }
          return cors(json({ ok: r.ok }, r.ok ? 200 : r.status));
        }
        if (parts[3] === "join" && request.method === "POST") {
          return cors(await stub.fetch("https://world.internal/join", {
            method: "POST", headers, body: request.body
          }));
        }
        if (parts[3] === "invites" && request.method === "POST") {
          const body = await request.json();
          const token = randomToken();
          const result = await stub.fetch("https://world.internal/invites", {
            method: "POST",
            headers,
            body: JSON.stringify({ role: body.role, token, tokenHash: await hashToken(token) })
          });
          const data = await result.json();
          return cors(json(result.ok ? { ...data, token } : data, result.status));
        }
        if (parts[3] === "meta" && request.method === "POST") {
          const r = await stub.fetch("https://world.internal/meta", { method: "POST", headers, body: request.body });
          const info = await r.json();
          if (r.ok) {
            const reg = env.REGISTRY.get(env.REGISTRY.idFromName("registry"));
            if (info.visibility === "public") {
              await reg.fetch("https://registry.internal/touch", { method: "POST", body: JSON.stringify({ id, name: info.name, mode: info.mode }) });
            } else {
              await reg.fetch("https://registry.internal/remove", { method: "POST", body: JSON.stringify({ id }) });
            }
          }
          return cors(json(r.ok ? { ok: true, visibility: info.visibility, name: info.name } : info, r.status));
        }
        if (parts[3] === "edits" && request.method === "POST") {
          return cors(await stub.fetch("https://world.internal/edits", {
            method: "POST", headers, body: request.body
          }));
        }
        if (parts[3] === "bans" && (request.method === "GET" || request.method === "POST")) {
          return cors(await stub.fetch("https://world.internal/bans", { method: request.method, headers, body: request.method === "POST" ? request.body : undefined }));
        }
        if (parts[3] === "signs" && request.method === "POST") {
          return cors(await stub.fetch("https://world.internal/signs", {
            method: "POST", headers, body: request.body
          }));
        }
        if (parts[3] === "players" && request.method === "POST") {
          return cors(await stub.fetch("https://world.internal/players", {
            method: "POST", headers, body: request.body
          }));
        }
      }

      return cors(json({ error: "Not found." }, 404));
    } catch (error) {
      return cors(json({ error: "Request failed.", detail: String(error).slice(0, 160) }, 400));
    }
  }
};

export class World {
  constructor(ctx) {
    this.ctx = ctx;
    this.sql = ctx.storage.sql;
    this.ver = Date.now();   // bumps on every edit/sign write; clients send ?v= so unchanged worlds cost no row reads
    // Durable Object storage on the free plan has a daily limit on rows read, so the world is read from SQL once per wake-up and
    // then kept in memory: writes go to SQL and to these maps, polls and player updates never touch SQL.
    this.worldRow = null;
    this.edits = null;       // Map "chunk\u0000index" -> { chunk, blockIndex, value }, loaded lazily
    this.signs = null;       // Map coords -> { coords, value }
    this.snap = null;        // cached { edits: [...], signs: [...] } built from the maps
    this.players = new Map();   // live player positions only live in memory
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS world (id TEXT PRIMARY KEY, owner_hash TEXT NOT NULL, meta TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS invites (token_hash TEXT PRIMARY KEY, role TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS edits (chunk TEXT NOT NULL, block_index INTEGER NOT NULL, value TEXT NOT NULL, PRIMARY KEY(chunk, block_index));
      CREATE TABLE IF NOT EXISTS signs (coords TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS players (
        player_id TEXT PRIMARY KEY, name TEXT NOT NULL,
        x REAL NOT NULL, y REAL NOT NULL, z REAL NOT NULL,
        yaw REAL NOT NULL, pitch REAL NOT NULL, seen_at INTEGER NOT NULL,
        dim INTEGER NOT NULL DEFAULT 0
      );
    `);
    try { this.sql.exec("ALTER TABLE players ADD COLUMN dim INTEGER NOT NULL DEFAULT 0"); } catch (e) {}
    this.sql.exec("CREATE TABLE IF NOT EXISTS wbans (who TEXT PRIMARY KEY, name TEXT NOT NULL, reason TEXT NOT NULL, at INTEGER NOT NULL)");
    this.kicks = new Map();   // player id -> { reason, ban }: told once on their next check-in
  }

  // is this player (by name or device id) banned from the world by its owner?
  banOf(pid, name) {
    const nm = String(name || "").toLowerCase().slice(0, 16);
    const r = this.sql.exec("SELECT reason FROM wbans WHERE who = ? OR who = ?", "n:" + nm, "p:" + String(pid || "")).toArray()[0];
    return r || null;
  }

  loadWorld() {
    if (!this.worldRow) {
      const row = this.sql.exec("SELECT id, owner_hash, meta FROM world LIMIT 1").toArray()[0];
      if (!row) return null;
      this.worldRow = { id: row.id, owner_hash: row.owner_hash, meta: JSON.parse(row.meta) };
    }
    return this.worldRow;
  }

  loadContent() {
    if (!this.edits) {
      this.edits = new Map();
      for (const r of this.sql.exec("SELECT chunk, block_index AS blockIndex, value FROM edits").toArray()) {
        this.edits.set(r.chunk + "\u0000" + r.blockIndex, { chunk: r.chunk, blockIndex: r.blockIndex, value: r.value });
      }
      this.signs = new Map();
      for (const r of this.sql.exec("SELECT coords, value FROM signs").toArray()) this.signs.set(r.coords, { coords: r.coords, value: r.value });
    }
  }

  async fetch(request) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/init" && request.method === "POST") {
        const body = await request.json();
        this.sql.exec(
          "INSERT OR IGNORE INTO world (id, owner_hash, meta) VALUES (?, ?, ?)",
          body.id, body.ownerHash, JSON.stringify(body.meta)
        );
        this.worldRow = null;
        return json({ ok: true });
      }

      const world = this.loadWorld();
      if (!world) return json({ error: "World not found." }, 404);
      const meta = world.meta;

      if (url.pathname === "/join" && request.method === "POST") {
        const body = await request.json();
        const bn = this.banOf(body.pid, body.name);
        if (bn) {
          return json({ error: "You are banned from this world." + (bn.reason ? " Reason: " + bn.reason : "") }, 403);
        }
        if (meta.visibility === "public" && !body.invite) return json({ id: world.id, meta, role: "builder" });
        const tokenHash = await hashToken(String(body.invite || ""));
        const invite = this.sql.exec("SELECT role FROM invites WHERE token_hash = ?", tokenHash).toArray()[0];
        if (!invite) return json({ error: "That invite code is invalid or has been revoked." }, 403);
        return json({ id: world.id, meta, role: invite.role });
      }

      const auth = request.headers.get("authorization") || "";
      const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
      const tokenHash = token ? await hashToken(token) : "";
      const isOwner = !!tokenHash && tokenHash === world.owner_hash;
      const invite = tokenHash
        ? this.sql.exec("SELECT role FROM invites WHERE token_hash = ?", tokenHash).toArray()[0]
        : null;
      const role = isOwner ? "owner" : invite?.role || (meta.visibility === "public" ? "builder" : null);

      if (url.pathname === "/ping" && request.method === "POST") {
        if (!role) return json({ error: "Not allowed." }, 403);
        return json({ ok: true, visibility: meta.visibility, name: meta.name, mode: (meta.settings && meta.settings.mode) || "creative" });
      }

      if (url.pathname === "/players" && request.method === "POST") {
        if (!role) return json({ error: "An invite is required to share player presence." }, 403);
        const body = await request.json();
        const id = String(body.id || "");
        const name = String(body.name || "Player").replace(/[\u0000-\u001f]/g, "").slice(0, 16) || "Player";
        const values = [body.x, body.y, body.z, body.yaw, body.pitch].map(Number);
        const dim = body.dim === 1 ? 1 : 0;
        const cart = body.cart === 3 ? 3 : body.cart === 2 ? 2 : body.cart === 1 ? 1 : 0;   // 3 = in a boat
        if (!/^[A-Za-z0-9_-]{8,64}$/.test(id) ||
            !values.every(Number.isFinite) ||
            Math.abs(values[0]) > 5000000 || values[1] < 0 || values[1] > 512 ||
            Math.abs(values[2]) > 5000000 || Math.abs(values[3]) > 1000 || Math.abs(values[4]) > 1000 ||
            (body.dim !== undefined && body.dim !== 0 && body.dim !== 1)) {
          return json({ error: "Invalid player position." }, 400);
        }
        const now = Date.now();
        if (!isOwner) {
          const kk = this.kicks.get(id);
          if (kk) { this.kicks.delete(id); this.players.delete(id); return json({ ok: false, kicked: true, ban: !!kk.ban, reason: kk.reason }); }
          const bn = this.banOf(id, name);
          if (bn) { this.players.delete(id); return json({ ok: false, kicked: true, ban: true, reason: bn.reason }); }
        }
        for (const [pid, q] of this.players) if (q.seen_at < now - 12000) this.players.delete(pid);
        const ar = Array.isArray(body.ar) ? body.ar.slice(0, 4).map((v) => (Number.isInteger(v) && v > 0 && v < 1000 ? v : 0)) : [0, 0, 0, 0];
        const lk = /^[0-9a-f]{6}\.[0-9a-f]{6}\.[slkb]\.[0-9a-f]{6}\.[0-9a-f]{6}\.[0-9a-f]{6}\.[0-9a-f]{6}(\.[0-9]{4})?$/.test(String(body.lk || "")) ? String(body.lk) : "";
        this.players.set(id, { id, name, x: values[0], y: values[1], z: values[2], yaw: values[3], pitch: values[4], dim, cart, ar, lk, seen_at: now });
        const players = [...this.players.values()].sort((a, b) => b.seen_at - a.seen_at).slice(0, 8)
          .map((q) => ({ id: q.id, name: q.name, x: q.x, y: q.y, z: q.z, yaw: q.yaw, pitch: q.pitch, dim: q.dim, cart: q.cart | 0, ar: q.ar || [0, 0, 0, 0], lk: q.lk || "" }));
        return json({ ok: true, players });
      }

      if (url.pathname === "/bans") {
        if (!isOwner) return json({ error: "Only the world owner can do that." }, 403);
        if (request.method === "GET") {
          const rows = this.sql.exec("SELECT DISTINCT name FROM wbans ORDER BY name").toArray();
          return json({ bans: rows.map((r) => r.name) });
        }
        const b = await request.json();
        const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f]/g, "").slice(0, n);
        const name = clean(b.name, 16), low = name.toLowerCase(), reason = clean(b.reason, 80), act = b.action;
        if (!low) return json({ error: "Give a player name." }, 400);
        const now = Date.now();
        for (const [pid, q] of this.players) if (q.seen_at < now - 12000) this.players.delete(pid);
        const here = [...this.players.values()].filter((q) => String(q.name).toLowerCase() === low);
        if (act === "kick") {
          if (!here.length) return json({ error: "No player called " + name + " is in that world right now." }, 404);
          for (const q of here) this.kicks.set(q.id, { reason, ban: false });
          return json({ ok: true, name: here[0].name });
        }
        if (act === "ban") {
          if (this.sql.exec("SELECT COUNT(*) AS n FROM wbans").toArray()[0].n > 300) return json({ error: "The ban list is full." }, 400);
          this.sql.exec("INSERT OR REPLACE INTO wbans (who, name, reason, at) VALUES (?, ?, ?, ?)", "n:" + low, name, reason, now);
          for (const q of here) { this.sql.exec("INSERT OR REPLACE INTO wbans (who, name, reason, at) VALUES (?, ?, ?, ?)", "p:" + q.id, name, reason, now); this.kicks.set(q.id, { reason, ban: true }); }
          return json({ ok: true, name: here.length ? here[0].name : name, present: here.length > 0 });
        }
        if (act === "unban") {
          const n = this.sql.exec("SELECT COUNT(*) AS n FROM wbans WHERE lower(name) = ?", low).toArray()[0].n;
          if (!n) return json({ error: "Nobody banned is called " + name + "." }, 404);
          this.sql.exec("DELETE FROM wbans WHERE lower(name) = ?", low);
          return json({ ok: true });
        }
        return json({ error: "Unknown action." }, 400);
      }

      if (url.pathname === "/world" && request.method === "GET") {
        if (meta.visibility !== "public" && !role) return json({ error: "This world is private. An invite is required." }, 403);
        if (url.searchParams.get("v") === String(this.ver)) return json({ unchanged: true, ver: this.ver, role: role || "visitor" });
        if (!this.snap) {
          this.loadContent();
          this.snap = { edits: [...this.edits.values()], signs: [...this.signs.values()] };
        }
        return json({ id: world.id, meta, role: role || "visitor", ver: this.ver, edits: this.snap.edits, signs: this.snap.signs });
      }

      if (url.pathname === "/invites" && request.method === "POST") {
        if (!isOwner) return json({ error: "Only the owner can create invites." }, 403);
        const body = await request.json();
        if (!["builder", "visitor"].includes(body.role)) return json({ error: "Role must be builder or visitor." }, 400);
        this.sql.exec("INSERT INTO invites (token_hash, role) VALUES (?, ?)", body.tokenHash, body.role);
        return json({ ok: true, role: body.role });
      }

      if (url.pathname === "/meta" && request.method === "POST") {
        if (!isOwner) return json({ error: "Only the world's creator can change its settings." }, 403);
        const body = await request.json();
        const next = { ...meta, settings: { ...(meta.settings || {}) } };
        if (typeof body.name === "string") {
          const nm = body.name.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 48);
          if (nm) next.name = nm;
        }
        if (body.visibility === "public" || body.visibility === "private") next.visibility = body.visibility;
        const st = body.settings && typeof body.settings === "object" ? body.settings : {};
        if (["peaceful", "normal", "hard"].includes(st.difficulty)) next.settings.difficulty = st.difficulty;
        if (typeof st.mobs === "boolean") next.settings.mobs = st.mobs;
        if (typeof st.pvp === "boolean") next.settings.pvp = st.pvp;
        if (typeof st.keepInv === "boolean") next.settings.keepInv = st.keepInv;
        this.sql.exec("UPDATE world SET meta = ? WHERE id = ?", JSON.stringify(next), world.id);
        this.worldRow = null;
        this.ver++; this.snap = null;
        return json({ ok: true, visibility: next.visibility, name: next.name, mode: (next.settings && next.settings.mode) || "creative" });
      }

      if (url.pathname === "/edits" && request.method === "POST") {
        if (!isOwner && role !== "builder") return json({ error: "You do not have building permission." }, 403);
        const body = await request.json();
        if (!Array.isArray(body.edits) || body.edits.length > 250) return json({ error: "Send up to 250 edits per request." }, 400);
        for (const edit of body.edits) {
          if (typeof edit.chunk !== "string" || edit.chunk.length > 80 ||
              !Number.isInteger(edit.blockIndex) || edit.blockIndex < 0 ||
              typeof edit.value !== "string" || edit.value.length > 100) continue;
          this.sql.exec(
            "INSERT INTO edits (chunk, block_index, value) VALUES (?, ?, ?) ON CONFLICT(chunk, block_index) DO UPDATE SET value = excluded.value",
            edit.chunk, edit.blockIndex, edit.value
          );
          if (this.edits) this.edits.set(edit.chunk + "\u0000" + edit.blockIndex, { chunk: edit.chunk, blockIndex: edit.blockIndex, value: edit.value });
        }
        this.ver++; this.snap = null;
        return json({ ok: true, saved: body.edits.length });
      }

      if (url.pathname === "/signs" && request.method === "POST") {
        if (!isOwner && role !== "builder") return json({ error: "You do not have building permission." }, 403);
        const body = await request.json();
        if (!Array.isArray(body.signs) || body.signs.length > 100) return json({ error: "Send up to 100 signs per request." }, 400);
        for (const sign of body.signs) {
          if (typeof sign.coords !== "string" || sign.coords.length > 100 ||
              typeof sign.value !== "string" || sign.value.length > (sign.value.includes('"t":"#cmd ') ? 8000 : 1000)) continue;
          this.sql.exec(
            "INSERT INTO signs (coords, value) VALUES (?, ?) ON CONFLICT(coords) DO UPDATE SET value = excluded.value",
            sign.coords, sign.value
          );
          if (this.signs) this.signs.set(sign.coords, { coords: sign.coords, value: sign.value });
        }
        this.ver++; this.snap = null;
        return json({ ok: true, saved: body.signs.length });
      }

      return json({ error: "Not found." }, 404);
    } catch (error) {
      return json({ error: "World request failed.", detail: String(error).slice(0, 160) }, 400);
    }
  }
}

export class Registry {
  constructor(ctx) {
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS pub (id TEXT PRIMARY KEY, name TEXT NOT NULL, mode TEXT NOT NULL, created INTEGER NOT NULL, seen INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS online (cid TEXT PRIMARY KEY, name TEXT NOT NULL, acct TEXT NOT NULL, state TEXT NOT NULL, world TEXT NOT NULL, kind TEXT NOT NULL, mode TEXT NOT NULL, seen INTEGER NOT NULL)");
    try { this.sql.exec("ALTER TABLE online ADD COLUMN wid TEXT NOT NULL DEFAULT ''"); } catch (e) {}
    this.sql.exec("CREATE TABLE IF NOT EXISTS codes (code TEXT PRIMARY KEY, cid TEXT NOT NULL, token TEXT NOT NULL, created INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS accts (username TEXT PRIMARY KEY, last_seen INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS bans (username TEXT PRIMARY KEY, until INTEGER NOT NULL, reason TEXT NOT NULL, at INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS admins (username TEXT PRIMARY KEY, at INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS ranks (username TEXT PRIMARY KEY, rank INTEGER NOT NULL, setby TEXT NOT NULL, at INTEGER NOT NULL)");
    try { this.sql.exec("INSERT OR IGNORE INTO ranks (username, rank, setby, at) SELECT username, 3, 'migrated', at FROM admins"); } catch (e) {}   // v5.77 admins become admins (rank 3)
    try { this.sql.exec("ALTER TABLE online ADD COLUMN own INTEGER NOT NULL DEFAULT 0"); } catch (e) {}
    this.sql.exec("CREATE TABLE IF NOT EXISTS kicks (cid TEXT PRIMARY KEY, reason TEXT NOT NULL, at INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS msgs (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL, text TEXT NOT NULL, at INTEGER NOT NULL, delivered INTEGER NOT NULL DEFAULT 0)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS worldbans (wid TEXT NOT NULL, who TEXT NOT NULL, label TEXT NOT NULL, wname TEXT NOT NULL, until INTEGER NOT NULL, reason TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (wid, who))");
    this.sql.exec("CREATE TABLE IF NOT EXISTS chatlog (id INTEGER PRIMARY KEY AUTOINCREMENT, wid TEXT NOT NULL, name TEXT NOT NULL, acct TEXT NOT NULL, text TEXT NOT NULL, at INTEGER NOT NULL, admin INTEGER NOT NULL DEFAULT 0, sender TEXT NOT NULL DEFAULT '')");
    this.sql.exec("CREATE INDEX IF NOT EXISTS chatlog_wid ON chatlog (wid, id)");
    try { this.sql.exec("ALTER TABLE msgs ADD COLUMN sender TEXT NOT NULL DEFAULT ''"); } catch (e) {}
  }
  rankOf(u) {
    u = String(u || "").toLowerCase();
    if (u === FIRST_ADMIN) return 4;
    const r = this.sql.exec("SELECT rank FROM ranks WHERE username = ?", u).toArray()[0];
    return r ? r.rank : 0;
  }
  ownsWorld(by, wid) {   // is this staff member currently in that world as its owner or host?
    if (!wid) return false;
    return this.sql.exec("SELECT 1 AS x FROM online WHERE lower(acct) = ? AND wid = ? AND own = 1 AND state = 'world' AND seen > ?", String(by).toLowerCase(), wid, Date.now() - 60000).toArray().length > 0;
  }
  rl(ip, max) {   // simple per-IP limit: at most `max` calls per minute
    const now = Date.now();
    if (!this.rlMap) this.rlMap = new Map();
    if (this.rlMap.size > 5000) this.rlMap.clear();
    const k = String(ip || "?"), e = this.rlMap.get(k);
    if (!e || now - e.t > 60000) { this.rlMap.set(k, { t: now, n: 1 }); return true; }
    e.n++; return e.n <= max;
  }
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/touch" && request.method === "POST") {
      const b = await request.json();
      const now = Date.now();
      this.sql.exec(
        "INSERT INTO pub (id, name, mode, created, seen) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name=excluded.name, mode=excluded.mode, seen=excluded.seen",
        String(b.id), String(b.name || "World").replace(/[\u0000-\u001f]/g, "").slice(0, 48), String(b.mode || "creative").slice(0, 12), now, now
      );
      return json({ ok: true });
    }
    if (url.pathname === "/remove" && request.method === "POST") {
      const b = await request.json();
      this.sql.exec("DELETE FROM pub WHERE id = ?", String(b.id));
      return json({ ok: true });
    }
    if (url.pathname === "/presence" && request.method === "POST") {
      const b = await request.json();
      const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f]/g, "").slice(0, n);
      const now = Date.now();
      const cid = clean(b.cid, 40), acct = clean(b.acct, 16), wid = clean(b.wid, 40);
      if (b.state === "gone") { this.sql.exec("DELETE FROM online WHERE cid = ?", cid); return json({ ok: true }); }   // the tab was closed
      const inWorld = b.state === "world";
      this.sql.exec(
        "INSERT INTO online (cid, name, acct, state, world, kind, mode, seen, wid, own) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(cid) DO UPDATE SET name=excluded.name, acct=excluded.acct, state=excluded.state, world=excluded.world, kind=excluded.kind, mode=excluded.mode, seen=excluded.seen, wid=excluded.wid, own=excluded.own",
        cid, clean(b.name, 16).replace(/@/g, "") || "Player", acct, inWorld ? "world" : "menu", clean(b.world, 48), clean(b.kind, 12), clean(b.mode, 12), now, wid, inWorld && b.own ? 1 : 0
      );
      if (Math.random() < 0.05) this.sql.exec("DELETE FROM online WHERE seen < ?", now - 600000);
      const low = acct.toLowerCase();
      if (low) {
        this.sql.exec("INSERT INTO accts (username, last_seen) VALUES (?, ?) ON CONFLICT(username) DO UPDATE SET last_seen = excluded.last_seen", low, now);
        const ban = this.sql.exec("SELECT until, reason FROM bans WHERE username = ?", low).toArray()[0];
        if (ban && ban.until > now) return json({ ok: true, kick: { type: "ban", until: ban.until, reason: ban.reason } });
        if (ban) this.sql.exec("DELETE FROM bans WHERE username = ?", low);
      }
      const pk = this.sql.exec("SELECT reason FROM kicks WHERE cid = ?", cid).toArray()[0];
      if (pk) { this.sql.exec("DELETE FROM kicks WHERE cid = ?", cid); return json({ ok: true, kick: { type: "kick", reason: pk.reason } }); }
      if (inWorld && wid) {
        const wb = this.sql.exec("SELECT until, reason FROM worldbans WHERE wid = ? AND (who = ? OR who = ?) AND until > ?", wid, low || "-", "c:" + cid.split(".")[0], now).toArray()[0];
        if (wb) return json({ ok: true, kick: { type: "worldban", until: wb.until, reason: wb.reason } });
      }
      let extra = {};
      if (inWorld && wid) {
        // chat lines this player sent (kept 24 hours, for staff to read) and admin chat lines for this world
        if (Array.isArray(b.chat) && clean(b.kind, 12) !== "solo") {
          const nm = clean(b.name, 16).replace(/@/g, "") || "Player";
          for (const t of b.chat.slice(0, 3)) {
            const text = clean(t, 120).trim();
            if (text) this.sql.exec("INSERT INTO chatlog (wid, name, acct, text, at, admin) VALUES (?, ?, ?, ?, ?, 0)", wid, nm, acct, text, now);
          }
          this.sql.exec("DELETE FROM chatlog WHERE wid = ? AND id <= COALESCE((SELECT id FROM chatlog WHERE wid = ? ORDER BY id DESC LIMIT 1 OFFSET 150), 0)", wid, wid);
        }
        if (Math.random() < 0.02) this.sql.exec("DELETE FROM chatlog WHERE at < ?", now - 86400000);
        const top = this.sql.exec("SELECT COALESCE(MAX(id), 0) AS m FROM chatlog WHERE wid = ? AND admin = 1", wid).toArray()[0].m;
        extra.ccn = top;
        if (b.cc !== undefined && b.cc !== null) extra.ac = this.sql.exec("SELECT id, text FROM chatlog WHERE wid = ? AND admin = 1 AND id > ? ORDER BY id LIMIT 5", wid, Math.floor(Number(b.cc) || 0)).toArray();
      }
      if (low) {   // admin messages waiting for this account are handed over once
        const pend = this.sql.exec("SELECT id, text, at FROM msgs WHERE username = ? AND delivered = 0 ORDER BY id LIMIT 5", low).toArray();
        if (pend.length) {
          for (const m of pend) this.sql.exec("UPDATE msgs SET delivered = ? WHERE id = ?", now, m.id);
          return json({ ok: true, msgs: pend, ...extra });
        }
      }
      return json({ ok: true, ...extra });
    }
    if (url.pathname === "/code-new" && request.method === "POST") {
      if (!this.rl(request.headers.get("x-ip"), 20)) return json({ error: "Too many requests. Wait a minute." }, 429);
      const b = await request.json();
      const old = this.sql.exec("SELECT code FROM codes WHERE cid = ? AND token = ?", String(b.cid), String(b.token)).toArray()[0];
      if (old) return json({ code: old.code });
      if (this.sql.exec("SELECT COUNT(*) AS n FROM codes").toArray()[0].n > 50000) return json({ error: "Too many codes." }, 503);
      const AL = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      for (let tries = 0; tries < 8; tries++) {
        const a = crypto.getRandomValues(new Uint8Array(8));
        let c = ""; for (let i = 0; i < 8; i++) { c += AL[a[i] % 32]; if (i === 3) c += "-"; }
        if (this.sql.exec("SELECT 1 FROM codes WHERE code = ?", c).toArray().length) continue;
        this.sql.exec("INSERT INTO codes (code, cid, token, created) VALUES (?, ?, ?, ?)", c, String(b.cid), String(b.token), Date.now());
        return json({ code: c });
      }
      return json({ error: "Try again." }, 503);
    }
    if (url.pathname === "/code-get") {
      if (!this.rl(request.headers.get("x-ip"), 30)) return json({ error: "Too many tries. Wait a minute." }, 429);
      const r = this.sql.exec("SELECT cid, token FROM codes WHERE code = ?", url.searchParams.get("c") || "").toArray()[0];
      if (!r) return json({ error: "Not found." }, 404);
      return json({ c: r.cid, t: r.token });
    }
    if (url.pathname === "/counts") {
      const rows = this.sql.exec("SELECT wid, COUNT(*) AS n FROM online WHERE state = 'world' AND wid != '' AND seen > ? GROUP BY wid", Date.now() - 120000).toArray();
      const counts = {}; for (const r of rows) counts[r.wid] = r.n;
      return json({ counts });
    }
    if (url.pathname === "/banned") {
      const u = String(url.searchParams.get("u") || "").toLowerCase();
      const ban = this.sql.exec("SELECT until, reason FROM bans WHERE username = ?", u).toArray()[0];
      if (ban && ban.until > Date.now()) return json({ banned: true, until: ban.until, reason: ban.reason });
      return json({ banned: false });
    }
    if (url.pathname === "/noteacct" && request.method === "POST") {
      const b = await request.json();
      this.sql.exec("INSERT INTO accts (username, last_seen) VALUES (?, ?) ON CONFLICT(username) DO UPDATE SET last_seen = excluded.last_seen", String(b.u || "").toLowerCase().slice(0, 16), Date.now());
      return json({ ok: true });
    }
    if (url.pathname === "/rank") return json({ rank: this.rankOf(url.searchParams.get("u")) });
    if (url.pathname === "/admin-act" && request.method === "POST") {
      const b = await request.json();
      const now = Date.now();
      const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f]/g, "").slice(0, n);
      const mins = Math.max(0, Math.min(5256000, Number(b.minutes) || 0));
      const until = mins > 0 ? now + mins * 60000 : Number.MAX_SAFE_INTEGER;
      const reason = clean(b.reason, 120) || "No reason given";
      const R = Number(b._rank) || 0, by = String(b._by || "").toLowerCase();
      const deny = (m) => json({ error: m || "Your rank cannot do that." }, 403);
      const okUser = (v) => { const u = clean(v, 16).toLowerCase(); return /^[a-z0-9_]{3,16}$/.test(u) ? u : ""; };
      if (R < 1) return deny();
      if (b.action === "setrank") {
        // admins and the top admin can give any rank below their own to anyone below them; supervisors can only give Mod to someone with no rank
        if (R < 2) return deny("Mods cannot change ranks.");
        const u = okUser(b.username); if (!u) return json({ error: "Bad username." }, 400);
        const N = Math.floor(Number(b.rank)); if (!(N >= 0 && N <= 3)) return json({ error: "Bad rank." }, 400);
        if (u === FIRST_ADMIN || u === by) return deny("You cannot change that account's rank.");
        const T = this.rankOf(u);
        if (T >= R) return deny("You can only change the rank of someone below you.");
        if (R < 3 && (T > 0 || N === 0)) return deny("Only admins can change or remove an existing rank. Supervisors can only give the Mod rank to someone with no rank.");
        if (N >= R) return deny("You can only give ranks below your own.");
        if (N === T) return json({ ok: true });
        if (N === 0) this.sql.exec("DELETE FROM ranks WHERE username = ?", u);
        else this.sql.exec("INSERT INTO ranks (username, rank, setby, at) VALUES (?, ?, ?, ?) ON CONFLICT(username) DO UPDATE SET rank = excluded.rank, setby = excluded.setby, at = excluded.at", u, N, by, now);
        return json({ ok: true });
      }
      if (b.action === "ban" || b.action === "unban") {
        if (R < 4) return deny("Only the top admin can ban or unban accounts.");
        const u = okUser(b.username); if (!u) return json({ error: "Bad username." }, 400);
        if (b.action === "unban") { this.sql.exec("DELETE FROM bans WHERE username = ?", u); return json({ ok: true }); }
        if (this.rankOf(u) > 0) return json({ error: "Staff cannot be banned. Take their rank away first." }, 400);
        this.sql.exec("INSERT INTO accts (username, last_seen) VALUES (?, ?) ON CONFLICT(username) DO NOTHING", u, 0);
        this.sql.exec("INSERT INTO bans (username, until, reason, at) VALUES (?, ?, ?, ?) ON CONFLICT(username) DO UPDATE SET until = excluded.until, reason = excluded.reason, at = excluded.at", u, until, reason, now);
        return json({ ok: true });
      }
      if (b.action === "message") {
        const u = okUser(b.username), text = clean(String(b.text || "").replace(/[\r\n]+/g, " "), 400).trim();
        if (!u) return json({ error: "Bad username." }, 400);
        if (!text) return json({ error: "Write a message first." }, 400);
        if (this.sql.exec("SELECT COUNT(*) AS n FROM msgs WHERE username = ? AND delivered = 0", u).toArray()[0].n >= 5) return json({ error: "That player already has 5 unread messages." }, 400);
        this.sql.exec("INSERT INTO accts (username, last_seen) VALUES (?, ?) ON CONFLICT(username) DO NOTHING", u, 0);
        this.sql.exec("INSERT INTO msgs (username, text, at, sender) VALUES (?, ?, ?, ?)", u, text, now, by);
        return json({ ok: true });
      }
      if (b.action === "delmsg") {
        const id = Math.floor(Number(b.id) || 0);
        if (R >= 3) this.sql.exec("DELETE FROM msgs WHERE id = ? AND delivered = 0", id);
        else this.sql.exec("DELETE FROM msgs WHERE id = ? AND delivered = 0 AND sender = ?", id, by);
        return json({ ok: true });
      }
      if (R < 2) return deny("Mods can only send private messages.");
      if (b.action === "chatsend") {
        if (R < 3) return deny("Supervisors can read world chat but not write in it.");
        const wid = clean(b.wid, 40), text = clean(String(b.text || "").replace(/[\r\n]+/g, " "), 120).trim();
        if (!wid || !text) return json({ error: "Pick a world and write a message." }, 400);
        if (!this.sql.exec("SELECT 1 AS x FROM online WHERE wid = ? AND state = 'world' AND seen > ? LIMIT 1", wid, now - 60000).toArray().length) return json({ error: "Nobody is in that world right now." }, 400);
        this.sql.exec("INSERT INTO chatlog (wid, name, acct, text, at, admin, sender) VALUES (?, '@admin', ?, ?, ?, 1, ?)", wid, by, text, now, by);
        return json({ ok: true });
      }
      // supervisors may only act in worlds they own; admins and the top admin in any world
      const worldOk = (wid) => R >= 3 || this.ownsWorld(by, wid);
      if (b.action === "kick") {
        const cid = clean(b.cid, 40); if (!cid) return json({ error: "Missing player." }, 400);
        const t = this.sql.exec("SELECT acct, wid FROM online WHERE cid = ?", cid).toArray()[0];
        if (R < 3 && !(t && worldOk(t.wid))) return deny("Supervisors can only kick people from worlds they own.");
        if (t && t.acct && this.rankOf(t.acct) >= R) return deny("You cannot kick someone of your rank or higher.");
        this.sql.exec("INSERT OR REPLACE INTO kicks (cid, reason, at) VALUES (?, ?, ?)", cid, clean(b.reason, 120) || "Removed by an admin", now);
        return json({ ok: true });
      }
      if (b.action === "worldban") {
        const wid = clean(b.wid, 40), who = clean(b.who, 48);
        if (!wid || !who) return json({ error: "Missing world or player." }, 400);
        if (!worldOk(wid)) return deny("Supervisors can only ban people from worlds they own.");
        if (!who.toLowerCase().startsWith("c:") && this.rankOf(who) >= R) return deny("You cannot ban someone of your rank or higher.");
        this.sql.exec("INSERT OR REPLACE INTO worldbans (wid, who, label, wname, until, reason, at) VALUES (?, ?, ?, ?, ?, ?, ?)", wid, who.toLowerCase().startsWith("c:") ? who.split(".")[0] : who.toLowerCase(), clean(b.label, 24), clean(b.wname, 48), until, reason, now);
        return json({ ok: true });
      }
      if (b.action === "worldunban") {
        const wid = clean(b.wid, 40);
        if (!worldOk(wid)) return deny("Supervisors can only change bans in worlds they own.");
        this.sql.exec("DELETE FROM worldbans WHERE wid = ? AND who = ?", wid, clean(b.who, 48));
        return json({ ok: true });
      }
      return json({ error: "Unknown action." }, 400);
    }
    if (url.pathname === "/admin-lists") {
      const now = Date.now();
      const R = Number(url.searchParams.get("rank")) || 0, by = (url.searchParams.get("by") || "").toLowerCase();
      this.sql.exec("DELETE FROM worldbans WHERE until < ?", now);
      this.sql.exec("DELETE FROM msgs WHERE at < ?", now - 30 * 86400000);
      // mods only see the messages they sent themselves
      const msgs = R >= 2 ? this.sql.exec("SELECT id, username, text, at, delivered, sender AS sent_by FROM msgs ORDER BY id DESC LIMIT 100").toArray() : this.sql.exec("SELECT id, username, text, at, delivered, sender AS sent_by FROM msgs WHERE sender = ? ORDER BY id DESC LIMIT 100", by).toArray();
      if (R < 2) return json({ accounts: [], worldbans: [], msgs, ranks: [], now });
      const accounts = this.sql.exec("SELECT a.username, a.last_seen, b.until AS ban_until, b.reason AS ban_reason, (SELECT COUNT(*) FROM online o WHERE lower(o.acct) = a.username AND o.seen > ?) AS online FROM accts a LEFT JOIN bans b ON b.username = a.username AND b.until > ? ORDER BY online DESC, a.last_seen DESC LIMIT 300", now - 60000, now).toArray();
      const worldbans = this.sql.exec("SELECT wid, who, label, wname, until, reason FROM worldbans ORDER BY at DESC LIMIT 200").toArray();
      const ranks = [{ username: FIRST_ADMIN, rank: 4 }].concat(this.sql.exec("SELECT username, rank FROM ranks ORDER BY rank DESC, username").toArray());
      return json({ accounts, worldbans, msgs, ranks, now });
    }
    if (url.pathname === "/chat") {
      const wid = (url.searchParams.get("wid") || "").slice(0, 40);
      const rows = this.sql.exec("SELECT id, name, acct, text, at, admin, sender FROM chatlog WHERE wid = ? ORDER BY id DESC LIMIT 80", wid).toArray().reverse();
      return json({ chat: rows, now: Date.now() });
    }
    if (url.pathname === "/online") {
      const now = Date.now();
      const rows = this.sql.exec("SELECT cid, name, acct, state, world, kind, mode, seen, wid, own FROM online WHERE seen > ? ORDER BY state DESC, name", now - 60000).toArray();
      return json({ online: rows, now });
    }
    if (url.pathname === "/list") {
      const now = Date.now();
      this.sql.exec("DELETE FROM pub WHERE seen < ?", now - 30 * 86400000);
      const rows = this.sql.exec("SELECT id, name, mode, created, seen FROM pub ORDER BY seen DESC LIMIT 40").toArray();
      return json({ worlds: rows, now });
    }
    return json({ error: "Not found." }, 404);
  }
}

async function pbkdf2Hex(password, saltHex) {
  const salt = new Uint8Array(saltHex.match(/../g).map(h => parseInt(h, 16)));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, key, 256);
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, "0")).join("");
}

function sameString(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export class Account {
  constructor(ctx) {
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS acct (id INTEGER PRIMARY KEY CHECK (id = 1), username TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, created INTEGER NOT NULL, data TEXT NOT NULL DEFAULT '[]', fails INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS play (id INTEGER PRIMARY KEY CHECK (id = 1), sid TEXT NOT NULL, at INTEGER NOT NULL);
    `);
  }

  async newSession() {
    const token = randomToken();
    this.sql.exec("INSERT INTO sessions (token_hash, created) VALUES (?, ?)", await hashToken(token), Date.now());
    this.sql.exec("DELETE FROM sessions WHERE token_hash NOT IN (SELECT token_hash FROM sessions ORDER BY created DESC LIMIT 8)");
    return token;
  }

  async authed(request) {
    const auth = request.headers.get("authorization") || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (!token) return false;
    const row = this.sql.exec("SELECT token_hash FROM sessions WHERE token_hash = ?", await hashToken(token)).toArray()[0];
    return !!row;
  }

  async fetch(request) {
    const url = new URL(request.url);
    const action = url.pathname.slice(1);
    try {
      const body = await request.json().catch(() => ({}));
      const row = this.sql.exec("SELECT * FROM acct WHERE id = 1").toArray()[0];

      if (action === "check") return json({ ok: !!row && await this.authed(request) });
      if (action === "exists") return json({ exists: !!row });

      if (action === "register") {
        if (row) return json({ error: "That username is taken." }, 409);
        const salt = randomToken(16);
        const hash = await pbkdf2Hex(body.password, salt);
        this.sql.exec("INSERT INTO acct (id, username, salt, hash, created) VALUES (1, ?, ?, ?, ?)", body.username, salt, hash, Date.now());
        return json({ ok: true, username: body.username, token: await this.newSession(), worlds: [] });
      }

      if (action === "login") {
        if (!row) return json({ error: "Wrong username or password." }, 403);
        if (row.locked_until > Date.now()) return json({ error: "Too many wrong tries. Wait a few minutes and try again." }, 429);
        const hash = await pbkdf2Hex(body.password, row.salt);
        if (!sameString(hash, row.hash)) {
          const fails = row.fails + 1;
          this.sql.exec("UPDATE acct SET fails = ?, locked_until = ? WHERE id = 1", fails >= 5 ? 0 : fails, fails >= 5 ? Date.now() + 15 * 60000 : 0);
          return json({ error: "Wrong username or password." }, 403);
        }
        this.sql.exec("UPDATE acct SET fails = 0, locked_until = 0 WHERE id = 1");
        return json({ ok: true, username: row.username, token: await this.newSession(), worlds: JSON.parse(row.data || "[]") });
      }

      if (action === "import") {
        if (row) return json({ error: "That username is taken." }, 409);
        this.sql.exec("INSERT INTO acct (id, username, salt, hash, created, data) VALUES (1, ?, ?, ?, ?, ?)", body.username, String(body.salt), String(body.hash), Date.now(), String(body.data || "[]"));
        return json({ ok: true, username: body.username, token: await this.newSession(), worlds: JSON.parse(body.data || "[]") });
      }

      if (!row || !(await this.authed(request))) return json({ error: "Please log in again." }, 401);

      if (action === "export" || action === "recase") {
        if (row.locked_until > Date.now()) return json({ error: "Too many wrong tries. Wait a few minutes and try again." }, 429);
        const h = await pbkdf2Hex(String(body.password || ""), row.salt);
        if (!sameString(h, row.hash)) {
          const fails = row.fails + 1;
          this.sql.exec("UPDATE acct SET fails = ?, locked_until = ? WHERE id = 1", fails >= 5 ? 0 : fails, fails >= 5 ? Date.now() + 15 * 60000 : 0);
          return json({ error: "Wrong password." }, 403);
        }
        this.sql.exec("UPDATE acct SET fails = 0, locked_until = 0 WHERE id = 1");
        if (action === "recase") {
          this.sql.exec("UPDATE acct SET username = ? WHERE id = 1", body.newUsername);
          return json({ ok: true, username: body.newUsername, worlds: JSON.parse(row.data || "[]") });
        }
        return json({ ok: true, salt: row.salt, hash: row.hash, data: row.data });
      }

      if (action === "close") {
        this.sql.exec("DELETE FROM acct WHERE id = 1");
        this.sql.exec("DELETE FROM sessions");
        return json({ ok: true });
      }

      if (action === "logout") {
        const auth = request.headers.get("authorization") || "";
        this.sql.exec("DELETE FROM sessions WHERE token_hash = ?", await hashToken(auth.slice(7)));
        return json({ ok: true });
      }

      if (action === "play") {
        const sid = String(body.sid || "").slice(0, 40);
        if (!sid) return json({ error: "Missing session." }, 400);
        const cur = this.sql.exec("SELECT sid FROM play WHERE id = 1").toArray()[0];
        if (body.claim || !cur) {
          this.sql.exec("INSERT OR REPLACE INTO play (id, sid, at) VALUES (1, ?, ?)", sid, Date.now());
          return json({ ok: true, active: true });
        }
        return json({ ok: true, active: cur.sid === sid });
      }

      if (action === "data") {
        if (url.searchParams.get("method") === "GET") return json({ ok: true, worlds: JSON.parse(row.data || "[]") });
        if (!Array.isArray(body.worlds) || body.worlds.length > 100) return json({ error: "Too many worlds." }, 400);
        const text = JSON.stringify(body.worlds);
        if (text.length > 400000) return json({ error: "Too much data." }, 400);
        this.sql.exec("UPDATE acct SET data = ? WHERE id = 1", text);
        return json({ ok: true, saved: body.worlds.length });
      }

      return json({ error: "Not found." }, 404);
    } catch (error) {
      return json({ error: "Account request failed.", detail: String(error).slice(0, 160) }, 400);
    }
  }
}
