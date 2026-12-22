/* Cầu nối giữa editor và cảnh 3D. Chỉ được nạp trong khung xem thử của editor. */
"use strict";
(() => {
const boot = setInterval(() => { if (window.__x) { clearInterval(boot); main(); } }, 40);
const post = m => parent.postMessage({ gs: 1, ...m }, location.origin);
const main = () => {
  const X = window.__x, T = X.T, { C, V, U, cam } = X, un = X.mOut.uniforms, $ = id => document.getElementById(id);
  const each = (l, f) => l.forEach(f), v = new T.Vector3();
  let cur = { s: "", i: 0 }, select = true, sel = null, fw = 0, song = false, zoom = 1;

  /* ---------- nhảy thẳng tới từng cảnh ---------- */
  X.SHOT.lamps = () => { const g = X.SHOT.gift(); return [g[0] * 1.75, .13, 3.0, 3.2]; };
  X.SHOT.twist = () => { const e = X.SHOT.end(); return [e[0] * 1.1, e[1], e[2], e[3]]; };
  const view = n => { X.set("shot", n); [C.d, C.p, C.ty, C.tz] = X.SHOT[n](); C.az = 0; C.d *= zoom; };
  const base = () => { X.clear(); each(X.tags, (m, i) => { X.lay(i, 0); m.userData.o.v = 0; }); X.set("openI", -1); each(X.pbs, (m, i) => { X.layP(i, 0); m.userData.o.v = 0; m.material.uniforms.fr.value = 1; });
    X.acts(); X.intro(); X.clear(); un.fade.value = 1; $("info").classList.remove("on"); $("credit").classList.remove("on"); X.inSnow.material.uniforms.k.value = 0; X.GK.on = false; X.GK.a = X.GK.w = X.GK.h = X.GK.vh = 0; V.shake = 0; X.set("musicOn", song); };
  const out = forest => { base(); X.inRoom(false); X.glass.visible = false; X.treeG.position.set(0, 0, 0); X.treeG.scale.setScalar(1); X.IG.value = 1; U.lit.value = forest ? 1.35 : 1; U.star.value = forest ? 1.5 : .8; U.forest.value = forest ? 1 : 0; each(X.tags, m => m.visible = true); each(X.pbs, m => m.visible = true); X.hint(""); X.acts(); };
  const box = open => { X.gift.visible = true; X.gift.position.set(0, .03, 3.5); X.gift.rotation.set(0, .42, 0); X.gsh.visible = true; X.GK.n = 0; X.GK.idle = 1.2; X.GF.open.value = open; X.lid.position.set(open ? 1.5 : 0, open ? .12 : 1.3, open ? -2 : 0); X.lid.rotation.set(open ? -4 : 0, 0, open ? .9 : 0); X.bow.scale.setScalar(open ? .001 : 1); X.bow.rotation.y = 0; X.GK.on = true; X.apply(); };
  const room = () => { base(); X.IG.value = 1; U.star.value = .7; U.lit.value = 1; X.desk([X.CONFIG.text.close1, X.CONFIG.text.close2]); X.hint(""); X.acts(); };
  const S = {
    intro() { base(); },
    tree() { out(); view("tree"); X.treeMode(); },
    cards(i) { S.tree(); if (X.tags[i]) X.openCard(i); },
    photos(i) { S.tree(); if (X.pbs[i]) { X.openPhoto(i); later(1500, () => X.melt()); } },
    forest() { out(1); view("forest"); X.set("mode", "show"); },
    santa() { out(1); view("tree"); X.set("mode", "show"); fly(); },
    gift() { out(1); box(0); view("gift"); X.set("mode", "gift"); X.hint(X.W("g0")); X.acts([X.W("bG0"), X.knock]); },
    lamps() { out(1); box(1); view("lamps"); X.lamps.visible = true; X.LT.value = 9; X.set("mode", "show"); },
    tickets() { out(1); box(1); view("gift"); X.TK.on = true; X.TK.pick = -1; V.dof = .8; each(X.tks, (m, i) => { if (!X.CONFIG.ticketsList[i]) return; const u = m.userData; X.drawTicket(u.c, i, false); u.t.needsUpdate = true; u.a.v = 1; u.k.v = u.pop.v = 0; m.visible = true; }); if (X.tks.length === 1) { X.TK.pick = 0; X.tks[0].userData.k.v = 1; X.stub(); X.acts([X.W("bCopy"), () => {}], [X.W("bGo"), () => go("snow")]); } else { X.set("mode", "tick"); X.hint(X.W("tick")); } },
    snow() { out(1); U.write.value = 1; X.flor.visible = X.CONFIG.snow.sprig; X.FLO.v = 1; X.fall.material.uniforms.k.value = .45; view("name"); X.set("mode", "show"); },
    fire() { S.snow(); view("fire"); fw = 0; },
    end() { room(); view("end"); X.set("mode", "show"); },
    twist() { room(); view("twist"); X.inSnow.visible = X.big.visible = true; X.inSnow.material.uniforms.k.value = 1; X.G2.al.value = .9; X.G2.crack.value = .15; un.lens.value = 1; X.FP.z = .9; X.TS.c = X.TS.n = 0; X.TS.b = .2; X.set("mode", "twist"); X.hint(X.W("t4")); },
    out() { room(); X.TK.pick = 0; X.showOut(); X.set("mode", "end"); X.acts([X.W("bCopy"), () => {}], [X.W("bAgain"), () => go("intro")]); }
  };
  let timers = []; const later = (ms, f) => timers.push(setTimeout(f, ms));
  const fly = () => { if (cur.s !== "santa") return; if (!X.buildSleigh()) return later(300, fly); X.FL.route = null; X.FL.dur = X.FL.dur0; X.FL.t = 0; X.FL.b = 0; X.FL.on = true; };
  const go = (s, i = 0) => { timers.forEach(clearTimeout); timers = []; if (cur.s !== s) zoom = 1; cur = { s, i }; S[s](i); V.rot = s === "tree" ? V.rot : 0; if (sel && (sel.kind === "tog" || !find(sel))) mark(null); post({ t: "scene", s, i }); };
  /* chạy từ đầu như người xem thật */
  const play = () => { timers.forEach(clearTimeout); timers = []; cur = { s: "play", i: 0 }; mark(null); base(); X.set("musicOn", false); post({ t: "scene", s: "play" }); };
  setInterval(() => { if (document.hidden) return; if (cur.s === "santa" && !X.FL.on) fly(); if (cur.s === "fire" && --fw < 0) { fw = 6; X.volley(Math.max(3, Math.round(X.CONFIG.fire.count / 3)), 2.4, true); } }, 500);
  let lt = performance.now(); const tick = n => { requestAnimationFrame(tick); const d = Math.min(.05, (n - lt) / 1000); lt = n; if (cur.s === "lamps") { X.LT.value += d; if (X.LT.value > 24) X.LT.value = 5; } place(); };

  /* ---------- chọn và dời đồ vật ---------- */
  const tag = document.createElement("div"); tag.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;display:none;z-index:9;border:2px solid #ffd27a;border-radius:8px;box-shadow:0 0 0 1px #0008,inset 0 0 0 1px #0004"; tag.innerHTML = '<div style="position:absolute;left:-2px;bottom:calc(100% + 4px);display:flex;white-space:nowrap;background:#ffd27a;color:#1b2b26;font:500 13px/1 Be Vietnam Pro,system-ui,sans-serif;border-radius:6px;overflow:hidden"><span style="padding:12px 10px"></span><button type="button" style="all:unset;box-sizing:border-box;pointer-events:auto;cursor:pointer;background:#a3231b;color:#fff;min-height:37px;padding:0 13px;display:flex;align-items:center">Xóa</button></div>'; const chip = tag.firstChild, tagT = chip.firstChild; for (const t of ["pointerdown", "pointerup", "click"]) chip.addEventListener(t, e => { e.stopPropagation(); if (t === "click" && e.target.tagName === "BUTTON" && sel) post({ t: "del", sel }); });
  /* nhóm vật thể gắn liền với cảnh: xóa cả nhóm */
  const GROUP = { "tree.star": "Ngôi sao", "tree.canes": "Kẹo gậy trên cây", "tree.bells": "Chuông trên cây", "tree.flakes": "Bông tuyết trên cây", "tree.cones": "Quả thông trên cây", "tree.berries": "Quả mọng", "tree.ribbon": "Ruy băng", "tree.baubles": "Quả châu", "tree.gifts": "Quà dưới gốc", "land.village": "Ngôi làng", "land.lanterns": "Đèn lồng", "sky.moon": "Mặt trăng" }; document.body.append(tag);
  const names = { ...Object.fromEntries(XMAS.objects), ...Object.fromEntries(XMAS.extras.map(e => ["ex:" + e[0], e[1]])) };
  const find = s => { if (!s) return null; if (s.kind === "tog") { const [g, k] = s.id.split("."); return X.CONFIG[g][k] ? s : null; } const g = s.kind === "obj" ? X.OBJ[s.id] : [...X.exG[0].children, ...X.exG[1].children].find(g => g.userData.ex === s.id); if (!g || !g.visible) return null; const inRoom = U.room.value > .5; return (g.parent === X.exG[1]) === !inRoom ? g : null; };
  const data = s => s.kind === "obj" ? X.CONFIG.objects[s.id] : X.CONFIG.extras.find(e => e.id === s.id);
  const mark = s => { sel = s; if (s) { tagT.textContent = s.kind === "tog" ? GROUP[s.id] : s.kind === "obj" ? names[s.id] : names["ex:" + data(s)?.t] || ""; } };
  const bb = new T.Box3(), b1 = new T.Box3();
  const place = () => { const g = select && cur.s !== "play" && find(sel); if (!g) { tag.style.display = "none"; return; }
    if (g.kind === "tog") { const r = 22; Object.assign(tag.style, { display: "block", borderRadius: "50%", transform: `translate(${Math.max(3, g.x - r)}px,${Math.max(46, g.y - r)}px)`, width: 2 * r + "px", height: 2 * r + "px" }); keep(g.x - r); return; } tag.style.borderRadius = "8px";
    bb.makeEmpty(); g.updateWorldMatrix(true, true); g.traverse(o => { if (!(o.isMesh || o.isInstancedMesh) || Object.hasOwn(o, "raycast") || o.geometry.type === "PlaneGeometry") return; if (o.isInstancedMesh) { o.computeBoundingBox(); b1.copy(o.boundingBox); } else { o.geometry.boundingBox || o.geometry.computeBoundingBox(); b1.copy(o.geometry.boundingBox); } bb.union(b1.applyMatrix4(o.matrixWorld)); }); if (bb.isEmpty()) bb.setFromCenterAndSize(g.position, v.set(.5, .5, .5));
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < 8; i++) { v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).project(cam); const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 = Math.max(3, x0 - 5); y0 = Math.max(46, y0 - 5); x1 = Math.min(innerWidth - 3, x1 + 5); y1 = Math.min(innerHeight - 3, y1 + 5); if (x1 < x0 + 8 || y1 < y0 + 8) { tag.style.display = "none"; return; }
    Object.assign(tag.style, { display: "block", transform: `translate(${x0}px,${y0}px)`, width: x1 - x0 + "px", height: y1 - y0 + "px" }); keep(x0); };
  /* nhãn không tràn ra ngoài khung hình */
  const keep = x => chip.style.left = Math.min(-2, innerWidth - 6 - chip.offsetWidth - Math.max(3, x)) + "px";

  const ray = new T.Raycaster(); ray.params.Points.threshold = .09;
  const aim = (x, y) => ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam);
  const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const hitG = g => { const h = ray.intersectObject(g, true).find(h => shown(h.object)); return h ? h.distance : Infinity; };
  const near = (p, r) => { v.copy(p).project(cam); return v.z < 1 && Math.hypot((v.x + 1) / 2 * innerWidth - near.x, (1 - v.y) / 2 * innerHeight - near.y) < r; };
  const pick = (x, y) => { aim(x, y); near.x = x; near.y = y; let best = null, d = Infinity; const take = (k, r) => { if (k < d) { d = k; best = r; } };
    if (cur.s === "out") return { sec: "text" };
    if (X.TK.on) return { sec: "tickets" };
    const isRoom = U.room.value > .5;
    for (const g of X.exG[isRoom ? 0 : 1].children) take(hitG(g), { sec: "objects", sel: { kind: "ex", id: g.userData.ex } });
    if (isRoom) { for (const k in X.OBJ) if (X.OBJ[k].visible) take(hitG(X.OBJ[k]), { sec: "objects", sel: { kind: "obj", id: k } });
      const s = ray.ray.intersectSphere(new T.Sphere(X.globe.position, 1.3), new T.Vector3()); if (s) take(s.distanceTo(cam.position), { sec: "globe" }); take(hitG(X.globe.children.find(o => o.isGroup)), { sec: "globe" }); return best || { sec: "room" }; }
    let r = null; each(X.pbs, (m, i) => { if (near(v.setFromMatrixPosition(m.matrix), 34)) { const z = new T.Vector3().setFromMatrixPosition(m.matrix).distanceTo(cam.position); if (z < C.d) r = { sec: "photos", i }; } }); each(X.tags, (m, i) => { if (near(v.setFromMatrixPosition(m.matrix), 34)) { const z = new T.Vector3().setFromMatrixPosition(m.matrix).distanceTo(cam.position); if (z < C.d) r = { sec: "cards", i }; } }); if (cur.s !== "photos" && cur.s !== "cards" && r) return r;
    if (cur.s === "cards" || cur.s === "photos") return { sec: cur.s, i: cur.i };
    if (X.gift.visible) take(hitG(X.gift), { sec: "gift" });
    if (U.write.value > 0) { const p = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3()); if (p && p.x > X.NB.x0 && p.x < X.NB.x0 + X.NB.w && p.z > X.NB.z0 && p.z < X.NB.z0 + X.NB.d + .6) return { sec: "snow" }; }
    const hang = k => ({ sec: k.split(".")[0], f: k.split(".")[1], sel: { kind: "tog", id: k, x, y } });
    if (X.CONFIG.tree.star && near(new T.Vector3(0, 5.85, 0), 24)) return hang("tree.star");
    /* đồ treo: chỉ tính những món nằm phía trước tán cây */
    let front = C.d + 9; for (let t = C.d - 3.4; t < C.d + 2; t += .05) { const p = ray.ray.at(t, new T.Vector3()), h = (p.y - .3) / X.H; if (h >= 0 && h <= 1 && Math.hypot(p.x, p.z) < X.cone(h) * .9) { front = t; break; } }
    let o = null, od = front; for (const k of ["canes", "bells", "flakes", "cones", "berries", "ribbon", "gifts"]) if (X.CONFIG.tree[k]) for (const m of X.TOG["tree." + k]) { const z = hitG(m); if (z < od) { od = z; o = "tree." + k; } }
    if (X.CONFIG.tree.baubles) { const a = X.baubM.geometry.attributes.o, c = new T.Vector3(), hp = new T.Vector3(); for (let i = 0; i < a.count; i++) { c.set(a.getX(i), a.getY(i), a.getZ(i)).applyMatrix4(X.treeG.matrixWorld); if (ray.ray.intersectSphere(new T.Sphere(c, a.getW(i) * X.CONFIG.tree.bsize * 1.15), hp)) { const z = hp.distanceTo(cam.position); if (z < od) { od = z; o = "tree.baubles"; } } } }
    if (o && od < d) return hang(o);
    for (let t = C.d - 3.4; t < C.d + 2; t += .05) { const p = ray.ray.at(t, new T.Vector3()), h = (p.y - .3) / X.H; if (p.y < .7 && p.y > 0 && Math.hypot(p.x, p.z) < 2.2) { take(t, { sec: "tree", f: "g1" }); break; } if (h >= 0 && h <= 1 && Math.hypot(p.x, p.z) < X.cone(h) * 1.04) { take(t, { sec: "tree" }); break; } }
    if (best) return best;
    if (X.VG.visible) take(hitG(X.VG), hang("land.village")); if (X.CONFIG.land.lanterns) for (const m of X.TOG["land.lanterns"]) take(hitG(m) - .5, hang("land.lanterns")); if (best) return best; if (X.CONFIG.sky.moon && ray.ray.direction.angleTo(X.mdir) < .044 * X.CONFIG.sky.moonS) return hang("sky.moon"); return ray.ray.direction.y > .02 ? cur.s === "fire" ? { sec: "fire" } : cur.s === "santa" ? { sec: "santa" } : { sec: "sky" } : { sec: "land" }; };

  let wheelT = 0, pin = 0; const fingers = new Map();
  let dn = null; const plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hitP = new T.Vector3();
  const own = e => select && cur.s !== "play" && (e.target === $("c") || (cur.s === "out" && !!e.target.closest?.("#out")));
  addEventListener("pointerdown", e => { if (!own(e)) return; e.stopImmediatePropagation(); e.preventDefault(); if (cur.s === "photos") { fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size > 1) return; } const p = pick(e.clientX, e.clientY); dn = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, m: 0, p }; try { $("c").setPointerCapture(e.pointerId); } catch {}
    if (p.sel) { mark(p.sel); const g = p.sel.kind !== "tog" && find(p.sel); if (g) { plane.constant = -g.position.y; aim(e.clientX, e.clientY); if (ray.ray.intersectPlane(plane, hitP)) { const d = data(p.sel); dn.off = [d.x - hitP.x, d.z - hitP.z]; } } } }, true);
  /* hai ngón trên quả cầu ảnh: phóng to thu nhỏ */
  const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  addEventListener("pointermove", e => { if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size !== 2) { pin = 0; return; } const p = X.CONFIG.photosList[cur.i]; if (!p?.src) return; const g = gap(); if (pin) { p.pz = Math.min(4, Math.max(1, p.pz * g / pin)); photo(cur.i); if (dn) dn.crop = true; } pin = g; }, true);
  const lift = e => { fingers.delete(e.pointerId); pin = 0; }; addEventListener("pointerup", lift, true); addEventListener("pointercancel", lift, true);
  let mv = 0; addEventListener("pointermove", e => { if (!dn || e.pointerId !== dn.id) return; e.stopImmediatePropagation(); dn.m = Math.max(dn.m, Math.hypot(e.clientX - dn.x, e.clientY - dn.y)); const dx = e.clientX - dn.lx, dy = e.clientY - dn.ly; dn.lx = e.clientX; dn.ly = e.clientY; if (dn.m < 6) return; if (cur.s === "photos") { if (slide(dx, dy)) dn.crop = true; return; }
    if (dn.off) { aim(e.clientX, e.clientY); if (!ray.ray.intersectPlane(plane, hitP)) return; const d = data(dn.p.sel), ob = dn.p.sel.kind === "obj", r = (x, a, b) => Math.round(Math.min(b, Math.max(a, x)) * 100) / 100; d.x = ob ? r(hitP.x + dn.off[0], -6, 6) : r(hitP.x + dn.off[0], -9, 9); d.z = ob ? r(hitP.z + dn.off[1], -4, 8) : r(hitP.z + dn.off[1], -9, 9); dn.moved = true; if (!mv) mv = requestAnimationFrame(() => { mv = 0; X.apply(); }); }
    else if (U.room.value > .5) C.az = Math.max(-.7, Math.min(.7, C.az - dx * .005)); else if (/^(tree|forest|fire|snow|gift|lamps)$/.test(cur.s)) V.rot += dx * .007; }, true);
  const up = e => { if (!dn || e.pointerId !== dn.id) return; e.stopImmediatePropagation(); const d = dn; dn = null; if (d.crop) cropped(); else if (d.moved) { const q = data(d.p.sel); post({ t: "moved", sel: d.p.sel, x: q.x, z: q.z }); } else if (d.p.sel?.kind === "tog" && d.m >= 8) mark(null); else if (d.m < 8 && e.type === "pointerup") { if (!d.p.sel) mark(null); post({ t: "pick", ...d.p }); } };
  addEventListener("pointerup", up, true); addEventListener("pointercancel", up, true);
  addEventListener("wheel", e => { if (!select || cur.s === "play") return; e.preventDefault(); if (cur.s === "photos" && X.CONFIG.photosList[cur.i]?.src) { const p = X.CONFIG.photosList[cur.i]; p.pz = Math.round(Math.min(4, Math.max(1, p.pz * Math.exp(-e.deltaY * .002))) * 100) / 100; photo(cur.i); clearTimeout(wheelT); wheelT = setTimeout(cropped, 250); return; } const k = Math.exp(e.deltaY * .0012), z = Math.min(2, Math.max(.45, zoom * k)); C.d *= z / zoom; zoom = z; }, { passive: false });
  addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && /^[zy]$/i.test(e.key)) { e.preventDefault(); post({ t: "key", redo: e.shiftKey || /y/i.test(e.key) }); } if (sel && select && /^(Delete|Backspace)$/.test(e.key)) post({ t: "del", sel }); }, true);
  addEventListener("paste", e => { const files = [...(e.clipboardData?.files || [])].filter(f => /^image\//.test(f.type)); if (files.length && cur.s !== "play") { e.preventDefault(); post({ t: "paste", files }); } });

  /* ---------- nhận thay đổi từ editor ---------- */
  const pics = X.pbs.map(() => ({ key: "", src: "", im: null })), src = i => X.CONFIG.photosList[i].src || (window.PHOTOS || [])[i % 4];
  const photo = i => { const m = X.pbs[i], p = X.CONFIG.photosList[i], c = pics[i], s = p && src(i); if (!m || !s) return; const key = [s, p.px, p.py, p.pz].join("|"); if (c.key === key) return; c.key = key;
    const put = () => { const q = X.CONFIG.photosList[i], t = m.material.uniforms.ph.value, g = t.image.getContext("2d"), r = XMAS.place(c.im.width, c.im.height, 512, 512, q); g.clearRect(0, 0, 512, 512); g.drawImage(c.im, r.x, r.y, r.w, r.h); t.needsUpdate = true; };
    if (c.src === s && c.im) return put(); c.src = s; c.im = null; const im = new Image(); im.onload = () => { if (c.src !== s) return; c.im = im; put(); }; im.src = s; };
  /* kéo thẳng trên quả cầu ảnh để căn; chỉ với ảnh người dùng tải lên */
  const slide = (dx, dy) => { const i = cur.i, p = X.CONFIG.photosList[i], c = pics[i]; if (!p?.src || !c?.im) return false; const R = ballR(i), r = XMAS.place(c.im.width, c.im.height, 1, 1, p), f = .735 / R; if (r.w > 1.001) p.px = Math.min(1, Math.max(0, p.px - dx * f / (r.w - 1))); if (r.h > 1.001) p.py = Math.min(1, Math.max(0, p.py - dy * f / (r.h - 1))); photo(i); return true; };
  const ballR = i => { const c = new T.Vector3().setFromMatrixPosition(X.pbs[i].matrix), e = new T.Vector3(.21 * new T.Vector3().setFromMatrixScale(X.pbs[i].matrix).x, 0, 0).applyQuaternion(cam.quaternion).add(c); c.project(cam); e.project(cam); return Math.max(20, Math.hypot((e.x - c.x) * innerWidth / 2, (e.y - c.y) * innerHeight / 2)); };
  const cropped = () => { const p = X.CONFIG.photosList[cur.i]; post({ t: "crop", i: cur.i, px: p.px, py: p.py, pz: p.pz }); };
  let inkT; const redo = () => { const k = cur; if (k.s === "play" || !S[k.s]) return; const r = V.rot, z = C.d; if (k.s === "photos" && X.PB.i === k.i) { X.hint(X.CONFIG.photosList[k.i]?.text || "", true); return; } if (k.s === "cards") return; go(k.s, k.i); V.rot = r; C.d = z; };
  addEventListener("message", e => { if (e.origin !== location.origin || e.source !== parent || !e.data?.gs) return; const m = e.data;
    if (m.t === "apply") { if (m.c.photosList.length !== X.pbs.length || m.c.cardsList.length !== X.tags.length || m.c.ticketsList.length !== X.tks.length) return; /* cảnh sắp được dựng lại */ X.apply(m.c); each(X.pbs, (_, i) => photo(i)); if (sel) mark(find(sel) ? sel : null); clearTimeout(inkT); inkT = setTimeout(() => X.fonts().catch(() => {}).then(() => { X.inked(); if (m.redo) redo(); }), m.redo ? 90 : 160); }
    else if (m.t === "go") go(S[m.s] ? m.s : "tree", m.i || 0); else if (m.t === "play") play(); else if (m.t === "mode") { select = m.select; if (!select) mark(null); }
    else if (m.t === "mark") mark(m.sel); else if (m.t === "song") { song = m.on; if (song) { X.initAudio(); } X.set("musicOn", song); }
    else if (m.t === "thumb") { const k = cur, s = $("c"), c = document.createElement("canvas"); c.width = 600; c.height = 750; const g = c.getContext("2d"); X.render(); const r = Math.max(600 / s.width, 750 / s.height); g.drawImage(s, 300 - s.width * r / 2, (750 - s.height * r) * .3, s.width * r, s.height * r); post({ t: "thumb", url: c.toDataURL("image/jpeg", .84), s: k.s }); } });
  tick(performance.now()); post({ t: "ready" }); window.__b = { go, pick, X };
}; })();
