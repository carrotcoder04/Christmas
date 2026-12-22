"use strict";
const api = async (m, p, b) => { const r = await fetch(p, { method: m, headers: b ? { "Content-Type": "application/json" } : {}, body: b && JSON.stringify(b) }), d = await r.json(); if (!r.ok) throw new Error(d.error); return d; };
const toast = t => { const e = document.getElementById("toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove("on"), 5000); };
const run = f => async e => { const b = e?.currentTarget; if (b) b.disabled = true; try { await f(); } catch (x) { toast(x instanceof TypeError ? "Không kết nối được tới server." : x.message); } if (b) b.disabled = false; };
document.getElementById("new").onclick = run(async () => { location.href = "/sua/" + (await api("POST", "/api/sites", {})).id; });
document.getElementById("out").onclick = run(async () => { await api("POST", "/api/logout"); location.href = "/"; });
const dlg = document.getElementById("dlg");
for (const li of document.querySelectorAll(".sites li")) for (const b of li.querySelectorAll("[data-a]")) b.onclick = b.dataset.a === "copy" ? run(async () => { await api("POST", "/api/sites", { from: li.dataset.id }); location.reload(); })
  : () => { dlg.querySelector("h2").textContent = `Xóa “${li.dataset.title}”?`; dlg.querySelector("p").textContent = li.dataset.live ? "Link đã chia sẻ sẽ ngừng hoạt động. Không khôi phục lại được." : "Không khôi phục lại được."; dlg.returnValue = ""; dlg.onclose = () => dlg.returnValue === "yes" && run(async () => { await api("DELETE", "/api/sites/" + li.dataset.id); location.reload(); })(); dlg.showModal(); };
