# Tích hợp Kho Kiến Trúc và Kho vật liệu

Máy chủ MCP đọc các tệp kiểm kê `kho-kien-truc-index-*.json` trong thư mục gốc được đặt bằng `ZONE3D_CATALOG_DIR`. Mỗi tệp chứa các nhóm, đường dẫn tương đối và dung lượng byte. Máy chủ ghép đường dẫn nhóm/tệp vào thư mục gốc cấu hình, không sử dụng đường dẫn ổ đĩa được ghi trong dữ liệu kiểm kê.

Hiện các mục .RFA, .RVT, .DWG, .DXF, JPG và PNG có thể được tìm kiếm và xem thông tin. Bộ dựng hình hiện chưa có trình nhập trực tiếp Revit Family. Chỉ tệp GLB, GLTF, OBJ hoặc FBX có mặt trên máy mới được đánh dấu là hình học có thể chèn. Với định dạng khác, thao tác chèn bị từ chối và không tạo khối hộp giả.

Để chèn vật dụng thật từ kho Revit, cần bước chuyển đổi tài sản sang định dạng hình học được hỗ trợ, hoặc tích hợp bộ chuyển đổi chuyên dụng có giấy phép phù hợp. Tệp texture tại `D:\Kho Zone 3D` chưa được tự động ghép vào vật dụng; cần bổ sung ánh xạ vật liệu sau khi có quy tắc đặt tên hoặc bảng liên kết.
