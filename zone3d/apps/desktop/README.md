# Ứng dụng Zone3D trên máy tính

Ứng dụng máy tính sẽ cung cấp giao diện thiết kế 2D/3D, quản lý dự án và kết nối máy chủ MCP.

Yêu cầu an toàn:
- Tắt quyền truy cập Node.js trực tiếp trong cửa sổ giao diện.
- Bật cô lập ngữ cảnh và chế độ hộp cát.
- Chỉ cung cấp các hàm giao tiếp có kiểu dữ liệu và phạm vi tối thiểu.
- Kiểm tra mọi tham số giao tiếp giữa tiến trình.
- Không đưa khóa dịch vụ AI vào mã giao diện hoặc kho mã nguồn.

Giao diện dùng tiếng Việt có dấu, phông Times New Roman cho toàn bộ nội dung hiển thị và bộ quy tắc kính mờ tại `src/styles/zone3d-theme.css`.


## Desktop host (đang tích hợp)
Electron + Three.js đã được bổ sung ở `apps/desktop`. Mesh GLB/GLTF/OBJ/FBX được tải vào cảnh; updater chạy trong tiến trình chính và hiển thị hộp thoại trong cửa sổ. Đóng gói Windows được cấu hình qua workflow `.github/workflows/zone3d-windows.yml`. RFA/RVT cần Revit/APS hoặc bộ chuyển đổi được cấp phép; chưa tuyên bố hỗ trợ chuyển đổi trực tiếp.
