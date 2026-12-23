"use strict";
const fs = require("node:fs"), path = require("node:path"), { createRequire } = require("node:module");
/* Node 22.13 trở lên có sẵn SQLite. Bản cũ hơn thì dùng better-sqlite3 nếu máy đã cài (trong dự án hoặc cài chung). */
const openAny = file => {
  const warn = process.emitWarning; process.emitWarning = (w, ...a) => { if (!/SQLite is an experimental/.test(String(w))) warn.call(process, w, ...a); };
  try { const { DatabaseSync } = require("node:sqlite"); return new DatabaseSync(file); } catch (e) { if (e.code !== "ERR_UNKNOWN_BUILTIN_MODULE") throw e; } finally { process.emitWarning = warn; }
  for (const base of [__filename, path.join(path.dirname(process.execPath), "../lib/node_modules/x.js")]) { let B; try { B = createRequire(base)("better-sqlite3"); } catch { continue; } try { return new B(file); } catch (e) { if (!/NODE_MODULE_VERSION|ERR_DLOPEN/.test(e.message + e.code)) throw e; } }
  console.error(`\nNode ${process.version} chưa có SQLite đi kèm. Chọn một trong hai cách:\n  1. Cài Node 22 LTS trở lên tại https://nodejs.org\n  2. Chạy: npm install better-sqlite3\n`); process.exit(1);
};
module.exports = dataDir => {
  fs.mkdirSync(path.join(dataDir, "uploads"), { recursive: true });
  const db = openAny(path.join(dataDir, "giangsinh.sqlite"));
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000; PRAGMA synchronous=NORMAL;
  CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE, hash TEXT NOT NULL, created INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS sites(id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, title TEXT NOT NULL, slug TEXT UNIQUE COLLATE NOCASE,
    draft TEXT NOT NULL, live TEXT, rev INTEGER NOT NULL DEFAULT 1, live_rev INTEGER, thumb TEXT, views INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, updated INTEGER NOT NULL, published INTEGER);
  CREATE INDEX IF NOT EXISTS sites_user ON sites(user_id, updated);
  CREATE TABLE IF NOT EXISTS picks(id INTEGER PRIMARY KEY, site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE, visitor TEXT NOT NULL, ticket TEXT NOT NULL, prev TEXT, device TEXT NOT NULL, own INTEGER NOT NULL DEFAULT 0, seen INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL, UNIQUE(site_id, visitor));
  CREATE TABLE IF NOT EXISTS images(name TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, size INTEGER NOT NULL, created INTEGER NOT NULL);`);
  const memo = new Map(), q = s => { let p = memo.get(s); if (!p) memo.set(s, p = db.prepare(s)); return p; };
  return { get: (s, ...a) => q(s).get(...a), all: (s, ...a) => q(s).all(...a), run: (s, ...a) => q(s).run(...a), close: () => db.close(), uploads: path.join(dataDir, "uploads") };
};
