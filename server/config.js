"use strict";
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const ROOT = path.join(__dirname, "..");
const argv = process.argv.slice(2);
const env = argv.includes("--prod") ? "production" : argv.includes("--dev") ? "development" : process.env.NODE_ENV === "production" ? "production" : "development";
process.env.NODE_ENV = env;
/* thứ tự ưu tiên: biến môi trường, config/local.json (riêng từng máy, không vào git), config/<môi trường>.json */
const read = f => { let s; try { s = fs.readFileSync(path.join(ROOT, "config", f), "utf8"); } catch { return {}; } try { return JSON.parse(s); } catch (e) { console.error(`config/${f} sai cú pháp JSON: ${e.message}`); process.exit(1); } };
const C = { ...read(env + ".json"), ...read("local.json") }, E = process.env;
const lan = () => { const o = []; for (const [n, l] of Object.entries(os.networkInterfaces())) for (const a of l || []) if (a.family === "IPv4" && !a.internal && !a.address.startsWith("169.254.")) o.push([n, a.address]); 
  const rank = ([n, a]) => (/^(en|eth|wl)/.test(n) ? 0 : 2) + (/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a) ? 0 : 1); return o.sort((a, b) => rank(a) - rank(b)).map(x => x[1]); };
module.exports = { ROOT, env, dev: env === "development", port: Number(E.PORT ?? C.port ?? 3000), host: E.HOST || C.host || "0.0.0.0", dataDir: path.resolve(ROOT, E.DATA_DIR || C.dataDir || "data/" + env), log: E.LOG || C.log || "error", publicUrl: String(E.PUBLIC_URL || C.publicUrl || "").replace(/\/+$/, ""), trustProxy: E.TRUST_PROXY ? E.TRUST_PROXY === "1" : !!C.trustProxy, lan };
