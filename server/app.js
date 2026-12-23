"use strict";
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto"), zlib = require("node:zlib"), { promisify } = require("node:util");
const deviceOf = require("./device.js"), XMAS = require("../schema.js"), pages = require("./pages.js");
const scrypt = promisify(crypto.scrypt), br = promisify(zlib.brotliCompress), gz = promisify(zlib.gzip);
const DAY = 864e5, SESSION = 30 * DAY, MB = 1 << 20;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml" };
const RESERVED = new Set("api u assets mau sua xem-thu dang-nhap dang-ky dang-xuat cua-toi admin quan-tri login register logout static public favicon robots health tro-giup gioi-thieu trang-chu index www".split(" "));
const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/;
class Bad extends Error { constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; } }
const rid = n => crypto.randomBytes(n).toString("hex"), sha = s => crypto.createHash("sha256").update(s).digest("hex");

module.exports = (cfg, db) => {
  const { ROOT, dev } = cfg;
  /* ---------- mật khẩu và phiên ---------- */
  const hashPw = async pw => { const salt = crypto.randomBytes(16), k = await scrypt(pw.normalize("NFKC"), salt, 32, { N: 16384, r: 8, p: 1 }); return salt.toString("hex") + ":" + k.toString("hex"); };
  const checkPw = async (pw, h) => { const [s, k] = h.split(":"), b = Buffer.from(k, "hex"), a = await scrypt(pw.normalize("NFKC"), Buffer.from(s, "hex"), 32, { N: 16384, r: 8, p: 1 }); return crypto.timingSafeEqual(a, b); };
  const DUMMY = rid(16) + ":" + rid(32);
  const hits = new Map(); /* chặn dò mật khẩu: đếm theo khóa trong một khoảng thời gian */
  const limit = (key, max, ms) => { const now = Date.now(), h = hits.get(key); if (!h || h.end < now) { hits.set(key, { n: 1, end: now + ms }); return; } if (++h.n > max) throw new Bad(429, `Thử quá nhiều lần. Đợi ${Math.max(1, Math.ceil((h.end - now) / 6e4))} phút rồi thử lại.`); };
  const sweep = setInterval(() => { const now = Date.now(); for (const [k, h] of hits) if (h.end < now) hits.delete(k); db.run("DELETE FROM sessions WHERE expires<?", now); }, 6e5); sweep.unref();
  const isTls = req => !!req.socket.encrypted || (cfg.trustProxy && req.headers["x-forwarded-proto"] === "https");
  const ip = req => cfg.trustProxy && req.headers["x-forwarded-for"] ? String(req.headers["x-forwarded-for"]).split(",").pop().trim() : req.socket.remoteAddress;
  const CK = "gs_" + (dev ? "dev" : "sid");
  const cookie = (req, v, age) => `${CK}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${isTls(req) ? "; Secure" : ""}`;
  const userOf = req => { const m = new RegExp(`(?:^|;\\s*)${CK}=([a-f0-9]{64})`).exec(req.headers.cookie || ""); if (!m) return null; const u = db.get("SELECT u.id,u.username FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?", sha(m[1]), Date.now()); return u ? { ...u, token: m[1] } : null; };
  const signIn = (req, res, id) => { const t = rid(32); db.run("INSERT INTO sessions(token,user_id,expires) VALUES(?,?,?)", sha(t), id, Date.now() + SESSION); res.setHeader("Set-Cookie", cookie(req, t, SESSION / 1000)); };

  /* ---------- vào ra ---------- */
  const body = (req, max) => new Promise((ok, no) => { const a = []; let n = 0, over = false; req.on("data", c => { if (over) return; n += c.length; if (n > max) { over = true; a.length = 0; no(new Bad(413, "Dữ liệu gửi lên quá lớn.")); req.resume(); return; } a.push(c); }); req.on("end", () => over || ok(Buffer.concat(a))); req.on("error", no); });
  const json = async req => { if (!/^application\/json/.test(req.headers["content-type"] || "")) throw new Bad(415, "Yêu cầu không đúng định dạng."); try { const v = JSON.parse((await body(req, 512 * 1024)).toString("utf8")); if (v && typeof v === "object") return v; } catch (e) { if (e instanceof Bad) throw e; } throw new Bad(400, "Yêu cầu không đúng định dạng."); };
  const send = (res, status, v) => { res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }); res.end(JSON.stringify(v)); };
  const go = (res, to) => { res.writeHead(303, { Location: to, "Cache-Control": "no-store" }); res.end(); };
  const enc = async (req, buf) => { const a = String(req.headers["accept-encoding"] || ""); if (dev || buf.length < 1200) return [buf]; if (/\bbr\b/.test(a)) return [await br(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }), "br"]; if (/\bgzip\b/.test(a)) return [await gz(buf), "gzip"]; return [buf]; };
  const html = async (req, res, make, status = 200, o = {}) => { const nonce = crypto.randomBytes(16).toString("base64"), s = make(nonce); const [b, e] = await enc(req, Buffer.from(s));
    res.writeHead(status, { "Content-Type": TYPES[".html"], "Cache-Control": "no-store", Vary: "Accept-Encoding", ...(e ? { "Content-Encoding": e } : {}), ...(o.noindex ? { "X-Robots-Tag": "noindex" } : {}),
      "Content-Security-Policy": `default-src 'none'; script-src 'self' 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'` }); res.end(b); };

  /* ---------- tệp tĩnh ---------- */
  const cache = new Map();
  const pub = { "/schema.js": path.join(ROOT, "schema.js"), "/santa.js": path.join(ROOT, "santa.js"), "/photos.js": path.join(ROOT, "photos.js") };
  const file = async (req, res, f, forever) => { let c = cache.get(f); if (!c || dev) { let b; try { b = await fs.promises.readFile(f); } catch { throw new Bad(404, "Không có tệp này."); } c = { b, tag: `"${sha(b).slice(0, 20)}"`, z: {} }; if (!dev) cache.set(f, c); }
    const ext = path.extname(f), text = /\.(js|css|svg)$/.test(f), h = { "Content-Type": TYPES[ext] || "application/octet-stream", ETag: c.tag, "Cache-Control": dev ? "no-cache" : forever || /[?&]v=/.test(req.url) || ext === ".woff2" ? "public, max-age=31536000, immutable" : "public, max-age=300, must-revalidate", Vary: "Accept-Encoding" };
    if (req.headers["if-none-match"] === c.tag) { res.writeHead(304, h); return res.end(); }
    let b = c.b; if (text) { const k = /\bbr\b/.test(req.headers["accept-encoding"] || "") ? "br" : "gzip"; c.z[k] ??= enc(req, b); const [z, e] = await c.z[k]; b = z; if (e) h["Content-Encoding"] = e; }
    h["Content-Length"] = b.length; res.writeHead(200, h); req.method === "HEAD" ? res.end() : res.end(b); };
  const tags = new Map(), ver = rel => { if (!dev && tags.has(rel)) return tags.get(rel); const u = rel + "?v=" + sha(fs.readFileSync(pub[rel] || path.join(ROOT, "public", rel.replace(/^\/assets\//, "")))).slice(0, 10); tags.set(rel, u); return u; };
  const P = pages({ cfg, ver, XMAS });
  const base = req => { if (cfg.publicUrl) return cfg.publicUrl; const host = String(req.headers.host || "localhost").replace(/[^\w.:\[\]-]/g, ""), name = host.replace(/:\d+$/, ""), port = /:\d+$/.exec(host)?.[0] || ""; const l = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(name) ? cfg.lan()[0] : null; return `${isTls(req) ? "https" : "http"}://${l ? l + port : host}`; };

  /* ---------- trang Giáng sinh ---------- */
  const defName = "Giáng sinh của tôi";
  const own = (u, id) => { const s = db.get("SELECT * FROM sites WHERE id=? AND user_id=?", String(id), u.id); if (!s) throw new Bad(404, "Không tìm thấy trang này trong tài khoản của bạn."); return s; };
  const pubSite = (s, req) => ({ id: s.id, title: s.title, slug: s.slug, url: s.slug ? base(req) + "/" + s.slug : null, live: !!s.live, dirty: !!s.live && s.live_rev !== s.rev, thumb: s.thumb, views: s.views, updated: s.updated, rev: s.rev });
  const title = v => { const t = String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, 60); return t || defName; };
  const slugState = (slug, id) => { slug = String(slug || "").trim().toLowerCase(); if (!SLUG.test(slug) || /--/.test(slug)) return { ok: false, slug, why: "Dùng 3 đến 40 ký tự gồm chữ không dấu, số và dấu gạch nối." }; if (RESERVED.has(slug)) return { ok: false, slug, why: "Đường dẫn này hệ thống đang dùng. Chọn tên khác nhé." };
    const t = db.get("SELECT id FROM sites WHERE slug=?", slug); if (t && t.id !== id) { const free = []; for (const x of [slug + "-2", slug + "-2026", slug + "-noel", "noel-" + slug, slug + "-24"]) if (free.length < 3 && SLUG.test(x) && !db.get("SELECT 1 FROM sites WHERE slug=?", x)) free.push(x); return { ok: false, slug, taken: true, why: "Đường dẫn này đã có người dùng.", free }; } return { ok: true, slug }; };
  const saveImage = async (req, u) => { const b = await body(req, 4 * MB); const ext = b.length > 24 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? "jpg" : b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" ? "png" : b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" ? "webp" : null; if (!ext) throw new Bad(415, "Chỉ nhận ảnh JPEG, PNG hoặc WebP.");
    const used = db.get("SELECT COUNT(*) n, COALESCE(SUM(size),0) s FROM images WHERE user_id=?", u.id); if (used.n >= 400 || used.s > 200 * MB) throw new Bad(413, "Tài khoản đã hết chỗ chứa ảnh. Xóa bớt trang cũ rồi thử lại."); const name = rid(16) + "." + ext; await fs.promises.writeFile(path.join(db.uploads, name), b, { flag: "wx" }); db.run("INSERT INTO images(name,user_id,size,created) VALUES(?,?,?,?)", name, u.id, b.length, Date.now()); return "/u/" + name; };
  /* xóa ảnh không còn trang nào dùng, chừa ảnh mới tải trong một ngày */
  const gc = () => { const used = new Set(); for (const s of db.all("SELECT draft,live,thumb FROM sites")) for (const m of `${s.draft} ${s.live} ${s.thumb}`.matchAll(/\/u\/([a-f0-9]{32}\.\w+)/g)) used.add(m[1]); for (const i of db.all("SELECT name FROM images WHERE created<?", Date.now() - DAY)) if (!used.has(i.name)) { db.run("DELETE FROM images WHERE name=?", i.name); fs.rm(path.join(db.uploads, i.name), { force: true }, () => {}); } };
  gc(); setInterval(gc, DAY).unref();

  /* ---------- thông báo chọn vé ---------- */
  const ears = new Map(); /* các cửa sổ đang mở của từng tài khoản */
  const picks = u => ({ items: db.all("SELECT p.id,p.site_id site,s.title,p.ticket,p.prev,p.device,p.own,p.seen,p.updated FROM picks p JOIN sites s ON s.id=p.site_id WHERE s.user_id=? ORDER BY p.updated DESC LIMIT 60", u).map(x => ({ ...x, own: !!x.own, seen: !!x.seen })), unread: db.get("SELECT COUNT(*) n FROM picks p JOIN sites s ON s.id=p.site_id WHERE s.user_id=? AND p.seen=0", u).n });
  const ring = u => { for (const r of ears.get(u) || []) r.write(`data: ${JSON.stringify(picks(u))}\n\n`); };
  const beat = setInterval(() => { for (const l of ears.values()) for (const r of l) r.write(": \n\n"); }, 25e3); beat.unref();
  const api = async (req, res, p, url) => {
    if (req.method !== "GET") { const o = req.headers.origin; if (o) { let h; try { h = new URL(o).host; } catch {} if (h !== req.headers.host && o !== cfg.publicUrl) throw new Bad(403, "Yêu cầu đến từ trang khác nên bị từ chối."); } else if (req.headers["sec-fetch-site"] && !/^(same-origin|none)$/.test(req.headers["sec-fetch-site"])) throw new Bad(403, "Yêu cầu đến từ trang khác nên bị từ chối."); }
    const R = req.method + " " + p;
    if (R === "POST /api/register") { limit("reg:" + ip(req), 20, 36e5); const b = await json(req), n = String(b.username || "").trim().toLowerCase(), pw = String(b.password || "");
      if (!/^[a-z0-9_.]{3,24}$/.test(n)) throw new Bad(400, "Tên đăng nhập dài 3 đến 24 ký tự, gồm chữ không dấu, số, dấu chấm hoặc gạch dưới.", { field: "username" }); if (pw.length < 8 || pw.length > 200) throw new Bad(400, "Mật khẩu cần ít nhất 8 ký tự.", { field: "password" });
      const h = await hashPw(pw); let r; try { r = db.run("INSERT INTO users(username,hash,created) VALUES(?,?,?)", n, h, Date.now()); } catch (e) { if (/UNIQUE/.test(e.message)) throw new Bad(409, "Tên đăng nhập này đã có người dùng.", { field: "username" }); throw e; } signIn(req, res, Number(r.lastInsertRowid)); return send(res, 201, { username: n }); }
    if (R === "POST /api/login") { const b = await json(req), n = String(b.username || "").trim().toLowerCase().slice(0, 40), pw = String(b.password || "").slice(0, 200); limit("in:" + ip(req), 40, 6e5); limit("in:" + ip(req) + ":" + n, 8, 6e5);
      const u = db.get("SELECT * FROM users WHERE username=?", n), ok = await checkPw(pw, u ? u.hash : DUMMY); if (!u || !ok) throw new Bad(401, "Tên đăng nhập hoặc mật khẩu chưa đúng."); hits.delete("in:" + ip(req) + ":" + n); signIn(req, res, u.id); return send(res, 200, { username: u.username }); }
    /* người xem không cần tài khoản. Tên vé lấy từ bản đã đăng, không tin chữ gửi lên. Không lưu địa chỉ IP. */
    if (R === "POST /api/pick") { limit("pick:" + ip(req), 40, 6e5); const b = await json(req), s = db.get("SELECT id,user_id,live FROM sites WHERE slug=? AND live IS NOT NULL", String(b.slug || "").slice(0, 40)); if (!s) throw new Bad(404, "Trang này không còn được chia sẻ."); const c = XMAS.normalize(JSON.parse(s.live)); if (!c.flow.notify) return send(res, 200, {}); if (!/^[a-f0-9]{32}$/.test(b.vid || "")) throw new Bad(400, "Yêu cầu không đúng định dạng.");
      const L = c.ticketsList, k = L[b.i]?.t === b.t ? L[b.i] : L.find(x => x.t === b.t); if (!Number.isInteger(b.i) || !k) throw new Bad(400, "Vé này không còn nữa."); const v = sha(s.id + b.vid), old = db.get("SELECT ticket,prev FROM picks WHERE site_id=? AND visitor=?", s.id, v), own = +(userOf(req)?.id === s.user_id);
      if (old && old.ticket === k.t) return send(res, 200, {}); if (!old && db.get("SELECT COUNT(*) n FROM picks WHERE site_id=?", s.id).n >= 500) return send(res, 200, {});
      db.run("INSERT INTO picks(site_id,visitor,ticket,prev,device,own,seen,updated) VALUES(?,?,?,NULL,?,?,0,?) ON CONFLICT(site_id,visitor) DO UPDATE SET prev=ticket,ticket=excluded.ticket,device=excluded.device,own=excluded.own,seen=0,updated=excluded.updated", s.id, v, k.t, deviceOf(req.headers["user-agent"], b.model), own, Date.now()); ring(s.user_id); return send(res, 201, {}); }
    const u = userOf(req); if (R === "POST /api/logout") { if (u) db.run("DELETE FROM sessions WHERE token=?", sha(u.token)); res.setHeader("Set-Cookie", cookie(req, "", 0)); return send(res, 200, {}); }
    if (!u) throw new Bad(401, "Phiên đăng nhập đã hết. Đăng nhập lại nhé.");
    if (R === "GET /api/picks") return send(res, 200, picks(u.id));
    if (R === "POST /api/picks/seen") { db.run("UPDATE picks SET seen=1 WHERE seen=0 AND site_id IN (SELECT id FROM sites WHERE user_id=?)", u.id); ring(u.id); return send(res, 200, {}); }
    if (R === "GET /api/events") { const l = ears.get(u.id) || new Set(); if (l.size >= 12) throw new Bad(429, "Đang mở quá nhiều cửa sổ."); ears.set(u.id, l); l.add(res); res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", "X-Accel-Buffering": "no" }); res.write(`retry: 3000\ndata: ${JSON.stringify(picks(u.id))}\n\n`); req.on("close", () => { l.delete(res); if (!l.size && ears.get(u.id) === l) ears.delete(u.id); }); return; }
    if (R === "GET /api/sites") return send(res, 200, { sites: db.all("SELECT * FROM sites WHERE user_id=? ORDER BY updated DESC", u.id).map(s => pubSite(s, req)) });
    if (R === "POST /api/sites") { const b = await json(req); if (db.get("SELECT COUNT(*) n FROM sites WHERE user_id=?", u.id).n >= 50) throw new Bad(409, "Mỗi tài khoản có tối đa 50 trang. Xóa bớt trang cũ rồi tạo tiếp."); const from = b.from ? own(u, b.from) : null, id = rid(8), now = Date.now();
      db.run("INSERT INTO sites(id,user_id,title,draft,thumb,created,updated) VALUES(?,?,?,?,?,?,?)", id, u.id, title(from ? "Bản sao của " + from.title : b.title), from ? from.draft : JSON.stringify(XMAS.defaults()), from ? from.thumb : null, now, now); return send(res, 201, { id }); }
    if (R === "GET /api/slug") return send(res, 200, slugState(url.searchParams.get("slug"), url.searchParams.get("id")));
    if (R === "POST /api/images") { limit("img:" + u.id, 120, 36e5); return send(res, 201, { url: await saveImage(req, u) }); }
    const m = /^\/api\/sites\/([a-f0-9]{16})(?:\/(publish|unpublish|thumb))?$/.exec(p); if (!m) throw new Bad(404, "Không có địa chỉ này."); const s = own(u, m[1]), act = m[2];
    if (!act && req.method === "GET") return send(res, 200, { site: pubSite(s, req), draft: JSON.parse(s.draft) });
    if (!act && req.method === "PUT") { const b = await json(req); if (b.rev !== s.rev && !b.force) throw new Bad(409, "Trang này vừa được sửa ở một cửa sổ khác.", { rev: s.rev }); const d = b.draft ? JSON.stringify(XMAS.normalize(b.draft)) : s.draft, t = b.title === undefined ? s.title : title(b.title);
      if (d === s.draft && t === s.title) return send(res, 200, { site: pubSite(s, req) }); const rev = d === s.draft ? s.rev : s.rev + 1; db.run("UPDATE sites SET draft=?,title=?,rev=?,updated=? WHERE id=?", d, t, rev, Date.now(), s.id); return send(res, 200, { site: pubSite(own(u, s.id), req) }); }
    if (!act && req.method === "DELETE") { db.run("DELETE FROM sites WHERE id=?", s.id); return send(res, 200, {}); }
    if (act === "publish" && req.method === "POST") { const b = await json(req), st = slugState(b.slug, s.id); if (!st.ok) throw new Bad(st.taken ? 409 : 400, st.why, st); try { db.run("UPDATE sites SET slug=?,live=draft,live_rev=rev,published=? WHERE id=?", st.slug, Date.now(), s.id); } catch (e) { if (/UNIQUE/.test(e.message)) throw new Bad(409, "Đường dẫn này đã có người dùng."); throw e; } return send(res, 200, { site: pubSite(own(u, s.id), req) }); }
    if (act === "unpublish" && req.method === "POST") { db.run("UPDATE sites SET live=NULL,live_rev=NULL,slug=NULL,published=NULL WHERE id=?", s.id); return send(res, 200, { site: pubSite(own(u, s.id), req) }); }
    if (act === "thumb" && req.method === "POST") { limit("th:" + u.id, 300, 36e5); const t = await saveImage(req, u); if (s.thumb && !db.get("SELECT 1 FROM sites WHERE thumb=? AND id<>?", s.thumb, s.id)) { const n = s.thumb.slice(3); db.run("DELETE FROM images WHERE name=?", n); fs.rm(path.join(db.uploads, n), { force: true }, () => {}); } db.run("UPDATE sites SET thumb=? WHERE id=?", t, s.id); return send(res, 200, { thumb: t }); }
    throw new Bad(405, "Không hỗ trợ thao tác này."); };

  /* dev: tự tải lại trang khi sửa tệp phía trình duyệt */
  const live = new Set(); let watcher = [];
  if (dev && !cfg.quiet) { let h; const ping = () => { clearTimeout(h); h = setTimeout(() => { for (const r of live) r.write("data: 1\n\n"); }, 120); }; try { watcher = [fs.watch(path.join(ROOT, "public"), { recursive: process.platform !== "linux" }, ping), fs.watch(ROOT, (_, f) => { if (/^(index\.html|schema\.js|photos\.js)$/.test(f || "")) ping(); })]; } catch {} }

  const route = async (req, res) => {
    const url = new URL(req.url, "http://x"); let p; try { p = decodeURIComponent(url.pathname); } catch { throw new Bad(400, "Địa chỉ không hợp lệ."); }
    if (p.startsWith("/api/")) return api(req, res, p, url);
    if (req.method !== "GET" && req.method !== "HEAD") throw new Bad(405, "Không hỗ trợ thao tác này.");
    if (dev && p === "/__dev") { res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" }); res.write("\n"); live.add(res); req.on("close", () => live.delete(res)); return; }
    if (Object.hasOwn(pub, p)) return file(req, res, pub[p]);
    let m; if (m = /^\/assets\/((?:[a-z0-9-]+\/)?[\w.-]+\.(?:js|css|woff2|svg|jpg))$/i.exec(p)) return file(req, res, path.join(ROOT, "public", m[1]));
    if (m = /^\/u\/([a-f0-9]{32}\.(?:jpg|png|webp))$/.exec(p)) return file(req, res, path.join(db.uploads, m[1]), true);
    if (p === "/favicon.ico") return go(res, "/assets/icon.svg"); if (p === "/health") return send(res, 200, { ok: true, env: cfg.env });
    if (p === "/robots.txt") { res.writeHead(200, { "Content-Type": "text/plain" }); return res.end("User-agent: *\nDisallow: /\n"); }
    if (p.length > 1 && p.endsWith("/")) return go(res, p.replace(/^\/+/, "/").replace(/\/+$/, "") || "/");
    const u = userOf(req);
    if (p === "/") return u ? go(res, "/cua-toi") : html(req, res, n => P.landing(n));
    if (p === "/mau") return html(req, res, n => P.scene(n, { config: XMAS.defaults(), title: "Bản mẫu", base: base(req) }));
    if (p === "/dang-nhap" || p === "/dang-ky") return u ? go(res, "/cua-toi") : html(req, res, n => P.auth(n, p === "/dang-ky"));
    if (p === "/cua-toi") return u ? html(req, res, n => P.mine(n, u, db.all("SELECT * FROM sites WHERE user_id=? ORDER BY updated DESC", u.id).map(s => pubSite(s, req)))) : go(res, "/dang-nhap");
    if (m = /^\/(sua|xem-thu)\/([a-f0-9]{16})$/.exec(p)) { if (!u) return go(res, "/dang-nhap?tiep=" + encodeURIComponent(p)); const s = own(u, m[2]), d = XMAS.normalize(JSON.parse(s.draft)); return m[1] === "sua" ? html(req, res, n => P.editor(n, u, pubSite(s, req), d, base(req))) : html(req, res, n => P.scene(n, { config: d, edit: url.searchParams.has("edit"), base: base(req), title: d.text.title })); }
    if (m = /^\/([a-z0-9-]+)$/i.exec(p)) { const s = db.get("SELECT * FROM sites WHERE slug=? AND live IS NOT NULL", m[1]); if (s) { if (req.method === "GET" && (!u || u.id !== s.user_id)) db.run("UPDATE sites SET views=views+1 WHERE id=?", s.id); const c = XMAS.normalize(JSON.parse(s.live)); return html(req, res, n => P.scene(n, { config: c, title: c.text.title, base: base(req), slug: s.slug, thumb: s.thumb }), 200, { noindex: true }); } }
    throw new Bad(404, "Không có trang này."); };

  const server = http.createServer(async (req, res) => {
    const t0 = Date.now(); res.setHeader("X-Content-Type-Options", "nosniff"); res.setHeader("Referrer-Policy", "same-origin");
    if (cfg.log === "all") res.on("finish", () => { if (!/^\/(assets|__dev)/.test(req.url)) console.log(`${new Date().toLocaleTimeString("vi-VN")}  ${res.statusCode}  ${req.method} ${req.url}  ${Date.now() - t0}ms`); });
    try { await route(req, res); } catch (e) { const known = e instanceof Bad; if (!known) console.error(new Date().toISOString(), req.method, req.url, e); if (res.headersSent) return res.destroy();
      const status = known ? e.status : 500, msg = known ? e.message : "Server gặp lỗi. Thử lại sau ít phút."; if (req.url.startsWith("/api/")) return send(res, status, { error: msg, ...(e.extra || {}) }); html(req, res, n => P.oops(n, status, msg), status).catch(() => res.destroy()); } });
  server.headersTimeout = 15e3; server.requestTimeout = 6e4;
  server.stop = () => { clearInterval(sweep); clearInterval(beat); for (const l of ears.values()) for (const r of l) r.end(); for (const w of watcher) w.close(); for (const r of live) r.end(); };
  return server;
};
