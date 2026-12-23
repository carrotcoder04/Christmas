# Quả cầu tuyết

Trang Giáng sinh 3D (three.js) kèm server Node.js, tài khoản và web editor. Mỗi người tạo trang riêng rồi chia sẻ bằng đường dẫn tự đặt.

## Chạy

Cần Node 22 LTS trở lên (dùng SQLite có sẵn, không phải `npm install`). Với Node 20 thì cài thêm `better-sqlite3`.

    npm start        # chạy thật, cổng 8090
    npm run dev      # phát triển, cổng 3000, tự chạy lại khi sửa code
    npm test         # kiểm tra API

Khi khởi động, server in ra địa chỉ trong mạng LAN. Mở địa chỉ đó trên điện thoại dùng chung Wi-Fi.

| | development | production |
|---|---|---|
| Cổng | 3000 | 8090 |
| Dữ liệu | `data/development` | `data/production` |
| Bộ nhớ đệm, nén | tắt | bật |
| Nhật ký | mọi yêu cầu | chỉ lỗi |
| Tự tải lại khi sửa tệp | có | không |

Cấu hình nằm ở `config/development.json` và `config/production.json`. Tạo `config/local.json` để ghi đè trên riêng máy bạn. Đổi cổng một lần: `PORT=9000 npm start`.

## Địa chỉ

- `/` giới thiệu, `/dang-ky`, `/dang-nhap`, `/cua-toi` danh sách trang, `/sua/<id>` editor, `/mau` bản mẫu
- `/<đường-dẫn-tự-đặt>` trang đã chia sẻ

Mức đồ họa Cao (`fx.quality`) có bóng đổ từ nến và mặt trăng, mặt bàn phản chiếu, kính khúc xạ. Mặc định tự chọn: máy chậm tự về Tiêu chuẩn.

Dán ảnh thẳng vào editor được (phím tắt trên máy tính, ô chạm giữ trên điện thoại). Chạm vào vật thể trên cảnh rồi bấm Xóa để bỏ. Hộp quà chỉ có một vé thì bỏ qua bước chọn.

Ảnh tải lên căn được vị trí và độ phóng (`px`, `py`, `pz` trong danh sách ảnh và thiệp).

Editor tự lưu bản nháp. Link chia sẻ chỉ đổi khi bấm "Cập nhật trang đã đăng".

## Dữ liệu

Tất cả nằm trong `data/<môi trường>`: `giangsinh.sqlite` và thư mục `uploads`. Sao lưu cả thư mục khi server đã dừng. Thư mục này không vào git.

Mật khẩu được băm bằng scrypt. Chưa có chức năng lấy lại mật khẩu.

## Chạy trên Ubuntu

Không có bước build. Trên máy cũ, đóng gói mã nguồn và (nếu muốn mang theo tài khoản, trang, ảnh) dữ liệu. Dừng server trước khi đóng gói dữ liệu.

    git archive --format=tar.gz --prefix=giang-sinh/ -o ~/giang-sinh.tar.gz HEAD
    tar czf ~/du-lieu.tar.gz -C data/production .
    scp ~/giang-sinh.tar.gz ~/du-lieu.tar.gz ten@IP_UBUNTU:~

Trên Ubuntu:

    tar xzf giang-sinh.tar.gz
    sudo bash giang-sinh/cai-ubuntu.sh --du-lieu ~/du-lieu.tar.gz

Thêm `--ten-mien noel.example.com` để có HTTPS (Caddy), `--cong 9000` để đổi cổng. Cập nhật bản mới: chép gói mã nguồn mới sang rồi chạy lại script với cùng tham số, trừ `--du-lieu`. Script cài vào `/opt/giang-sinh`, dữ liệu ở `/var/lib/giang-sinh`, chạy nền bằng systemd.

## Đưa ra internet

Đặt server sau HTTPS (Caddy, nginx hoặc Cloudflare Tunnel), rồi sửa `config/production.json`: `"publicUrl": "https://ten-mien"`, `"trustProxy": true`.

## Mã nguồn

- `schema.js`: khai báo mọi thuộc tính chỉnh được, bộ màu và cách kiểm tra dữ liệu. Thêm thuộc tính thì bắt đầu từ đây.
- `index.html`: cảnh 3D. Mở riêng lẻ vẫn chạy, nội dung sửa ở `CONFIG` đầu tệp.
- `server/`: `index.js` khởi động, `config.js` môi trường, `db.js` SQLite, `app.js` API và định tuyến, `pages.js` giao diện các trang.
- `public/`: `editor.js` editor, `bridge.js` nối editor với cảnh, `app.css`, phông chữ và thư viện lưu sẵn.

## Nguồn

- Mô hình xe tuần lộc: "Santa, NORAD Santa Tracker" của tenslant44, CC BY 4.0, đã chỉnh sửa. Phải giữ dòng ghi nguồn (nút "i" ở màn hình cuối).
- three.js r160 (MIT), qrcode-generator của Kazuhiko Arase (MIT), phông chữ theo SIL OFL lấy từ Fontsource.
- Ảnh mẫu lấy từ bộ dữ liệu của scikit-image.

## Thông báo chọn vé

Khi người xem bấm "Chọn vé này" trên link đã chia sẻ, chuông ở trang danh sách và trong editor báo ngay vé và loại máy. Người xem được báo trước việc này trên màn hình chọn vé.

- Trình duyệt không cho web biết tên riêng của máy ("iPhone của Lan"), chỉ biết loại máy và trình duyệt.
- Mỗi trình duyệt tính là một người xem; chọn lại thì thông báo cũ được cập nhật. Không lưu địa chỉ IP.
- Tắt ở editor, mục Kịch bản, "Báo cho tôi khi người xem chọn vé".
- Thông báo của hệ điều hành chỉ bật được khi mở bằng `localhost` hoặc `https`.
