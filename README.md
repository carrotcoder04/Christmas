# Đêm trong quả cầu tuyết

Thiệp Giáng sinh 3D tương tác, dựng bằng three.js. Ưu tiên điện thoại, lấy iPhone 12 Pro Max làm mốc hiệu năng.

## Chạy thử

Mở `index.html` bằng trình duyệt, hoặc chạy một máy chủ tĩnh để mở được trên điện thoại cùng Wi-Fi:

```sh
python3 -m http.server 8080
```

Rồi vào `http://<IP của máy>:8080`. Cần có mạng để tải three.js và font chữ.

## Thao tác

- Giữ tay lên mặt kính rồi thả để vỡ quả cầu.
- Trên cây: vuốt để xoay, chạm vào thiệp hoặc quả cầu ảnh, chạm chỗ bất kỳ để rung cành.
- Chạm trúng ông già Noel đang bay thì xe rắc bụi vàng.
- Giữ tay ở các đoạn chuyển cảnh để tua nhanh.
- Từ lần xem thứ hai có nút vào thẳng cây thông (xóa khóa `seen` trong localStorage để xem lại như lần đầu).

## Các file

| File | Nội dung |
| --- | --- |
| `index.html` | Toàn bộ giao diện, shader, âm thanh và kịch bản |
| `photos.js` | Ảnh trong các quả cầu phủ sương, dạng data URI |
| `santa.js` | Mô hình xe tuần lộc đã nén |

## Sửa nội dung

Mọi thứ cần đổi nằm trong `CONFIG` ở đầu phần script của `index.html`:

- `name`: tên người nhận. Để trống thì trên tuyết là "Giáng sinh an lành".
- `front`, `closing`, `outside`: chữ trên thiệp ở bàn và câu cuối cùng.
- `photos`: chú thích từng ảnh. `src` để `null` thì lấy ảnh cùng thứ tự trong `photos.js`.
- `tickets`: bốn tấm vé trong hộp quà.
- `cards`: bốn tấm thiệp trên cây.

### Đổi ảnh

Cắt ảnh vuông khoảng 640×640, mặt người ở giữa, rồi đổi thành data URI:

```sh
echo "data:image/jpeg;base64,$(base64 < anh1.jpg | tr -d '\n')"
```

Dán vào đúng vị trí trong `window.PHOTOS` của `photos.js`.

## Cần làm trước khi gửi

- [ ] Thay 4 ảnh ví dụ trong `photos.js`
- [ ] Thay các chú thích bắt đầu bằng "Ví dụ:"
- [ ] Điền `name`, xem lại cách xưng hô
- [ ] Xem lại lời hứa trên 4 tấm vé
- [ ] Thử trên iPhone thật

## Nguồn

- Xe tuần lộc: ["Santa - NORAD Santa Tracker"](https://sketchfab.com/3d-models/santa-norad-santa-tracker-227766d4adc44aacaf90233c168984ac) của tenslant44, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), đã gộp lưới, lượng tử hóa và thu nhỏ texture. Giấy phép yêu cầu giữ thông tin này (nút *i* ở cảnh cuối).
- Ảnh ví dụ: bộ ảnh mẫu của [scikit-image](https://github.com/scikit-image/scikit-image).
- Nhạc: "Đêm thánh vô cùng" (Franz Xaver Gruber, 1818), tổng hợp ngay trong trang.
- [three.js](https://threejs.org) r160, giấy phép MIT.
