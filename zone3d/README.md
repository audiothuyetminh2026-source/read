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
- `catalog/`: chỉ mục vật dụng và tài liệu mô tả tài sản.
- `docs/`: tài liệu kiến trúc, hướng dẫn và lộ trình.

## Trạng thái hiện tại
Nhánh này có nền tảng mô hình BIM, kiểm tra dữ liệu, máy chủ MCP khởi tạo qua dòng lệnh và bộ đọc chỉ mục kho vật dụng. Phần giao diện hoàn chỉnh, bộ dựng hình công trình và bộ chuyển đổi tài sản gốc cần tiếp tục tích hợp, kiểm thử trước khi phát hành.

## Ngôn ngữ và giao diện
Nội dung hiển thị cho người dùng dùng tiếng Việt có dấu. Phông chữ mặc định cho toàn bộ giao diện và tài liệu hiển thị là Times New Roman, dự phòng Times và serif. Giao diện theo phong cách kính mờ, nền tối, điểm nhấn xanh neon và hồng.

## Cập nhật phần mềm

Logic kiểm tra phiên bản, xác minh SHA-256 và quy trình an toàn trước khi cài đặt nằm trong `packages/updater`. Hướng dẫn phát hành cho anh Thanh xem tại `docs/UPDATE-RELEASE-GUIDE.md`. Tích hợp với desktop host và bộ cài Windows vẫn cần hoàn thiện trước khi cập nhật tự động end-to-end.

## Cấu hình hai kho
- `ZONE3D_CATALOG_DIR`: thư mục tệp gốc, ví dụ `D:\Kho KienTruc Zone 3D`.
- `ZONE3D_CATALOG_INDEX_DIR`: thư mục chỉ mục trong mã nguồn, mặc định `./catalog`.
- `ZONE3D_TEXTURE_DIR`: thư mục vật liệu, ví dụ `D:\Kho Zone 3D`.
- `ZONE3D_PROJECT_FILE`: đường dẫn lưu dự án.

Máy chủ đọc chỉ mục `kho-kien-truc-index-*.json` từ thư mục chỉ mục và ghép đường dẫn tương đối vào thư mục tệp gốc. RFA/RVT hiện được lập chỉ mục để tìm kiếm; muốn chèn hình học trực tiếp cần chuyển đổi sang GLB/GLTF/OBJ/FBX hoặc tích hợp bộ chuyển đổi phù hợp. Không tạo khối hộp thay thế khi thiếu mô hình.
