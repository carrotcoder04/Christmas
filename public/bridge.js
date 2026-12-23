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
  const base = () => { X.clear(); each(X.tags, (m, i) => { X.lay(i, 0); m.userData.o.v = 0; }); X.set("openI", -1); each(X.pbs, (m, i) => { X.layP(i, 0); m.userData.o.v = 0; });
    X.acts(); X.intro(); X.clear(); un.fade.value = 1; $("info").classList.remove("on"); $("credit").classList.remove("on"); X.inSnow.material.uniforms.k.value = 0; X.GK.on = false; X.GK.a = X.GK.w = X.GK.h = X.GK.vh = 0; V.shake = 0; X.set("musicOn", song); };
  const out = forest => { base(); X.inRoom(false); X.glass.visible = false; X.treeG.position.set(0, 0, 0); X.treeG.scale.setScalar(1); X.IG.value = 1; U.lit.value = forest ? 1.35 : 1; U.star.value = forest ? 1.5 : .8; U.forest.value = forest ? 1 : 0; each(X.tags, m => m.visible = true); each(X.pbs, m => m.visible = true); X.hint(""); X.acts(); };
  const box = open => { X.gift.visible = true; X.gift.position.set(0, .03, 3.5); X.gift.rotation.set(0, .42, 0); X.gsh.visible = true; X.GK.n = 0; X.GK.idle = 1.2; X.GF.open.value = open; X.lid.position.set(open ? 1.5 : 0, open ? .12 : 1.3, open ? -2 : 0); X.lid.rotation.set(open ? -4 : 0, 0, open ? .9 : 0); X.bow.scale.setScalar(open ? .001 : 1); X.bow.rotation.y = 0; X.GK.on = true; X.apply(); };
  const room = () => { base(); X.IG.value = 1; U.star.value = .7; U.lit.value = 1; X.desk([X.CONFIG.text.close1, X.CONFIG.text.close2]); X.hint(""); X.acts(); };
  const S = {
    intro() { base(); },
    tree() { out(); view("tree"); X.treeMode(); },
    cards(i) { S.tree(); if (X.tags[i]) X.openCard(i); },
    photos(i) { S.tree(); if (X.pbs[i]) { X.openPhoto(i); } },
    forest() { out(1); view("forest"); X.set("mode", "show"); },
    santa() { out(1); view("tree"); X.set("mode", "show"); fly(); },
    gift() { out(1); box(0); view("gift"); X.set("mode", "gift"); X.hint(X.W("g0")); X.acts([X.W("bG0"), X.knock]); },
    lamps() { out(1); box(1); view("lamps"); X.lamps.visible = true; X.LT.value = 9; X.set("mode", "show"); },
    tickets() { out(1); box(1); view("gift"); X.TK.on = true; X.TK.pick = -1; V.dof = .8; if (X.flowers()) { X.TK.pick = 0; X.BQ.g.visible = X.BQ.rain.visible = true; X.BQ.o.v = 1; X.BQ.out.v = 0; X.BQ.rain.material.uniforms.al.value = 1; X.stub(); X.acts([X.W("bCopy"), () => {}], [X.W("bGo"), () => go("snow")]); return; } each(X.tks, (m, i) => { if (!X.CONFIG.ticketsList[i]) return; const u = m.userData; X.drawTicket(u.c, i, false); u.t.needsUpdate = true; u.a.v = 1; u.k.v = u.pop.v = 0; m.visible = true; }); if (X.tks.length === 1) { X.TK.pick = 0; X.tks[0].userData.k.v = 1; X.stub(); X.acts([X.W("bCopy"), () => {}], [X.W("bGo"), () => go("snow")]); } else { X.set("mode", "tick"); X.hint(X.W("tick")); } },
    snow() { out(1); U.write.value = 1; X.flor.visible = X.CONFIG.snow.sprig; X.FLO.v = 1; X.fall.material.uniforms.k.value = .45; view("name"); X.set("mode", "show"); },
    fire() { S.snow(); view("fire"); fw = 0; },
    end() { room(); view("end"); X.set("mode", "show"); },
    twist() { room(); view("twist"); X.inSnow.visible = X.big.visible = true; X.inSnow.material.uniforms.k.value = 1; X.G2.al.value = .9; X.G2.crack.value = .15; un.lens.value = 1; X.FP.z = .9; X.TS.c = X.TS.n = 0; X.TS.b = .2; X.set("mode", "twist"); X.hint(X.W("t4")); },
    stars() { room(); X.TK.pick = 0; X.set("mode", "stars"); X.showOut(false, () => { X.endUI(); X.acts([X.W("bCopy"), () => {}], [X.W("bAgain"), () => go("stars")]); }); },
    out() { room(); X.TK.pick = 0; X.showOut(true); X.set("mode", "end"); X.acts([X.W("bCopy"), () => {}], [X.W("bAgain"), () => go("intro")]); }
  };
  let timers = []; const later = (ms, f) => timers.push(setTimeout(f, ms));
  const fly = () => { if (cur.s !== "santa") return; if (!X.buildSleigh()) return later(300, fly); X.FL.route = null; X.FL.dur = X.FL.dur0; X.FL.t = 0; X.FL.b = 0; X.FL.on = true; };
  const go = (s, i = 0) => { timers.forEach(clearTimeout); timers = []; if (cur.s !== s) zoom = 1; cur = { s, i }; S[s](i); V.rot = s === "tree" ? V.rot : 0; if (sel && !find(sel)) mark(null); hov = null; hl = null; post({ t: "scene", s, i }); };
  /* chạy từ đầu như người xem thật */
  const play = () => { timers.forEach(clearTimeout); timers = []; cur = { s: "play", i: 0 }; mark(null); base(); X.set("musicOn", false); post({ t: "scene", s: "play" }); };
  setInterval(() => { if (document.hidden) return; if (cur.s === "santa" && !X.FL.on) fly(); if (cur.s === "fire" && --fw < 0) { fw = X.CONFIG.fire.heart ? 12 : 6; X.volley(Math.max(3, Math.round(X.CONFIG.fire.count / 3)), 2.4, true); if (X.CONFIG.fire.heart) later(2600, () => { if (cur.s === "fire") X.heartFire(); }); } }, 500);
  let lt = performance.now(); const tick = n => { requestAnimationFrame(tick); const d = Math.min(.05, (n - lt) / 1000); lt = n; if (cur.s === "lamps") { X.LT.value += d; if (X.LT.value > 24) X.LT.value = 5; } hover(n); };

  /* ---------- chọn và dời đồ vật ---------- */
  const tag = document.createElement("div"); tag.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;display:none;z-index:9;white-space:nowrap;background:#ffd27a;color:#1b2b26;font:500 13px/1 Be Vietnam Pro,system-ui,sans-serif;border-radius:6px;overflow:hidden;box-shadow:0 2px 10px #0006"; tag.innerHTML = '<span style="padding:12px 10px"></span><button type="button" style="all:unset;box-sizing:border-box;pointer-events:auto;cursor:pointer;background:#a3231b;color:#fff;min-height:37px;padding:0 13px;display:flex;align-items:center">Xóa</button>'; const tagT = tag.firstChild, delB = tag.lastChild; for (const t of ["pointerdown", "pointerup", "click"]) delB.addEventListener(t, e => { e.stopPropagation(); if (t === "click" && sel) post({ t: "del", sel }); });
  /* nhóm vật thể gắn liền với cảnh: xóa cả nhóm */
  const GROUP = { "tree.star": "Ngôi sao", "tree.canes": "Kẹo gậy trên cây", "tree.bells": "Chuông trên cây", "tree.flakes": "Bông tuyết trên cây", "tree.cones": "Quả thông trên cây", "tree.berries": "Quả mọng", "tree.ribbon": "Ruy băng", "tree.baubles": "Quả châu", "tree.gifts": "Quà dưới gốc", "land.village": "Ngôi làng", "land.lanterns": "Đèn lồng", "sky.moon": "Mặt trăng" }; document.body.append(tag);
  const names = { ...Object.fromEntries(XMAS.objects), ...Object.fromEntries(XMAS.extras.map(e => ["ex:" + e[0], e[1]])) };
  const find = s => { if (!s) return null; if (s.kind === "tog") { const [g, k] = s.id.split("."); return X.CONFIG[g][k] ? s : null; } const g = s.kind === "obj" ? X.OBJ[s.id] : [...X.exG[0].children, ...X.exG[1].children].find(g => g.userData.ex === s.id); if (!g || !g.visible) return null; const inRoom = U.room.value > .5; return (g.parent === X.exG[1]) === !inRoom ? g : null; };
  const data = s => s.kind === "obj" ? X.CONFIG.objects[s.id] : X.CONFIG.extras.find(e => e.id === s.id);
  const mark = s => { sel = s; hl = null; };
  const ray = new T.Raycaster(); 
  const aim = (x, y) => ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam);

  /* ---------- bản đồ mã vật thể ----------
     Vẽ ngầm lại cảnh bằng đúng hình khối đang thấy, mỗi vật một mã màu. Đọc điểm ảnh dưới ngón tay là biết đúng vật, kể cả khi vật nhỏ hoặc bị che một phần. */
  const gl = X.gl, hide = new T.ShaderMaterial(); hide.visible = false;
  const VM = "\nvoid main(){om_();nI=float(gl_InstanceID);}", MAIN = /void\s+main\s*\(\s*\)/;
  /* giữ nguyên phần dựng hình và chỗ khoét của vật; chỉ thay màu bằng mã */
  const idMat = (m, how) => { const cutout = how === "glow" || (how !== "flat" && /discard/.test(m.fragmentShader)) || (how !== "flat" && m.transparent);
    const fs = cutout ? "varying float nI;uniform float idv;\n" + m.fragmentShader.replace(MAIN, "void om_()") + `\nvoid main(){om_();if(${how === "glow" ? "max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b))<.55" : "gl_FragColor.a<.5"})discard;gl_FragColor=vec4(idv,(nI+1.)/255.,0.,1.);}` : "varying float nI;uniform float idv;void main(){gl_FragColor=vec4(idv,(nI+1.)/255.,0.,1.);}";
    return new T.ShaderMaterial({ uniforms: { ...m.uniforms, idv: { value: 0 } }, vertexShader: "varying float nI;\n" + m.vertexShader.replace(MAIN, "void om_()") + VM, fragmentShader: fs, side: m.side, depthTest: m.depthTest, blending: T.NoBlending }); };
  const at = (sec, name, f, o) => ({ sec, name, f, ...o }), TG = {}; for (const k in GROUP) { const [s, f] = k.split("."); TG[k] = at(s, GROUP[k], f, { key: k, sel: { kind: "tog", id: k } }); }
  const E = { tree: at("tree", "Cây thông", "pine"), lights: at("tree", "Dây đèn trên cây", "light"), globe: at("globe", "Quả cầu tuyết"), base: at("globe", "Đế quả cầu", "wood"), gift: at("gift", "Hộp quà", "paper"), bow: at("gift", "Ruy băng và nơ", "ribbon"), lamps: at("gift", "Đèn trời", "lamp"), rose: at("gift", "Đóa hoa", "rose"), flor: at("snow", "Vòng thông và nơ", "sprig"), santa: at("santa", "Ông già Noel"), forest: at("land", "Rừng thông", "forest"), mount: at("land", "Dãy núi tuyết", "mountains"), land: at("land", "", "snow"), table: at("room", "", "table"), wall: at("room", "", "night"), sky: at("sky", "") };
  let list = []; const dyn = new Map(), one = (k, o) => { const s = JSON.stringify(o); let e = dyn.get(k); if (!e || e.js !== s) dyn.set(k, e = { ...o, js: s }); return e; };
  const roots = () => { const R = new Map(), put = (o, e) => o && R.set(o, e); for (const k in X.TOG) { const e = TG[k] || { "tree.lights": E.lights, "land.forest": E.forest, "land.mountains": E.mount }[k]; if (e) each(X.TOG[k], o => put(o, e)); }
    for (const k in X.OBJ) put(X.OBJ[k], one("o" + k, { sec: "objects", name: names[k], sel: { kind: "obj", id: k } })); for (const q of X.exG) for (const g of q.children) { const x = X.CONFIG.extras.find(e => e.id === g.userData.ex); if (x) put(g, one("e" + x.id, { sec: "objects", name: names["ex:" + x.t], sel: { kind: "ex", id: x.id } })); }
    each(X.pbs, (m, i) => put(m, one("p" + i, { sec: "photos", i, name: "Ảnh " + (i + 1) }))); each(X.tags, (m, i) => put(m, one("c" + i, { sec: "cards", i, name: "Thiệp " + (i + 1) }))); each(X.tks, (m, i) => put(m, one("t" + i, { sec: "tickets", i, name: "Vé " + (i + 1) })));
    put(X.treeG, E.tree); put(X.globe, E.globe); put(X.globe.children.find(o => o.isGroup), E.base); put(X.gift, E.gift); put(X.bow, E.bow); put(X.lamps, E.lamps); put(X.BQ.g, E.rose); put(X.flor, E.flor); put(X.sleigh, E.santa); put(X.roomG.children[0], E.wall); put(X.roomG.children[1], E.table); put(X.outG.children[0], E.sky); put(X.outG.children[2], E.land); return R; };
  /* cách vẽ mã của từng món: bỏ các quầng sáng, bóng đổ; tấm ảnh thì tính cả lỗ phim */
  const howOf = (o, e) => { const m = o.material; if (!m.isShaderMaterial || !m.visible || o === X.big) return null; if (o === X.glass) return "flat"; if (e.sec === "photos" && o.geometry.type === "PlaneGeometry") return "flat"; if (m.blending === T.AdditiveBlending) return m.depthTest && (e.sel?.kind === "obj" || (o.isPoints && e === TG["land.lanterns"])) ? "glow" : null; if (m.transparent && !m.depthWrite) return null; return "id"; };
  const cc = new T.Color(), idPass = (rt, vp, k) => { const R = roots(), sw = [], px = U.px.value, res = U.res.value.clone(), lay = cam.layers.mask; list = [null];
    const walk = (o, e) => { if (!o.visible) return; e = R.get(o) || e; if (o.material) { const how = e && howOf(o, e); sw.push([o, o.material]); if (!how) o.material = hide; else { let n = list.indexOf(e); if (n < 0) n = list.push(e) - 1; const q = o.userData.idq ??= {}; if (q.from !== o.material) { q.from = o.material; q.mat?.dispose(); q.mat = idMat(o.material, how); } o.material = q.mat; o.material.uniforms.idv.value = n / 255; } } each(o.children, c => walk(c, e)); }; walk(X.scene, null);
    gl.getClearColor(cc); const ca = gl.getClearAlpha(); U.px.value = px * k; U.res.value.multiplyScalar(k); rt.viewport.set(...vp); rt.scissor.set(0, 0, rt.width, rt.height); gl.setRenderTarget(rt); gl.setClearColor(0, 0); gl.clear(); cam.layers.set(0); cam.layers.enable(1); gl.render(X.scene, cam); cam.layers.mask = lay; gl.setRenderTarget(null); gl.setClearColor(cc, ca); U.px.value = px; U.res.value.copy(res); for (const [o, m] of sw) o.material = m; };
  const NR = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false };
  const PR = 10, PN = PR * 2 + 1, pRT = new T.WebGLRenderTarget(PN, PN, NR), pPx = new Uint8Array(PN * PN * 4);
  const vague = e => !e || !e.name || e === E.tree || e === E.forest || e === E.mount || e === E.globe;
  /* đọc ô vuông quanh điểm chạm: trúng món nào lấy món đó; ngón tay to thì cho phép lệch vài điểm tới món nhỏ gần nhất */
  const probe = (x, y, tol) => { idPass(pRT, [PR - Math.floor(x), PR - (innerHeight - 1 - Math.floor(y)), innerWidth, innerHeight], innerHeight / Math.max(1, U.res.value.y)); gl.readRenderTargetPixels(pRT, 0, 0, PN, PN, pPx); const get = (i, j) => { const q = ((PR + j) * PN + PR + i) * 4; return { e: list[pPx[q]], n: pPx[q + 1] - 1 }; }; let r = get(0, 0), bd = tol * tol + .5; if (tol && vague(r.e)) for (let j = -tol; j <= tol; j++) for (let i = -tol; i <= tol; i++) { const d = i * i + j * j; if (d >= bd) continue; const q = get(i, j); if (q.e && !vague(q.e)) { bd = d; r = q; } } return r; };
  const pick = (x, y, tol = 3) => { if (cur.s === "out") return { sec: "text" }; if (cur.s === "stars") return { sec: "photos" }; const { e, n } = probe(x, y, tol); let r = e || E.sky; const isRoom = U.room.value > .5; aim(x, y);
    if (X.TK.on && r === E.rose) return { sec: "gift", f: "item", hl: r }; if (X.TK.on) return r.sec === "tickets" ? { ...r, hl: r } : { sec: "tickets" };
    if (cur.s === "cards" || cur.s === "photos") return { sec: cur.s, i: cur.i };
    if (r === E.sky) { if (X.CONFIG.sky.moon && !isRoom && ray.ray.direction.angleTo(X.mdir) < X.moonR() + .002) r = TG["sky.moon"]; else return cur.s === "fire" ? { sec: "fire" } : { sec: "sky" }; }
    if (r === E.land && U.write.value > 0) { const p = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3()); if (p && p.x > X.NB.x0 && p.x < X.NB.x0 + X.NB.w && p.z > X.NB.z0 && p.z < X.NB.z0 + X.NB.d + .6) return { sec: "snow" }; }
    if (r === E.sky || r === E.land || r === E.table || r === E.wall) return { sec: r.sec, f: r.f };
    let f = r.f; if (r === TG["tree.baubles"] && X.BI[n] !== undefined) f = "b" + (X.BI[n] + 1); if (r === TG["tree.gifts"] && X.GC4[n] !== undefined) f = "g" + (X.GC4[n] + 1); return { sec: r.sec, f, i: r.i, sel: r.sel && { ...r.sel }, hl: r }; };

  /* ---------- viền ôm đúng dáng vật ---------- */
  let hl = null, hov = null, mask = null, small = null, sPx = null, tk = 0, lastBox = 0, quiet = false, shownAt = null; const coarse = matchMedia("(pointer:coarse)").matches;
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qS = new T.Scene(), qC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qS.add(quad);
  const QV = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", IS = "uniform sampler2D m;uniform vec2 px;uniform float a,b;uniform vec3 mo;uniform float asp;varying vec2 v;float is(vec2 u,float i){if(i<0.)return length((u-mo.xy)*vec2(asp,1.))<mo.z?1.:0.;return i>0.&&abs(texture2D(m,u).r*255.-i)<.5?1.:0.;}";
  const uo = { m: { value: null }, px: { value: new T.Vector2() }, a: { value: 0 }, b: { value: 0 }, mo: { value: new T.Vector3() }, asp: { value: 1 } };
  const mO = new T.ShaderMaterial({ uniforms: uo, vertexShader: QV, fragmentShader: IS + "vec2 ring(float i,float c){float o=0.,w=0.;for(int k=0;k<16;k++){float t=float(k)*.3927;vec2 d=vec2(cos(t),sin(t));o+=abs(is(v+d*px*1.5,i)-c);w+=abs(is(v+d*px*3.,i)-c);}return vec2(o,w)/16.;}void main(){float s=is(v,a),h=is(v,b);vec4 c=vec4(0.);if(b!=0.){vec2 r=ring(b,h);float e=smoothstep(.04,.32,r.x);c=vec4(1.,.97,.90,max(e*.85,h*.10));}if(a!=0.){vec2 r=ring(a,s);float e=smoothstep(.03,.28,r.x),g=smoothstep(.02,.35,r.y)*(1.-s);if(max(e,max(g*.45,s*.10))>.02)c=mix(vec4(.06,.04,.02,g*.55),vec4(1.,.80,.42,1.),e);if(s>.5&&e<.02)c=vec4(1.,.82,.48,.10);}if(c.a<.01)discard;gl_FragColor=c;}", transparent: true, depthTest: false, depthWrite: false });
  const mS = new T.ShaderMaterial({ uniforms: uo, vertexShader: QV, fragmentShader: IS + "void main(){float s=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)s=max(s,is(v+(vec2(float(i),float(j))-1.5)*px,a));gl_FragColor=vec4(s);}", depthTest: false, depthWrite: false, blending: T.NoBlending });
  const drawQ = (m, rt) => { quad.material = m; gl.setRenderTarget(rt); gl.render(qS, qC); gl.setRenderTarget(null); };
  const live = () => { if (!select || cur.s === "play") return null; if (sel) { const g = find(sel); if (g) { if (sel.kind === "tog") return TG[sel.id]; return dyn.get((sel.kind === "obj" ? "o" : "e") + sel.id) || (roots(), dyn.get((sel.kind === "obj" ? "o" : "e") + sel.id)); } } return hl; };
  const moonAt = () => { v.copy(cam.position).addScaledVector(X.mdir, 60).project(cam); const x = (v.x + 1) / 2, y = (v.y + 1) / 2, z = v.z; const e = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion).multiplyScalar(60 * Math.tan(X.moonR())).add(cam.position).addScaledVector(X.mdir, 60).project(cam); return z < 1 ? [x, y, Math.abs((e.y + 1) / 2 - y)] : [9, 9, 0]; };
  const outline = () => { if (quiet) return; const A = live(), B = hov && hov !== A && !dn ? hov : null; if (!A && !B) { tag.style.display = "none"; return; } const s = Math.min(coarse ? 1 : 1.5, devicePixelRatio || 1), w = Math.round(innerWidth * s), h = Math.round(innerHeight * s);
    if (!mask) { mask = new T.WebGLRenderTarget(w, h, NR); small = new T.WebGLRenderTarget(4, 4, NR); } if (mask.width !== w || mask.height !== h) mask.setSize(w, h); const sw = Math.ceil(innerWidth / 4), sh = Math.ceil(innerHeight / 4); if (small.width !== sw || small.height !== sh || !sPx) { small.setSize(sw, sh); sPx = new Uint8Array(sw * sh * 4); }
    if (!coarse || tk++ % 2 === 0) idPass(mask, [0, 0, w, h], h / Math.max(1, U.res.value.y)); const M = TG["sky.moon"], id = e => !e ? 0 : e === M ? -1 : Math.max(0, list.indexOf(e)); if (A === M || B === M) uo.mo.value.set(...moonAt());
    uo.m.value = mask.texture; uo.a.value = id(A); uo.b.value = id(B); uo.asp.value = innerWidth / innerHeight; uo.px.value.set(1 / innerWidth, 1 / innerHeight); drawQ(mO, null); label(A); };
  /* nhãn tên nằm sát mép trên của vật, không tràn ra ngoài khung hình */
  const label = A => { if (!A) { tag.style.display = "none"; return; } const now = performance.now(); if (now - lastBox < (dn?.moved ? 40 : 130) && shownAt === A) return; lastBox = now; shownAt = A; drawQ(mS, small); const W = small.width, H = small.height; gl.readRenderTargetPixels(small, 0, 0, W, H, sPx); let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let j = 0, q = 0; j < H; j++) for (let i = 0; i < W; i++, q += 4) if (sPx[q]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } if (x1 < 0) { tag.style.display = "none"; return; }
    const k = innerWidth / W, t = innerHeight - (y1 + 1) * innerHeight / H; tagT.textContent = A.name; delB.style.display = A.sel ? "flex" : "none"; tag.style.display = "flex"; const w = tag.offsetWidth, h = tag.offsetHeight, x = Math.min(innerWidth - 6 - w, Math.max(6, (x0 + x1 + 1) / 2 * k - w / 2)); let y = t - h - 8; if (y < 50) y = 50; tag.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; };
  X.set("ovl", outline);
  /* rê chuột: viền mờ báo trước vật sẽ được chọn */
  let hv = null, hAt = 0; addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || e.buttons || dn) return; hv = own(e) ? [e.clientX, e.clientY] : null; if (!hv) { hov = null; $("c").style.cursor = ""; } }, true); document.addEventListener("pointerleave", () => { hv = hov = null; });
  const hover = n => { if (!hv || n - hAt < 90 || dn || !select || cur.s === "play") return; hAt = n; const p = pick(hv[0], hv[1], 2); hv = null; hov = p.hl || null; $("c").style.cursor = hov ? "pointer" : ""; };

  let wheelT = 0, pin = 0; const fingers = new Map();
  let dn = null; const plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hitP = new T.Vector3();
  const own = e => select && cur.s !== "play" && (e.target === $("c") || (cur.s === "out" && !!e.target.closest?.("#out")));
  addEventListener("pointerdown", e => { if (!own(e)) return; e.stopImmediatePropagation(); e.preventDefault(); if (cur.s === "photos") { fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size > 1) return; } const p = pick(e.clientX, e.clientY, e.pointerType === "mouse" ? 3 : 10); hov = null; dn = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, m: 0, p }; try { $("c").setPointerCapture(e.pointerId); } catch {}
    mark(p.sel || null); if (!p.sel) hl = p.hl || null;
    if (p.sel) { const g = p.sel.kind !== "tog" && find(p.sel); if (g) { plane.constant = -g.position.y; aim(e.clientX, e.clientY); if (ray.ray.intersectPlane(plane, hitP)) { const d = data(p.sel); dn.off = [d.x - hitP.x, d.z - hitP.z]; } } } }, true);
  /* hai ngón trên tấm ảnh: phóng to thu nhỏ */
  const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  addEventListener("pointermove", e => { if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size !== 2) { pin = 0; return; } const p = X.CONFIG.photosList[cur.i]; if (!p?.src) return; const g = gap(); if (pin) { p.pz = Math.min(4, Math.max(1, p.pz * g / pin)); photo(cur.i); if (dn) dn.crop = true; } pin = g; }, true);
  const lift = e => { fingers.delete(e.pointerId); pin = 0; }; addEventListener("pointerup", lift, true); addEventListener("pointercancel", lift, true);
  let mv = 0; addEventListener("pointermove", e => { if (!dn || e.pointerId !== dn.id) return; e.stopImmediatePropagation(); dn.m = Math.max(dn.m, Math.hypot(e.clientX - dn.x, e.clientY - dn.y)); const dx = e.clientX - dn.lx, dy = e.clientY - dn.ly; dn.lx = e.clientX; dn.ly = e.clientY; if (dn.m < 6) return; if (cur.s === "photos") { if (slide(dx, dy)) dn.crop = true; return; }
    if (dn.off) { aim(e.clientX, e.clientY); if (!ray.ray.intersectPlane(plane, hitP)) return; const d = data(dn.p.sel), ob = dn.p.sel.kind === "obj", r = (x, a, b) => Math.round(Math.min(b, Math.max(a, x)) * 100) / 100; d.x = ob ? r(hitP.x + dn.off[0], -6, 6) : r(hitP.x + dn.off[0], -9, 9); d.z = ob ? r(hitP.z + dn.off[1], -4, 8) : r(hitP.z + dn.off[1], -9, 9); dn.moved = true; if (!mv) mv = requestAnimationFrame(() => { mv = 0; X.apply(); }); }
    else if (U.room.value > .5) C.az = Math.max(-.7, Math.min(.7, C.az - dx * .005)); else if (/^(tree|forest|fire|snow|gift|lamps)$/.test(cur.s)) V.rot += dx * .007; }, true);
  const up = e => { if (!dn || e.pointerId !== dn.id) return; e.stopImmediatePropagation(); const d = dn; dn = null; if (d.crop) cropped(); else if (d.moved) { const q = data(d.p.sel); post({ t: "moved", sel: d.p.sel, x: q.x, z: q.z }); } else if (d.m < 8 && e.type === "pointerup") { const { hl: _, ...p } = d.p; post({ t: "pick", ...p }); } };
  addEventListener("pointerup", up, true); addEventListener("pointercancel", up, true);
  addEventListener("wheel", e => { if (!select || cur.s === "play") return; e.preventDefault(); if (cur.s === "photos" && X.CONFIG.photosList[cur.i]?.src) { const p = X.CONFIG.photosList[cur.i]; p.pz = Math.round(Math.min(4, Math.max(1, p.pz * Math.exp(-e.deltaY * .002))) * 100) / 100; photo(cur.i); clearTimeout(wheelT); wheelT = setTimeout(cropped, 250); return; } const k = Math.exp(e.deltaY * .0012), z = Math.min(2, Math.max(.45, zoom * k)); C.d *= z / zoom; zoom = z; }, { passive: false });
  addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && /^[zy]$/i.test(e.key)) { e.preventDefault(); post({ t: "key", redo: e.shiftKey || /y/i.test(e.key) }); } if (sel && select && /^(Delete|Backspace)$/.test(e.key)) post({ t: "del", sel }); }, true);
  addEventListener("paste", e => { const files = [...(e.clipboardData?.files || [])].filter(f => /^image\//.test(f.type)); if (files.length && cur.s !== "play") { e.preventDefault(); post({ t: "paste", files }); } });

  /* ---------- nhận thay đổi từ editor ---------- */
  const photo = X.putPhoto;
  /* kéo thẳng trên tấm ảnh để căn; chỉ với ảnh người dùng tải lên */
  const slide = (dx, dy) => { const i = cur.i, p = X.CONFIG.photosList[i], im = X.pbs[i]?.userData.im; if (!p?.src || !im) return false; const F = X.frameOf(i), A = F.pw / F.ph, H = 2 * X.PB.ph, r = XMAS.place(im.width, im.height, A, 1, p); if (r.w - A > .001) p.px = Math.min(1, Math.max(0, p.px - dx / H / (r.w - A))); if (r.h > 1.001) p.py = Math.min(1, Math.max(0, p.py - dy / H / (r.h - 1))); photo(i); return true; };
  const cropped = () => { const p = X.CONFIG.photosList[cur.i]; post({ t: "crop", i: cur.i, px: p.px, py: p.py, pz: p.pz }); };
  let inkT; const redo = () => { const k = cur; if (k.s === "play" || !S[k.s]) return; const r = V.rot, z = C.d; if (k.s === "photos" && X.PB.i === k.i) { X.hint(X.CONFIG.photosList[k.i] ? X.capOf(k.i) : "", true); return; } if (k.s === "cards") return; go(k.s, k.i); V.rot = r; C.d = z; };
  addEventListener("message", e => { if (e.origin !== location.origin || e.source !== parent || !e.data?.gs) return; const m = e.data;
    if (m.t === "apply") { if (m.c.photosList.length !== X.pbs.length || m.c.cardsList.length !== X.tags.length || m.c.ticketsList.length !== X.tks.length) return; /* cảnh sắp được dựng lại */ const was = X.CONFIG.gift.item; X.apply(m.c); if (was !== X.CONFIG.gift.item && cur.s === "tickets") setTimeout(() => go("tickets"), 120); each(X.pbs, (_, i) => photo(i)); if (sel) mark(find(sel) ? sel : null); clearTimeout(inkT); inkT = setTimeout(() => X.fonts().catch(() => {}).then(() => { X.inked(); if (m.redo) redo(); }), m.redo ? 90 : 160); }
    else if (m.t === "go") go(S[m.s] ? m.s : "tree", m.i || 0); else if (m.t === "play") play(); else if (m.t === "mode") { select = m.select; if (!select) mark(null); }
    else if (m.t === "mark") mark(m.sel); else if (m.t === "song") { song = m.on; if (song) { X.initAudio(); } X.set("musicOn", song); }
    else if (m.t === "thumb") { const k = cur, s = $("c"), c = document.createElement("canvas"); c.width = 600; c.height = 750; const g = c.getContext("2d"); quiet = true; X.render(); quiet = false; const r = Math.max(600 / s.width, 750 / s.height); g.drawImage(s, 300 - s.width * r / 2, (750 - s.height * r) * .3, s.width * r, s.height * r); post({ t: "thumb", url: c.toDataURL("image/jpeg", .84), s: k.s }); } });
  tick(performance.now()); post({ t: "ready" }); window.__b = { go, pick, X };
}; })();
