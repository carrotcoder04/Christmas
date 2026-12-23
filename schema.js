/* Khai báo mọi thuộc tính chỉnh được của web Giáng sinh.
   Dùng chung ba nơi: cảnh 3D (index.html), editor (public/editor.js) và server (kiểm tra dữ liệu trước khi lưu).
   Muốn thêm một thuộc tính: thêm một dòng ở đây, rồi dùng C_<nhóm>_<khóa> (màu) hoặc F_<nhóm>_<khóa> (số) trong shader. */
(function (root, make) { const x = make(); if (typeof module === "object" && module.exports) module.exports = x; else root.XMAS = x; })(typeof self !== "undefined" ? self : this, function () {
"use strict";
const hx = v => Math.round(Math.min(1, Math.max(0, Math.pow(v, 1 / 2.2))) * 255).toString(16).padStart(2, "0");
/* màu: lit là giá trị gốc trong shader, g là hệ số để ô màu trong editor gần với màu nhìn thấy trên cảnh */
const C = (k, label, lit, g = 1) => ({ k, label, t: "color", lit, g, def: "#" + lit.map(v => hx(v / g)).join("") });
const X = (k, label, def) => ({ k, label, t: "color", css: true, def });
const N = (k, label, def, min, max, step = .05, unit = "") => ({ k, label, t: "range", def, min, max, step, unit });
const B = (k, label, def = true) => ({ k, label, t: "toggle", def });
const T = (k, label, def, max = 80, hint = "") => ({ k, label, t: "text", def, max, hint });
const E = (k, label, def, options, hint = "") => ({ k, label, t: "select", def, options, hint });
const H = label => ({ t: "head", label });
const at = (scene, f) => Object.assign(f, { scene });

const HAND = [["Mynerve", "Mynerve"], ["Patrick Hand", "Patrick Hand"], ["Sriracha", "Sriracha"], ["Charm", "Charm"], ["Dancing Script", "Dancing Script"]];
const SCRIPT = [["Great Vibes", "Great Vibes"], ["Dancing Script", "Dancing Script"], ["Playball", "Playball"], ["Pacifico", "Pacifico"], ["Charm", "Charm"], ["Mynerve", "Mynerve"]];
const SERIF = [["EB Garamond", "EB Garamond"], ["Lora", "Lora"], ["Be Vietnam Pro", "Be Vietnam Pro"], ["Patrick Hand", "Patrick Hand"]];

const sections = [
  { id: "text", label: "Lời nhắn", scene: "intro", fields: [
    T("title", "Tên trang trên thẻ trình duyệt", "Đêm trong quả cầu tuyết", 60),
    T("name", "Tên người nhận", "", 24, "Để trống thì thiệp trên bàn dùng dòng bên dưới."),
    T("front", "Thiệp trên bàn khi không có tên", "Cho bạn", 24),
    T("plate", "Chữ khắc trên đế quả cầu", "24 · 12", 14),
    at("end", H("Thiệp lúc kết thúc")),
    at("end", T("close1", "Dòng lớn", "Giáng sinh an lành", 28)), at("end", T("close2", "Dòng nhỏ", "24.12.2026", 34)),
    at("out", H("Trang cuối cùng")),
    at("out", T("outside", "Câu cuối", "Mình đợi bạn ở ngoài này.", 90)) ] },
  { id: "ui", label: "Nút và chữ giao diện", scene: "tree", fields: [
    X("ink", "Màu chữ lời dẫn", "#f4ead9"), H("Nút"), E("style", "Kiểu nút", "tag", [["tag", "Thẻ giấy"], ["glass", "Kính mờ"], ["line", "Đơn giản"]]),
    X("tag1", "Thẻ giấy, nút chính", "#9c2222"), X("tag2", "Thẻ giấy, nút phụ", "#1b4738"), X("tagInk", "Thẻ giấy, màu chữ", "#fcefd4"), X("seal", "Số lượng và dây chỉ", "#e6bb66"),
    X("btn", "Kính mờ và Đơn giản, nền nút", "#1a110c"), N("btnA", "Kính mờ và Đơn giản, độ đậm nền", .72, 0, 1), X("line", "Kính mờ và Đơn giản, viền", "#f4ead9"),
    N("radius", "Bo góc nút", 3, 0, 24, 1, "px"), H("Chữ"), N("size", "Cỡ chữ", 1, .8, 1.3), E("font", "Phông giao diện", "EB Garamond", SERIF), E("hand", "Phông viết tay", "Mynerve", HAND),
    N("shade", "Nền tối sau chữ", .6, 0, 1), E("align", "Vị trí chữ và nút", "center", [["left", "Trái"], ["center", "Giữa"], ["right", "Phải"]]), B("sound", "Nút bật tắt tiếng"),
    at("out", H("Trang cuối cùng")),
    at("out", E("outArt", "Phông nền", "bear", [["bear", "Trời sao"], ["pink", "Gấu bông"], ["plain", "Trơn"]])), at("out", N("outMeteor", "Lượng sao băng", 1, 0, 3, .1)), at("out", X("outBg", "Màu nền", "#000000")), at("out", X("outInk", "Màu chữ", "#fff3da")), at("out", X("outSub", "Màu dòng vé đã chọn", "#ffc9d4")) ] },
  { id: "globe", label: "Quả cầu tuyết", scene: "intro", fields: [
    C("wood", "Gỗ đế", [.145, .058, .030], .45), C("brass", "Đồng viền đế", [.46, .28, .11], .8), C("ground", "Tuyết trong cầu", [.60, .72, .95]),
    N("flakes", "Lượng tuyết trong cầu", .6, 0, 1), N("speed", "Tốc độ tuyết", 1, 0, 3), N("hold", "Thời gian giữ tay để vỡ", 2.4, 1, 5, .1, "giây") ] },
  { id: "room", label: "Căn phòng", scene: "intro", fields: [
    C("table", "Mặt bàn gỗ", [.21, .105, .050], .5), C("wall", "Tường", [.040, .021, .014], .12), C("night", "Trời ngoài cửa sổ", [.115, .165, .27], .5),
    N("candle", "Độ sáng nến", 1, 0, 2), N("snow", "Tuyết ngoài cửa sổ", 1, 0, 2.5),
    H("Màu đồ vật"), C("mug", "Cốc cacao", [.46, .030, .032], .7), C("cookie", "Bánh gừng", [.235, .105, .040], .5), C("lights", "Đèn trên bàn", [1, .82, .50]),
    H("Ba chiếc tất"), C("s1a", "Tất trái, màu chính", [.36, .020, .024], .7), C("s1b", "Tất trái, họa tiết", [.74, .67, .55]), C("s2a", "Tất giữa, màu chính", [.70, .63, .51]), C("s2b", "Tất giữa, họa tiết", [.33, .018, .022], .7), C("s3a", "Tất phải, màu chính", [.035, .105, .062], .3), C("s3b", "Tất phải, họa tiết", [.70, .63, .50]) ] },
  { id: "tree", label: "Cây thông", scene: "tree", fields: [
    C("pine", "Màu lá", [.050, .115, .070], .25), N("snow", "Tuyết đọng trên lá", 1, 0, 1.8), N("spin", "Tốc độ xoay", .12, -.6, .6, .02),
    H("Dây đèn"), B("lights", "Dây đèn"), C("light", "Màu đèn", [1, .80, .48]), N("multi", "Trộn nhiều màu", 0, 0, 1), N("glow", "Độ sáng đèn", 1, 0, 2), N("fill", "Đèn li ti giữa các vòng", 1, 0, 1.6), N("twinkle", "Nhấp nháy", 1, 0, 4),
    H("Ngôi sao"), B("star", "Ngôi sao trên đỉnh"), C("starC", "Màu sao", [.62, .36, .12], .9), N("starS", "Cỡ sao", 1, .5, 2),
    H("Quả châu"), B("baubles", "Quả châu"), N("bsize", "Cỡ quả châu", 1, .4, 1.8), C("b1", "Quả châu 1", [.30, .018, .022], .6), C("b2", "Quả châu 2", [.52, .30, .11], .8), C("b3", "Quả châu 3", [.62, .57, .48]), C("b4", "Quả châu 4", [.22, .012, .02], .6),
    H("Ruy băng"), B("ribbon", "Ruy băng nhung"), C("ribbonC", "Màu nhung", [.36, .012, .020], .7), C("trim", "Màu viền", [.60, .38, .14], .9),
    H("Đồ treo"), B("canes", "Kẹo gậy"), C("cane", "Màu sọc kẹo", [.52, .022, .024], .8), B("bells", "Chuông"), C("bell", "Màu chuông", [.60, .36, .12], .9), B("flakes", "Bông tuyết"), C("flake", "Màu bông tuyết", [.86, .86, .84]), B("cones", "Quả thông"), B("berries", "Quả mọng"), C("berry", "Màu quả mọng", [.50, .016, .020], .8),
    H("Quà dưới gốc"), B("gifts", "Quà dưới gốc"), C("g1", "Giấy gói 1", [.40, .29, .17], .7), C("g2", "Giấy gói 2", [.035, .115, .070], .3), C("g3", "Giấy gói 3", [.62, .55, .43], .9), C("g4", "Giấy gói 4", [.34, .022, .025], .6) ] },
  { id: "sky", label: "Bầu trời và tuyết rơi", scene: "tree", fields: [
    C("top", "Đỉnh trời", [.005, .009, .024], .06), C("low", "Chân trời", [.040, .064, .118], .25), C("fog", "Sương xa", [.052, .080, .142], .3),
    N("stars", "Lượng sao", 1, 0, 1), N("starB", "Độ sáng sao", 1, 0, 2.5),
    H("Mặt trăng"), B("moon", "Mặt trăng"), C("moonC", "Màu trăng", [1, .936, .80]), N("moonS", "Cỡ trăng", 1, .5, 2.4),
    H("Cực quang"), N("aurora", "Cường độ", 0, 0, 1.5), C("auroraC", "Màu cực quang", [.10, .75, .42]), C("auroraD", "Màu đỉnh dải", [.42, .16, .70]),
    H("Tuyết rơi"), N("fall", "Lượng tuyết", .5, 0, 1), N("fallSpeed", "Tốc độ rơi", 1, .1, 4), N("fallSize", "Cỡ bông tuyết", 1, .5, 2.5), N("wind", "Gió", 1, -8, 8, .5) ] },
  { id: "land", label: "Rừng, làng và núi", scene: "forest", fields: [
    C("snow", "Màu tuyết trên đất", [.125, .18, .31], .5), B("forest", "Rừng thông"), C("pine", "Màu lá rừng", [.050, .115, .070], .25), C("lights", "Đèn trên rừng", [1, .80, .50]), N("lit", "Số cây lên đèn", 1, 0, 1),
    B("village", "Ngôi làng"), C("window", "Ánh sáng cửa sổ", [1, .465, .142]), N("smoke", "Khói bếp", 1, 0, 2),
    C("h1", "Nhà gỗ nâu", [.150, .062, .036], .45), C("h2", "Nhà gỗ đỏ", [.190, .040, .032], .45), C("h3", "Nhà gỗ sáng", [.120, .075, .045], .35), C("h4", "Nhà vách kem", [.46, .40, .31], .9),
    B("lanterns", "Đèn lồng dọc lối đi"), B("mountains", "Dãy núi tuyết") ] },
  { id: "santa", label: "Ông già Noel", scene: "santa", fields: [
    B("on", "Bay ngang mặt trăng"), N("every", "Cứ khoảng", 15, 6, 60, 1, "giây"), N("trail", "Vệt bụi sáng", 1, 0, 2.5) ] },
  { id: "gift", label: "Hộp quà", scene: "gift", fields: [
    X("paper", "Giấy gói", "#7c1a16"), X("motif", "Họa tiết giấy", "#e8d3a8"), C("ribbon", "Ruy băng và nơ", [.80, .66, .42]),
    N("size", "Cỡ hộp", 1, .7, 1.25),
    at("tickets", H("Quà trong hộp")), at("tickets", E("item", "Món quà", "ticket", [["ticket", "Vé hẹn"], ["flowers", "Đóa hoa hồng"]], "Đóa hoa: hoa bay ra khỏi hộp, tên quà lấy từ vé đầu tiên ở mục Vé hẹn.")), at("tickets", C("rose", "Màu hoa", [.52, .010, .032])), at("tickets", X("wrap", "Giấy gói hoa", "#f7dfe2")),
    at("lamps", H("Đèn trời bay ra")), at("lamps", C("lamp", "Màu đèn trời", [1, .541, .20])), at("lamps", N("lamps", "Lượng đèn trời", 1, 0, 1)) ] },
  { id: "tickets", label: "Vé hẹn", scene: "tickets", list: "tickets", fields: [
    T("head", "Dòng đầu vé", "Vé mời một người, đi cùng mình", 44), T("stamp", "Dấu khi đã chọn", "Đã chọn", 12), X("ink", "Màu mực viết tay", "#22304f"), X("print", "Màu mực in", "#3a2418") ] },
  { id: "snow", label: "Chữ trên tuyết", scene: "snow", fields: [
    E("mode", "Nội dung", "auto", [["auto", "Theo tên người nhận"], ["own", "Tự viết"]], "Khi có tên, dòng lớn là tên và dòng nhỏ là lời chúc."),
    T("l1", "Dòng trên", "Giáng sinh", 24), T("l2", "Dòng dưới", "an lành", 28), E("font", "Phông chữ", "Great Vibes", SCRIPT), N("size", "Cỡ chữ", 1, .6, 1.15), N("weight", "Độ dày nét", 1, 0, 4, .25),
    C("glow", "Ánh sáng trong rãnh", [1, .30, .05]), N("speed", "Tốc độ viết", 1, .4, 2.5), B("sprig", "Vòng thông và nơ bên dưới") ] },
  { id: "fire", label: "Pháo hoa", scene: "fire", fields: [
    N("count", "Số quả", 16, 4, 28, 1), B("heart", "Loạt cuối hình trái tim"), N("size", "Cỡ quả", 1, .5, 1.8), C("c1", "Màu 1", [1, .52, .13]), C("c2", "Màu 2", [1, .13, .09]), C("c3", "Màu 3", [1, .74, .42]), C("c4", "Màu 4", [.20, .85, .42]), C("c5", "Màu 5", [1, .30, .22]) ] },
  { id: "fx", label: "Màu phim và hiệu ứng", scene: "tree", fields: [
    E("quality", "Mức đồ họa", "auto", [["auto", "Tự chọn"], ["high", "Cao"], ["std", "Tiêu chuẩn"]], "Tự chọn: máy mạnh chạy mức Cao có bóng đổ và phản chiếu thật, máy yếu tự về Tiêu chuẩn cho mượt."), N("expo", "Độ sáng", 1, .5, 1.8), N("sat", "Độ rực màu", 1, 0, 1.8), N("warm", "Ấm lạnh", 0, -1, 1), N("bloom", "Vầng sáng", 1, 0, 2.5), N("vig", "Tối bốn góc", 1, 0, 2), N("grain", "Hạt phim", 1, 0, 3), N("wave", "Sóng xung kích và tia sáng", 1, 0, 1.6), N("shake", "Rung máy quay", 1, 0, 1.5) ] },
  { id: "audio", label: "Nhạc và âm thanh", scene: "tree", fields: [
    E("song", "Bản nhạc hộp nhạc", "silent", [["silent", "Đêm thánh vô cùng"], ["jingle", "Jingle Bells"], ["wish", "We Wish You a Merry Christmas"], ["tannen", "O Christmas Tree"], ["none", "Không có nhạc"]]),
    N("music", "Âm lượng nhạc", 1, 0, 2), N("tempo", "Nhịp", 1, .6, 1.6), N("pitch", "Cao độ", 0, -12, 7, 1, "nửa cung"), N("sfx", "Âm lượng tiếng động", 1, 0, 1.5) ] },
  { id: "flow", label: "Kịch bản", scene: "tree", fields: [
    B("gift", "Ông già Noel thả hộp quà"), B("tickets", "Chọn vé trong hộp quà"), B("snow", "Viết chữ trên tuyết"), B("fire", "Bắn pháo hoa"), B("twist", "Cú lật cuối: người trong quả cầu là bạn"), B("stars", "Màn kết: sao ghép thành ảnh"), B("heart", "Màn kết: sao tụ thành trái tim đang đập"), B("skip", "Nút bỏ qua đoạn mở đầu cho người xem lại"), B("notify", "Báo cho tôi khi người xem chọn vé") ] },
  { id: "words", label: "Lời dẫn từng bước", scene: "tree", fields: [
    at("intro", H("Mở đầu")), ...[["hold", "Lời mời giữ tay", "Giữ ngón tay lên mặt kính"], ["keep", "Khi đang giữ", "Cứ giữ, kính sắp nứt"], ["let", "Khi đủ lâu", "Thả tay ra"], ["short", "Khi thả sớm", "Giữ lâu hơn chút nữa"], ["bSkip", "Nút bỏ qua", "Vào thẳng cây thông"]].map(a => at("intro", T(...a))),
    H("Cây thông"), T("tree", "Gợi ý trên cây", "Trên cây có {a} tấm thiệp và {b} tấm ảnh", 80, "{a} là số thiệp, {b} là số ảnh còn lại."), T("bPhoto", "Nút xem ảnh", "Xem ảnh", 28), T("bCard", "Nút mở thiệp", "Mở thiệp", 28), T("bForest", "Nút đi tiếp", "Thắp sáng khu rừng", 32), T("santa", "Khi chạm trúng xe tuần lộc", "Trúng ông già Noel rồi!"),
    H("Thiệp và ảnh"), T("card", "Đếm thiệp", "Thiệp {a} trên {b}"), T("bNext", "Nút tấm tiếp theo", "Tấm tiếp theo", 28), T("bBack", "Nút treo lại", "Treo lại", 28), T("bNextP", "Nút ảnh tiếp theo", "Ảnh tiếp theo", 28),
    at("gift", H("Hộp quà")), ...[["g0", "Khi hộp rơi xuống", "Có gì động đậy trong hộp. Gõ thử xem"], ["bG0", "Nút gõ lần 1", "Gõ vào hộp", 28], ["g1", "Sau lần gõ 1", "Nghe leng keng. Gõ nữa đi"], ["bG1", "Nút gõ lần 2", "Gõ lần nữa", 28], ["g2", "Sau lần gõ 2", "Nắp hộp sắp bật rồi"], ["bG2", "Nút gõ lần 3", "Gõ phát cuối", 28]].map(a => at("gift", T(...a))),
    at("tickets", H("Vé hẹn")), ...[["stub1", "Khi hộp chỉ có một vé", "Vé này là của bạn. Chụp lại hoặc chép lời nhắn cho mình"], ["msg1", "Lời nhắn được chép khi có một vé", "Mình nhận vé \"{v}\" nhé. Hôm nào đi?", 140, "{v} là tên vé."], ["tick", "Lời mời chọn vé", "Vé thật đấy, chọn được một thôi. Chạm để xem"], ["tickB", "Khi quay lại chọn", "Chạm vào vé để xem"], ["bPick", "Nút chọn", "Chọn vé này", 28], ["bOther", "Nút xem vé khác", "Xem vé khác", 28], ["stub", "Sau khi chọn", "Chụp lại hoặc chép lời nhắn cho mình"], ["bCopy", "Nút chép", "Chép lời nhắn", 28], ["bGo", "Nút đi tiếp", "Đi tiếp", 28], ["msg", "Lời nhắn được chép", "Mình chọn vé \"{v}\" nhé. Hôm nào đi?", 140, "{v} là tên vé đã chọn."], ["copied", "Khi đã chép", "Đã chép. Dán vào tin nhắn là xong"], ["noCopy", "Khi máy không cho chép", "Máy không cho chép. Chụp màn hình giúp mình nhé"], ["tell", "Báo trước cho người xem", "Người gửi sẽ được báo vé bạn chọn và loại máy bạn dùng", 90, "Luôn hiện khi bật thông báo, để người xem biết trước."], ["told", "Khi đã báo xong", "Đã báo cho người gửi biết"], ["date", "Dòng nhỏ trên thiệp kết", "Đã hẹn: {v}", 40]].map(a => at("tickets", T(...a))),
    at("twist", H("Cú lật cuối")), ...[["t1", "Câu 1", "Ơ, sao tuyết lại rơi trong phòng?"], ["t2", "Câu 2", "Hóa ra người ở trong quả cầu là bạn"], ["t3", "Câu 3", "Có người đang giữ tay ở phía bên kia"], ["t4", "Lời mời chạm", "Đặt ngón tay của bạn vào đúng chỗ đó"], ["t5", "Khi chạm lệch", "Đặt ngón tay vào đúng dấu tay kia"], ["t6", "Khi đang giữ", "Giữ yên nhé"]].map(a => at("twist", T(...a))),
    at("out", T("chosen", "Dòng vé ở trang cuối", "Vé đã chọn: {v}")), at("out", T("chosen1", "Dòng vé ở trang cuối khi có một vé", "Vé của bạn: {v}")), at("out", T("bAgain", "Nút xem lại", "Xem lại từ đầu", 28)) ] }
];
/* đồ vật trong phòng, kéo được trên cảnh */
const objects = [["candle", "Nến"], ["card", "Tấm thiệp gấp"], ["plate", "Đĩa bánh gừng"], ["canes", "Kẹo gậy"], ["mints", "Kẹo bạc hà"], ["cone", "Quả thông"], ["mug", "Cốc cacao"], ["pine", "Nhành thông"], ["lights", "Dây đèn trên bàn"], ["socks", "Dây treo tất"]];
/* đồ vật thêm vào */
const extras = [["snowman", "Người tuyết", "#b3232a"], ["gift", "Hộp quà", "#b3232a"], ["cane", "Kẹo gậy", "#ffffff"], ["mint", "Kẹo bạc hà", "#ffffff"], ["man", "Bánh gừng người", "#ffffff"], ["star", "Bánh gừng sao", "#ffffff"], ["cone", "Quả thông", "#a5794e"], ["bell", "Chuông", "#d9a75c"], ["ball", "Quả châu", "#b3232a"], ["flake", "Bông tuyết", "#f2f2f0"]];
const STAMPS = [["candle", "Nến"], ["scarf", "Khăn"], ["mug", "Cốc"], ["pine", "Cây thông"]];
/* vị trí ảnh trong khung: px, py từ 0 đến 1 (0.5 là giữa), pz là độ phóng to */
const CROP = [N("px", "", .5, 0, 1, .001), N("py", "", .5, 0, 1, .001), N("pz", "", 1, 1, 4, .01)];
/* vẽ ảnh phủ kín khung W x H theo vị trí đã căn */
const place = (iw, ih, W, H, p) => { const k = Math.max(W / iw, H / ih) * (p?.pz ?? 1), w = iw * k, h = ih * k; return { x: (W - w) * (p?.px ?? .5), y: (H - h) * (p?.py ?? .5), w, h }; };
/* khung ảnh: tờ khung cao 1000, rộng w; ảnh nằm ở x, y, cỡ pw nhân ph. cap: lời ghi viết ngay trên khung */
const FRAMES = [["film", "Phim 35 mm"], ["polaroid", "Ảnh lấy liền"], ["stamp", "Con tem"], ["album", "Trang album"]];
const FRAME = { film: { w: 700, x: 110, y: 140, pw: 480, ph: 720 }, polaroid: { w: 822, x: 46, y: 58, pw: 730, ph: 730, cap: 1 }, stamp: { w: 800, x: 72, y: 72, pw: 656, ph: 740 }, album: { w: 800, x: 112, y: 84, pw: 576, ph: 690, cap: 1 } };
const lists = {
  photos: { min: 0, max: 6, fields: [{ k: "src", t: "image" }, { k: "frame", t: "select", options: FRAMES }, { k: "text", t: "text", max: 90 }, ...CROP], def: [
    { src: null, text: "Ví dụ: Hôm nó chịu ngồi yên đúng ba giây" }, { src: null, text: "Ví dụ: Quán mình ngồi tới lúc người ta đóng cửa" }, { src: null, text: "Ví dụ: Đêm nhiều sao nhất từng thấy" }, { src: null, text: "Ví dụ: Chuyến đi mà hai đứa suýt trễ giờ" }] },
  cards: { min: 0, max: 4, fields: [{ k: "text", t: "text", max: 170 }, { k: "stamp", t: "select", options: STAMPS }, { k: "photo", t: "image" }, ...CROP], def: [
    { stamp: "candle", photo: null, text: "Tối nay cất điện thoại sớm một chút, ngủ cho đã." }, { stamp: "scarf", photo: null, text: "Lạnh hay không thì cũng cứ quàng khăn cho xinh." }, { stamp: "mug", photo: null, text: "Một cốc cacao nóng, mình mời. Nhớ đòi đấy." }, { stamp: "pine", photo: null, text: "Sang năm lại trang trí cây thông tiếp nhé." }] },
  tickets: { min: 1, max: 4, fields: [{ k: "t", t: "text", max: 30 }, { k: "d", t: "text", max: 60 }, { k: "c", t: "color", def: "#e9dcc0" }], def: [
    { t: "Đi dạo ngắm đèn", d: "Một buổi tối, đi đến khi nào mỏi chân", c: "#e9dcc0" }, { t: "Xem phim", d: "Bạn chọn phim, mình mua bắp", c: "#d9a79a" }, { t: "Ăn tối", d: "Món gì cũng được, mình trả", c: "#c3cba9" }, { t: "Vé để dành", d: "Đổi lấy một việc bất kỳ, không hết hạn", c: "#e0bd72" }] }
};
/* bộ màu dựng sẵn: chỉ ghi những gì khác bản gốc */
const presets = [
  { id: "warm", label: "Đêm ấm", sw: ["#23375c", "#3f6a50", "#ffe6b5", "#9c2a2c"], set: {} },
  { id: "rose", label: "Hồng phấn", sw: ["#4a3a66", "#d58fa6", "#ffd9e4", "#c9788f"], set: { ui: { tag1: "#b8456c", tag2: "#6a4a86", tagInk: "#fff3f0", seal: "#ffd7b0" },
    tree: { pine: "#e89ab4", snow: 1.25, light: "#ffd3c4", starC: "#ffc6b0", b1: "#e8698f", b2: "#ffd1a8", b3: "#fff1ee", b4: "#b04a78", ribbonC: "#e07a9c", trim: "#ffe0c0", cane: "#e0567f", berry: "#e0567f", bell: "#ffc79a", g1: "#ffd9d0", g2: "#c98aa8", g3: "#fff0ea", g4: "#e0567f" },
    sky: { top: "#3a2c78", low: "#8a5f9c", fog: "#8d6ea6", moonC: "#ffe2dc" }, land: { snow: "#b79ad0", pine: "#c07f9e", lights: "#ffd0c0", window: "#ffb48a" }, gift: { paper: "#d46a8c", motif: "#fff0ea", ribbon: "#fff0e4", lamp: "#ffb0a0" }, snow: { glow: "#ff8a9c" }, room: { s1a: "#e07a9c", s3a: "#8f6fa8", s2b: "#d46a8c", mug: "#e07a9c" }, globe: { brass: "#ffc9ae" } } },
  { id: "ice", label: "Băng xanh", sw: ["#12305c", "#7fb0c9", "#d6f0ff", "#4a7fb0"], set: { ui: { tag1: "#2c6a9e", tag2: "#1c3c66", tagInk: "#f2faff", seal: "#dcebf4" },
    tree: { pine: "#7fc0d8", snow: 1.6, light: "#a8dcff", starC: "#cfe9ff", b1: "#3f7fc0", b2: "#cfe4f0", b3: "#f2fbff", b4: "#23508c", ribbonC: "#3a6fb0", trim: "#dcecf5", cane: "#3f8fd0", berry: "#5aa0e0", bell: "#cfe0ea", g1: "#cfe0ea", g2: "#3f6f9c", g3: "#f0f8ff", g4: "#2f5fa0" },
    sky: { top: "#0c2a5c", low: "#3f7a9c", fog: "#5088a8", moonC: "#e6f6ff", aurora: .9 }, land: { snow: "#8fbfe0", pine: "#5f9cb0", lights: "#b8e4ff" }, gift: { paper: "#2f5f94", motif: "#e6f4ff", ribbon: "#e6f0f5", lamp: "#ffc070" }, snow: { glow: "#6fd0ff" }, room: { s1a: "#3a6fb0", s2b: "#2f5fa0", s3a: "#4f8f9c", mug: "#3f7fc0" }, globe: { brass: "#dfe6ea" }, fx: { warm: -.2 } } },
  { id: "gold", label: "Trắng và vàng đồng", sw: ["#2c2a3c", "#e9e4d6", "#ffdf9c", "#c79a4b"], set: { ui: { tag1: "#f4e8ca", tag2: "#d9b768", tagInk: "#3a2a12", seal: "#9a6d22" },
    tree: { pine: "#f0ead8", snow: 1.3, light: "#ffdc94", glow: 1.15, starC: "#ffd27a", b1: "#e0b060", b2: "#fff6e0", b3: "#f0d8a0", b4: "#b98a3c", ribbonC: "#d8a850", trim: "#fff0cc", cane: "#d0a048", berry: "#e8b860", bell: "#ffcf7a", flake: "#fff8e8", g1: "#fff4dc", g2: "#d8b060", g3: "#f6ead0", g4: "#c79a4b" },
    sky: { top: "#23233f", low: "#5a5670", fog: "#6c6880" }, land: { snow: "#a9a8c0", pine: "#b8b4a4" }, gift: { paper: "#efe4c8", motif: "#c79a4b", ribbon: "#e0b45c", lamp: "#ffca70" }, snow: { glow: "#ffb84a" }, room: { s1a: "#d8b060", s2b: "#c79a4b", s3a: "#e8dcc0", mug: "#e8dcc0" } } },
  { id: "party", label: "Đèn màu rộn ràng", sw: ["#1a2c4c", "#2f8a4c", "#ff5040", "#40a0ff"], set: { ui: { tag1: "#c22c28", tag2: "#1a6b3d", tagInk: "#fff6da", seal: "#ffc83d" },
    tree: { pine: "#3f9458", light: "#ffd080", multi: 1, twinkle: 2.4, b1: "#ff3a3a", b2: "#ffc23a", b3: "#3a8cff", b4: "#3ac05a", ribbonC: "#ffc23a", trim: "#fff2c0", g1: "#ffc23a", g2: "#3aa0d0", g3: "#f8f4e8", g4: "#ff3a3a" },
    sky: { low: "#2f4f8c" }, land: { lights: "#ffb060" }, audio: { song: "jingle", tempo: 1.15 }, fx: { sat: 1.2 }, fire: { count: 24 } } }
];

const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").slice(0, max);
const isHex = v => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
const num = (v, d, a, b) => { v = typeof v === "number" ? v : NaN; return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
const one = (f, v) => f.t === "color" ? (isHex(v) ? v.toLowerCase() : f.def || "#ffffff") : f.t === "range" ? num(v, f.def, f.min, f.max) : f.t === "toggle" ? (typeof v === "boolean" ? v : f.def)
  : f.t === "select" ? (f.options.some(o => o[0] === v) ? v : f.def ?? f.options[0][0]) : f.t === "text" ? (typeof v === "string" ? clean(v, f.max) : f.def ?? "") : v;
const normalize = (raw, opt = {}) => {
  const c = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}, o = { v: 1 };
  const img = v => typeof v === "string" && (/^\/u\/[a-f0-9]{32}\.(jpg|png|webp)$/.test(v) || (opt.local && /^data:image\//.test(v))) ? v : null;
  for (const s of sections) { o[s.id] = {}; const src = c[s.id] && typeof c[s.id] === "object" ? c[s.id] : {}; for (const f of s.fields) if (f.k) o[s.id][f.k] = one(f, Object.hasOwn(src, f.k) ? src[f.k] : undefined); }
  for (const k in lists) { const L = lists[k], a = (Array.isArray(c[k + "List"]) ? c[k + "List"] : Array.isArray(c[k]) ? c[k] : L.def).slice(0, L.max); o[k + "List"] = a.filter(x => x && typeof x === "object").map(x => Object.fromEntries(L.fields.map(f => [f.k, f.t === "image" ? img(x[f.k]) : one(f, x[f.k])]))); if (o[k + "List"].length < L.min) o[k + "List"] = L.def.slice(0, L.min).map(x => ({ ...x })); }
  /* bộ màu nút đầu tiên (giấy kem, giấy nâu) đã thay bằng đỏ và xanh thông */
  if (o.ui.tag1 === "#f6e8cb" && o.ui.tag2 === "#cfa878" && o.ui.tagInk === "#2a2036" && o.ui.seal === "#a3231b") for (const f of sections[1].fields) if (/^(tag1|tag2|tagInk|seal)$/.test(f.k)) o.ui[f.k] = f.def;
  /* hai bộ màu gốc trước đây của trang cuối: giấy kem, hồng phấn */
  if (/^#(f4ebda22304f8e2218|ffd7df6a2140b52a50)$/.test("#" + (o.ui.outBg + o.ui.outInk + o.ui.outSub).replace(/#/g, ""))) for (const f of sections[1].fields) if (/^out(Bg|Ink|Sub)$/.test(f.k)) o.ui[f.k] = f.def;
  /* ảnh trên cây từng nằm trong quả cầu phủ sương: đổi những câu gốc còn nhắc tới quả cầu */
  for (const [k, was, now] of [["tree", "Trên cây có {a} tấm thiệp và {b} quả cầu ảnh", "Trên cây có {a} tấm thiệp và {b} tấm ảnh"], ["bNextP", "Quả tiếp theo", "Ảnh tiếp theo"]]) if (o.words[k] === was) o.words[k] = now;
  /* người xem phải được biết trước khi lựa chọn của họ được gửi đi */
  if (!o.words.tell.trim()) o.words.tell = "Người gửi sẽ được báo vé bạn chọn và loại máy bạn dùng";
  o.objects = {}; for (const [k] of objects) { const x = (c.objects || {})[k] || {}; o.objects[k] = { show: x.show !== false, x: num(x.x, 0, -6, 6), z: num(x.z, 0, -4, 8), r: num(x.r, 0, -180, 180), s: num(x.s, 1, .3, 2.5) }; }
  o.extras = (Array.isArray(c.extras) ? c.extras : []).slice(0, 24).filter(x => x && extras.some(e => e[0] === x.t)).map((x, i) => ({ id: /^[a-z0-9]{1,12}$/.test(x.id) ? x.id : "e" + i, t: x.t, w: x.w === "out" ? "out" : "room", x: num(x.x, 0, -9, 9), z: num(x.z, 2.4, -9, 9), r: num(x.r, 0, -180, 180), s: num(x.s, 1, .3, 3), c: isHex(x.c) ? x.c.toLowerCase() : "#ffffff" }));
  return o;
};
/* danh sách ảnh, thiệp, vé nằm ở photosList, cardsList, ticketsList; nhận cả hai cách viết khi đọc vào */
const read = (raw, opt) => { return normalize(raw, opt); };
const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
const value = (f, v) => f.t === "color" ? (f.css ? null : v === f.def ? f.lit : lin(v).map(x => x * f.g)) : f.t === "toggle" ? +v : f.t === "range" ? v : null;
return { sections, objects, extras, lists, presets, STAMPS, FRAMES, FRAME, place, normalize: read, value, lin, defaults: () => read({}) };
});
