# Máy chủ kết nối MCP

Máy chủ cung cấp công cụ để trợ lý AI đọc và thao tác dự án Zone3D.

Nhóm công cụ:
- Dự án: xem thông tin và danh sách đối tượng.
- Mô hình: tạo, sửa và xóa đối tượng có kiểm tra.
- Thư viện: tìm kiếm, xem thông tin và chèn tài sản 3D tương thích.
- Vật liệu: tìm ảnh texture trong kho riêng.
- Đo đạc: tính diện tích, thể tích và thống kê khối lượng.
- Trao đổi: nhập/xuất định dạng đã được xác minh.

Cấu hình kho:
- `ZONE3D_CATALOG_DIR`: thư mục tệp gốc.
- `ZONE3D_CATALOG_INDEX_DIR`: thư mục chứa các tệp chỉ mục.
- `ZONE3D_TEXTURE_DIR`: thư mục ảnh vật liệu.
- `ZONE3D_PROJECT_FILE`: tệp dữ liệu dự án.

Quy tắc an toàn:
- Chỉ truy cập dự án và kho đã cấu hình.
- Kiểm tra dữ liệu và giới hạn kích thước.
- Không thực thi lệnh hệ thống tùy ý.
- Không chèn khối hộp giả khi không có mô hình 3D tương thích.
- Thao tác xóa cần được ứng dụng gọi yêu cầu người dùng xác nhận.
