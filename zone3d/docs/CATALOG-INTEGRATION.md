# Tích hợp Kho Kiến Trúc và Kho vật liệu

Máy chủ MCP đọc các tệp kiểm kê `kho-kien-truc-index-*.json` từ `ZONE3D_CATALOG_INDEX_DIR` (mặc định `./catalog`). Tệp nhị phân được đọc từ `ZONE3D_CATALOG_DIR`. Mỗi bản ghi kiểm kê chứa nhóm, đường dẫn tương đối và dung lượng byte. Máy chủ ghép đường dẫn nhóm/tệp vào thư mục gốc tài sản, không sử dụng đường dẫn ổ đĩa ghi trong dữ liệu kiểm kê.

Ví dụ cấu hình Windows:
- `ZONE3D_CATALOG_DIR=D:\Kho KienTruc Zone 3D`
- `ZONE3D_CATALOG_INDEX_DIR=<thư mục dự án>\zone3d\catalog`
- `ZONE3D_TEXTURE_DIR=D:\Kho Zone 3D`

Các tệp .RFA, .RVT, .DWG, .DXF, JPG và PNG có thể được tìm kiếm và xem thông tin. Bộ dựng hình hiện chưa có trình nhập trực tiếp Revit Family. Chỉ tệp GLB, GLTF, OBJ hoặc FBX thực sự có trên máy mới được đánh dấu là hình học có thể chèn. Với định dạng khác, thao tác chèn bị từ chối và không tạo khối hộp giả.

Công cụ `catalog_search_textures` tìm ảnh vật liệu trong thư mục texture riêng. Việc tự động ghép texture vào từng vật dụng cần bảng liên kết vật liệu hoặc quy tắc đặt tên; hiện chưa tự suy đoán ánh xạ.

Để chèn vật dụng thật từ kho Revit, cần chuyển đổi tài sản sang định dạng hình học được hỗ trợ hoặc tích hợp bộ chuyển đổi chuyên dụng có giấy phép phù hợp.
