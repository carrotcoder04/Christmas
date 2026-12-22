"use strict";
const { spawn } = require("node:child_process");
const cfg = require("./config.js");
/* dev: chạy lại server mỗi khi tệp trong server/ hoặc schema.js đổi */
if (cfg.dev && !process.env.GS_CHILD) { const c = spawn(process.execPath, ["--watch", "--watch-preserve-output", __filename, "--dev"], { stdio: "inherit", env: { ...process.env, GS_CHILD: "1" } }); for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => c.kill(s)); c.on("exit", k => process.exit(k ?? 0)); return; }
const db = require("./db.js")(cfg.dataDir), server = require("./app.js")(cfg, db);
server.on("error", e => { console.error(e.code === "EADDRINUSE" ? `\nCổng ${cfg.port} đang có chương trình khác dùng. Chạy lại với cổng khác, ví dụ:\n  PORT=${cfg.port + 1} npm ${cfg.dev ? "run dev" : "start"}\n` : e); process.exit(1); });
server.listen(cfg.port, cfg.host, () => { const p = server.address().port, l = /^(127\.|localhost)/.test(cfg.host) ? [] : cfg.lan();
  console.log(`\nWeb Giáng sinh đang chạy (${cfg.dev ? "development" : "production"})\n\n  Trên máy này:       http://localhost:${p}\n${l.map((a, i) => `  ${i ? "                  " : "Trong mạng LAN:   "}  http://${a}:${p}\n`).join("")}${cfg.publicUrl ? `  Địa chỉ công khai:  ${cfg.publicUrl}\n` : ""}\n  Dữ liệu: ${cfg.dataDir}\n  Dừng: Ctrl + C\n`); });
let off = false; const bye = () => { if (off) return; off = true; server.stop(); server.close(() => { db.close(); process.exit(0); }); server.closeIdleConnections?.(); setTimeout(() => { try { db.close(); } catch {} process.exit(0); }, 3000).unref(); };
process.on("SIGINT", bye); process.on("SIGTERM", bye);
