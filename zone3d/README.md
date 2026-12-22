# Zone3D — Thiết kế kiến trúc và nội thất

Zone3D là ứng dụng thiết kế kiến trúc, xây dựng và nội thất dành cho Windows.

## Mục tiêu sản phẩm
- Dựng mô hình kiến trúc tham số: tường, sàn, cột, dầm, mái, cửa và cầu thang.
- Quản lý tầng, phòng, diện tích, vật liệu và quan hệ giữa các cấu kiện.
- Bố trí nội thất từ thư viện tài sản 3D có hình học thực.
- Hỗ trợ trợ lý AI chạy cục bộ và qua dịch vụ đám mây.
- Cung cấp công cụ MCP có kiểm tra dữ liệu và quyền thao tác theo dự án.
- Hướng tới Windows 10/11 64-bit, cấu hình cơ sở RAM 16 GB.

## Cấu trúc mã nguồn
- `apps/desktop`: ứng dụng máy tính và hệ thống giao diện.
- `packages/bim-core`: mô hình công trình, đơn vị và kiểm tra dữ liệu.
- `packages/mcp-server`: công cụ kết nối trợ lý và thao tác dự án.
- `catalog/`: danh mục vật dụng, mô hình 3D và tài liệu mô tả tài sản.
- `docs/`: tài liệu kiến trúc, hướng dẫn và lộ trình.

## Trạng thái hiện tại
Nhánh này có nền tảng mô hình BIM, kiểm tra dữ liệu, máy chủ MCP khởi tạo qua dòng lệnh và danh mục mẫu. Phần giao diện hoàn chỉnh, bộ dựng hình công trình và bộ nhập tài sản 3D cần tiếp tục tích hợp, kiểm thử trước khi phát hành.

## Quy ước ngôn ngữ và giao diện
Toàn bộ nội dung hiển thị cho người dùng dùng tiếng Việt có dấu. Phông chữ mặc định là Be Vietnam Pro, có phương án dự phòng Inter và sans-serif. Giao diện theo phong cách kính mờ, nền tối, điểm nhấn xanh neon và hồng.

## Thư viện tài sản
Đặt tệp danh mục tại `catalog/` hoặc cấu hình biến môi trường `ZONE3D_CATALOG_DIR` trỏ tới thư mục thư viện trên máy. Mỗi mục tài sản cần có mã duy nhất, tên tiếng Việt, nhóm, kích thước và đường dẫn mô hình 3D. Không tạo khối hộp thay thế khi thiếu mô hình; phải báo rõ tài sản chưa có hình học.
