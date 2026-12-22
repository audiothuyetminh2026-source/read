# Zing Me — Bản khôi phục hoài niệm

Khôi phục lại mạng xã hội Zing Me (me.zing.vn) thời 2009-2014 với 3 chức năng chính:

1. **Hội nhóm** — xem danh sách nhóm, tạo nhóm mới, tham gia/rời nhóm, đăng bài lên tường nhóm, thích bài viết, xem thành viên.
2. **Danh sách bạn bè** — xem bạn bè, tìm bạn theo tên/nick/thành phố, kết bạn, hủy kết bạn, gợi ý kết bạn.
3. **Tưới bông trang cá nhân** — vào trang cá nhân của bạn bè, chọn bông hoa (🌸🌻🌼🌹🌷🌺💐🌿), viết lời chúc và tặng lên tường nhà; đếm tổng số hoa đã nhận, có bảng xếp hạng tưới bông.

Ngoài ra có: trang chủ (tin mới từ hội nhóm + tường nhà), trang cá nhân (ảnh bìa, tâm trạng, thống kê), tìm kiếm bạn bè/hội nhóm.

## Cách chạy

Yêu cầu: Node.js (máy đã có Node 24). Không cần cài thêm gói nào.

```powershell
cd D:\ZingMe
node server.js
```

Mở trình duyệt vào: http://localhost:5173

Dữ liệu lưu trong `data.json` (tự tạo dữ liệu mẫu lần đầu). Muốn làm lại từ đầu thì xóa `data.json` rồi chạy lại.

## Cấu trúc

- `server.js` — máy chủ Node thuần + API (hội nhóm, bạn bè, tưới bông).
- `public/index.html` — giao diện phong cách me.zing.vn xưa (tông xanh dương/trắng, 3 cột).
- `data.json` — dữ liệu người dùng, nhóm, bài viết, tường nhà.

Tài khoản mặc định khi mở web là **Anh Thanh** (quản trị viên).
