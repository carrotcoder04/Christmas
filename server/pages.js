"use strict";
const fs = require("node:fs"), path = require("node:path");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const js = v => JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
const when = t => new Date(t).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

module.exports = ({ cfg, ver }) => {
  const reload = n => cfg.dev ? `<script nonce="${n}">if(top===self){const e=new EventSource("/__dev");e.onmessage=()=>location.reload()}</script>` : "";
  const page = (n, o) => `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><title>${esc(o.title)}</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#14332c">
<link rel="icon" href="/assets/icon.svg"><link rel="stylesheet" href="${ver("/assets/fonts.css")}"><link rel="stylesheet" href="${ver("/assets/app.css")}"></head>
<body class="${o.cls || ""}">${o.body}
${(o.data ? `<script nonce="${n}">window.DATA=${js(o.data)}</script>` : "") + (o.js || []).map(s => `<script nonce="${n}" src="${ver(s)}"></script>`).join("")}${reload(n)}</body></html>`;
  let tpl;
  /* trang Giáng sinh dựng từ index.html, thay cấu hình và trỏ thư viện về bản lưu trên server */
  const scene = (n, o) => { if (!tpl || cfg.dev) tpl = fs.readFileSync(path.join(cfg.ROOT, "index.html"), "utf8");
    const t = esc(o.title), img = o.base + (o.thumb || "/assets/og.jpg"), c = o.config, sample = c.photosList.some(p => !p.src);
    const meta = `<title>${t}</title>\n<meta property="og:title" content="${t}"><meta property="og:type" content="website"><meta property="og:description" content="Mở ra, giữ ngón tay lên quả cầu tuyết."><meta property="og:image" content="${esc(img)}">${o.slug ? `<meta property="og:url" content="${esc(o.base + "/" + o.slug)}">` : ""}<meta name="theme-color" content="#0d0a09"><link rel="icon" href="/assets/icon.svg"><link rel="stylesheet" href="${ver("/assets/fonts.css")}">`;
    return tpl.replace(/<title>[\s\S]*?<\/title>/, () => meta).replace(/<meta name="claude:search"[^>]*>\n?/, "").replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>\n?/, "")
      .replace('<script src="schema.js"></script>', () => `<script>window.__CONFIG=${js(c)}${o.slug ? `;window.__PICK=${js(o.slug)}` : ""}</script><script src="${ver("/schema.js")}"></script>`)
      .replace(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/three[^"]*"><\/script>/, () => `<script src="${ver("/assets/vendor/three.min.js")}"></script>`)
      .replace('<script src="photos.js"></script>', () => sample || o.edit ? `<script src="${ver("/photos.js")}"></script>` : "").replace('src="santa.js"', () => `src="${ver("/santa.js")}"`)
      .replace("</body>", () => (o.edit ? `<script src="${ver("/assets/bridge.js")}"></script>` : reload(n).replace(` nonce="${n}"`, "")) + "</body>").replace(/<script(?=[\s>])/g, `<script nonce="${n}"`); };

  const landing = n => page(n, { title: "Quả cầu tuyết: tự làm trang Giáng sinh 3D", cls: "land", body: `
<main class="hero"><iframe src="/mau" title="Bản mẫu chạy thật, giữ tay lên quả cầu để làm vỡ" allow="autoplay"></iframe>
<div class="pitch"><h1>Gửi người ấy một đêm Giáng sinh trong quả cầu tuyết</h1><p>Đặt tên, ảnh và lời nhắn của bạn vào cảnh 3D này. Đổi màu cây, dời cốc cacao, chọn nhạc, rồi gửi bằng một đường dẫn do bạn tự đặt.</p>
<p class="row"><a class="btn red" href="/dang-ky">Tạo trang của tôi</a><a class="link" href="/dang-nhap">Đăng nhập</a></p></div></main>` });
  const auth = (n, up) => page(n, { title: up ? "Tạo tài khoản" : "Đăng nhập", cls: "auth", js: ["/assets/auth.js"], body: `
<main class="sheet"><a class="home" href="/"><img src="/assets/icon.svg" alt="" width="40" height="40">Quả cầu tuyết</a><h1>${up ? "Tạo tài khoản" : "Đăng nhập"}</h1>
<form id="f" data-up="${up ? 1 : ""}" method="post" novalidate><label>Tên đăng nhập<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="24" required autofocus></label>
<label>Mật khẩu<span class="pw"><input name="password" type="password" autocomplete="${up ? "new-password" : "current-password"}" maxlength="200" required><button type="button" id="eye" aria-pressed="false">Hiện</button></span></label>${up ? `<p class="note">Tên dùng chữ không dấu, số, dấu chấm hoặc gạch dưới. Mật khẩu ít nhất 8 ký tự. Hãy nhớ kỹ vì chưa có chức năng lấy lại mật khẩu.</p>` : ""}
<p class="err" id="err" role="alert"></p><button class="btn red">${up ? "Tạo tài khoản" : "Đăng nhập"}</button></form>
<p class="alt">${up ? `Đã có tài khoản? <a href="/dang-nhap">Đăng nhập</a>` : `Chưa có tài khoản? <a href="/dang-ky">Tạo tài khoản</a>`}</p></main>` });
  const mine = (n, u, list) => page(n, { title: "Trang của tôi", cls: "mine", js: ["/assets/mine.js", "/assets/notify.js"], body: `
<header class="bar"><a class="home" href="/cua-toi"><img src="/assets/icon.svg" alt="" width="32" height="32">Quả cầu tuyết</a><span id="bell"></span><span class="who">${esc(u.username)}</span><button class="link" id="out">Đăng xuất</button></header>
<main><div class="top"><h1>Trang của tôi</h1><button class="btn red" id="new">Tạo trang mới</button></div>
${list.length ? `<ul class="sites">${list.map(s => `<li data-id="${s.id}" data-title="${esc(s.title)}" data-live="${s.live ? 1 : ""}"><a class="th" href="/sua/${s.id}" aria-label="Sửa ${esc(s.title)}"><img src="${esc(s.thumb || "/assets/og.jpg")}" alt="" loading="lazy"></a><div class="inf"><h2><a href="/sua/${s.id}">${esc(s.title)}</a></h2>
<p>${s.live ? `<a class="url" href="/${esc(s.slug)}" target="_blank" rel="noopener">/${esc(s.slug)}</a>${s.dirty ? " có thay đổi chưa đăng" : ""}` : "Chưa chia sẻ"}</p><p class="dim">Sửa lần cuối ${when(s.updated)}${s.live ? `, ${s.views} lượt xem` : ""}</p>
<div class="acts"><a class="btn" href="/sua/${s.id}">Sửa</a><button data-a="copy">Nhân bản</button><button data-a="del">Xóa</button></div></div></li>`).join("")}</ul>` : `<div class="empty"><img src="/assets/og.jpg" alt="Cây thông lên đèn giữa ngôi làng phủ tuyết"><div><h2>Chưa có trang nào</h2><p>Trang đầu tiên bắt đầu từ bản mẫu này. Bạn thay tên, ảnh, lời nhắn và màu sắc theo ý mình.</p></div></div>`}</main>
<dialog id="dlg"><form method="dialog"><h2></h2><p></p><div class="row end"><button value="no">Giữ lại</button><button value="yes" class="btn red">Xóa trang</button></div></form></dialog><p id="toast" role="status"></p>` });
  const editor = (n, u, site, draft, base) => page(n, { title: "Sửa: " + site.title, cls: "ed", data: { site, draft, user: u.username, base }, js: ["/schema.js", "/photos.js", "/assets/vendor/qrcode.js", "/assets/editor.js", "/assets/notify.js"], body: `<div id="app"></div><noscript>Editor cần bật JavaScript.</noscript>` });
  const oops = (n, status, msg) => page(n, { title: status === 404 ? "Không tìm thấy trang" : "Có lỗi", cls: "auth", body: `<main class="sheet"><a class="home" href="/"><img src="/assets/icon.svg" alt="" width="40" height="40">Quả cầu tuyết</a><h1>${status === 404 ? "Không tìm thấy trang này" : "Chưa mở được trang"}</h1><p>${status === 404 ? "Đường dẫn có thể đã đổi, hoặc người tạo đã gỡ trang. Kiểm tra lại link bạn nhận được." : esc(msg)}</p><p><a class="btn" href="/">Về trang chủ</a></p></main>` });
  return { landing, auth, mine, editor, scene, oops };
};
