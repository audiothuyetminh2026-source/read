# Zing Me — Bản khôi phục hoài niệm

Khôi phục lại mạng xã hội Zing Me (me.zing.vn) thời 2009-2014 với các chức năng chính:

1. **Hội nhóm** — xem danh sách nhóm, tạo nhóm mới, tham gia/rời nhóm, đăng bài lên tường nhóm, thích bài viết, xem thành viên.
2. **Danh sách bạn bè** — xem bạn bè, tìm bạn theo tên/nick/thành phố, kết bạn, hủy kết bạn, gợi ý kết bạn.
3. **Tưới bông trang cá nhân** — vào trang cá nhân của bạn bè, chọn bông hoa (🌸🌻🌼🌹🌷🌺💐🌿), viết lời chúc và tặng lên tường nhà; đếm tổng số hoa đã nhận, có bảng xếp hạng tưới bông.

4 chức năng đã được triển khai thêm: **Photo** (đăng ảnh từ máy hoặc URL, album, thích/bình luận), **Blog** (viết, đọc, thích/bình luận), **Chat nhóm** (tạo phòng, tham gia, gửi tin nhắn lưu bền vững), **Kho game** (danh sách game hoài niệm và mini game Vườn cây vui vẻ chơi trực tiếp trên trình duyệt). Ngoài ra có: trang chủ (tin mới từ hội nhóm + tường nhà), trang cá nhân (ảnh bìa, tâm trạng, thống kê), tìm kiếm bạn bè/hội nhóm.

## Cách chạy

Yêu cầu: Node.js (máy đã có Node 24). Không cần cài thêm gói nào.

```powershell
cd D:\ZingMe
node server.js
```

Mở trình duyệt vào: http://localhost:5173

Dữ liệu được lưu bền vững trong `data.json`. Nếu tệp chưa tồn tại hoặc không đọc được, máy chủ tự khởi tạo bộ dữ liệu mẫu bằng `seed()` rồi ghi tệp mới. Nếu `data.json` đã tồn tại và hợp lệ, máy chủ nạp dữ liệu hiện có; không tự ghi đè dữ liệu mẫu lên tệp này. **Không xóa `data.json` khi cập nhật phiên bản.**

## Cấu trúc

- `server.js` — máy chủ Node thuần + API (hội nhóm, bạn bè, tưới bông, Photo, Blog, Chat nhóm); không dùng thư viện ngoài.
- Các thao tác chính được lưu vào `data.json`: nhóm, bạn bè, tưới bông, ảnh và bình luận ảnh, bài blog và bình luận, phòng chat và tin nhắn. Dữ liệu cũ được giữ nguyên; các mảng mới được tạo khi người dùng lần đầu sử dụng.

## Checklist kiểm thử thủ công

Sau khi chạy `node server.js`, mở `http://localhost:5173` và kiểm tra:

1. Hội nhóm: mở Hội nhóm, tạo một nhóm mới, vào nhóm, tham gia/rời nhóm; khi là thành viên, đăng một bài và tải lại trang để xác nhận dữ liệu còn.
2. Bạn bè: tìm một người trong phần Gợi ý kết bạn, kết bạn; kiểm tra người đó xuất hiện trong danh sách bạn bè, sau đó hủy kết bạn và tải lại trang.
3. Tưới bông: mở trang cá nhân một người khác, chọn hoa, nhập lời chúc, bấm Tưới bông; kiểm tra số hoa tăng và lời chúc xuất hiện trên tường sau khi tải lại.
4. Photo: đăng ảnh từ máy hoặc link ảnh, kiểm tra album, thích và bình luận; tải lại trang để xác nhận.
5. Blog: viết bài, mở bài để đọc, thích và bình luận; tải lại để xác nhận.
6. Chat nhóm: tạo phòng, gửi tin nhắn, bấm Làm mới để nhận tin mới và kiểm tra danh sách thành viên.
7. Kho game: mở mini game Vườn cây vui vẻ, thực hiện gieo → tưới → thu hoạch và kiểm tra điểm tăng.

Checklist trên là hướng dẫn nghiệm thu thủ công, không phải kết quả test tự động.
- `public/index.html` — giao diện phong cách me.zing.vn xưa (tông xanh dương/trắng, 3 cột).
- `data.json` — dữ liệu người dùng, nhóm, bài viết, tường nhà.

Tài khoản mặc định khi mở web là **Anh Thanh** (quản trị viên).
