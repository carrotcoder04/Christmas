"use strict";
/* Chuông thông báo: ai đã chọn vé nào, trên loại máy gì. Dùng chung cho trang danh sách và editor. */
(() => {
const root = document.getElementById("bell"); if (!root) return;
const el = (t, p = {}, ...c) => { const e = Object.assign(document.createElement(t), p); e.append(...c.filter(Boolean)); return e; };
const btn = el("button", { type: "button", className: "bl" }), n = el("b"), pop = el("div", { className: "bp", hidden: true }), list = el("ul"), say = document.createElement("p"); say.className = "sr"; say.setAttribute("role", "status");
btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/></svg>'; btn.append(n); btn.setAttribute("aria-expanded", "false"); pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Thông báo chọn vé");
const ago = t => { const s = (Date.now() - t) / 1000; return s < 60 ? "vừa xong" : s < 3600 ? `${s / 60 | 0} phút trước` : s < 86400 ? `${s / 3600 | 0} giờ trước` : new Date(t).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); };
const line = x => x.own ? `Bạn tự thử trên ${x.device}` : x.device;
let data = null, title = document.title;
const draw = () => { const L = data.items; n.textContent = data.unread > 9 ? "9+" : data.unread || ""; btn.setAttribute("aria-label", data.unread ? `Thông báo, ${data.unread} mới` : "Thông báo"); document.title = (data.unread ? `(${data.unread}) ` : "") + title;
  list.replaceChildren(...L.map(x => el("li", { className: x.seen ? "" : "new" }, el("p", {}, el("strong", { textContent: x.ticket })), el("p", { textContent: line(x) }), x.prev && el("p", { className: "dim", textContent: `Đổi từ vé ${x.prev}` }), el("p", { className: "dim", textContent: `${x.title}, ${ago(x.updated)}` }))));
  pop.replaceChildren(el("h2", { textContent: "Vé đã được chọn" }), L.length ? list : el("p", { className: "dim", textContent: "Chưa ai chọn vé. Khi người nhận mở link và chọn vé, bạn sẽ thấy ở đây ngay." }), ask() || ""); };
/* thông báo của hệ điều hành chỉ dùng được ở localhost hoặc https */
const can = () => "Notification" in window && isSecureContext;
const ask = () => can() && Notification.permission === "default" && el("button", { type: "button", className: "btn", textContent: "Hiện thông báo trên máy này", onclick: async () => { await Notification.requestPermission(); draw(); } });
const fresh = x => { const t = `${line(x)} đã chọn vé “${x.ticket}”`; const T = document.getElementById("toast"); say.textContent = t; if (T) { T.textContent = t; T.classList.add("on"); clearTimeout(fresh.h); fresh.h = setTimeout(() => T.classList.remove("on"), 7000); } if (can() && Notification.permission === "granted" && document.hidden) try { new Notification(x.title, { body: t, icon: "/assets/icon.svg", tag: "pick" + x.id }); } catch {} };
const take = d => { const old = data; data = d; if (old) { const seen = new Map(old.items.map(x => [x.id, x.updated])); for (const x of d.items.filter(x => !x.seen && seen.get(x.id) !== x.updated).slice(0, 3).reverse()) fresh(x); } draw(); if (!pop.hidden && d.unread) read(); };
const read = () => fetch("/api/picks/seen", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => {});
const show = v => { pop.hidden = !v; btn.setAttribute("aria-expanded", String(v)); if (v) { const r = btn.getBoundingClientRect(); pop.style.top = r.bottom + 8 + "px"; pop.style.left = Math.max(10, Math.min(innerWidth - pop.offsetWidth - 10, r.right - pop.offsetWidth)) + "px"; if (data?.unread) setTimeout(read, 1200); } };
btn.onclick = () => show(pop.hidden); addEventListener("pointerdown", e => { if (!pop.hidden && !pop.contains(e.target) && !root.contains(e.target)) show(false); }); addEventListener("keydown", e => { if (e.key === "Escape" && !pop.hidden) { show(false); btn.focus(); } }); addEventListener("blur", () => { if (document.activeElement?.tagName === "IFRAME") show(false); }); addEventListener("resize", () => show(false));
root.append(btn); document.body.append(pop, say);
const es = new EventSource("/api/events"); es.onmessage = e => { try { take(JSON.parse(e.data)); } catch {} };
setInterval(() => { if (data && !pop.hidden) draw(); }, 6e4);
})();
