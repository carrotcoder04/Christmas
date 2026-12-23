"use strict";
/* Tên loại máy từ User-Agent. Trình duyệt không cho web biết tên riêng của máy (ví dụ "iPhone của Lan"). */
module.exports = (ua, model) => { ua = String(ua || "").slice(0, 600); model = String(model || "").replace(/[^\w .()+-]/g, "").trim().slice(0, 40);
  let d = "Thiết bị lạ", m;
  if (/iPhone/.test(ua)) d = "iPhone"; else if (/iPad/.test(ua)) d = "iPad"; else if (/iPod/.test(ua)) d = "iPod";
  else if (/Android/.test(ua)) { m = /Android [\d.]+; ?([^;)]+?)(?: Build\/[^;)]*)?[;)]/.exec(ua); const n = model || (m && !/^(K|wv|Mobile|Tablet|[a-z]{2}-[a-z]{2})$/i.test(m[1].trim()) ? m[1].trim() : ""); d = n ? (/^SM-/i.test(n) ? "Samsung " + n : n) : /Mobile/.test(ua) ? "Điện thoại Android" : "Máy tính bảng Android"; }
  else if (/Macintosh/.test(ua)) d = "Máy Mac"; else if (/Windows/.test(ua)) d = "Máy Windows"; else if (/CrOS/.test(ua)) d = "Chromebook"; else if (/Linux/.test(ua)) d = "Máy Linux";
  const b = [[/Zalo/i, "Zalo"], [/FBAN|FBAV|FB_IAB/, "Facebook"], [/Messenger/i, "Messenger"], [/Instagram/, "Instagram"], [/musical_ly|TikTok|BytedanceWebview/i, "TikTok"], [/coc_coc/i, "Cốc Cốc"], [/SamsungBrowser/, "Samsung Internet"], [/EdgA?\/|EdgiOS/, "Edge"], [/OPR\/|OPiOS/, "Opera"], [/FxiOS|Firefox/, "Firefox"], [/CriOS|Chrome\//, "Chrome"], [/Safari\//, "Safari"]].find(x => x[0].test(ua));
  return b ? d + ", " + b[1] : d; };
