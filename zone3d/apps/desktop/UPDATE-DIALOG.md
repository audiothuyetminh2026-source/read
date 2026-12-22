# Giao diện thông báo cập nhật

Tiêu đề: **Đã có phiên bản Zone3D mới**

Hiển thị:
- Phiên bản hiện tại
- Phiên bản mới
- Nội dung thay đổi chính từ ghi chú Release

Nút: **Cập nhật ngay**, **Để sau**, **Xem chi tiết**.

Hộp thoại dùng lớp `zone3d-panel`, `zone3d-accent`, font Times New Roman, tiếng Việt có dấu. Nền kính mờ, chữ trắng, viền xanh neon và điểm nhấn hồng. Khi người dùng chọn Cập nhật ngay trong lúc bản vẽ chưa lưu, hiển thị xác nhận lưu trước; từ chối hoặc lưu thất bại thì hủy tiến trình. Khi người dùng chọn Để sau, chỉ đóng thông báo và không cài đặt.

Mục Cài đặt/Giới thiệu cần có nút **Kiểm tra cập nhật** và công tắc **Tự động kiểm tra cập nhật**. Lỗi mạng/HTTP/parse phải được ghi log nội bộ, không hiện thông báo lỗi gây phiền.
