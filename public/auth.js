"use strict";
const f = document.getElementById("f"), err = document.getElementById("err"), eye = document.getElementById("eye");
eye.onclick = () => { const on = f.password.type === "password"; f.password.type = on ? "text" : "password"; eye.textContent = on ? "Ẩn" : "Hiện"; eye.setAttribute("aria-pressed", on); };
f.onsubmit = async e => { e.preventDefault(); err.textContent = ""; for (const i of [f.username, f.password]) i.removeAttribute("aria-invalid"); const b = f.querySelector(".btn"); b.disabled = true;
  try { const r = await fetch(f.dataset.up ? "/api/register" : "/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: f.username.value, password: f.password.value }) }), d = await r.json(); if (r.ok) { const t = new URLSearchParams(location.search).get("tiep"); location.href = t && /^\/(sua|xem-thu)\/[a-f0-9]{16}$/.test(t) ? t : "/cua-toi"; return; } err.textContent = d.error; if (d.field) { f[d.field].setAttribute("aria-invalid", true); f[d.field].focus(); } }
  catch { err.textContent = "Không kết nối được tới server. Kiểm tra mạng rồi thử lại."; } b.disabled = false; };
