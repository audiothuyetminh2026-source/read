# Hướng dẫn giao diện

Tệp `zone3d-theme.css` áp dụng phông Times New Roman cho toàn bộ giao diện, nhãn, trường nhập liệu và nội dung hiển thị; hỗ trợ tiếng Việt có dấu bằng phông hệ thống. Tệp cũng định nghĩa bảng màu xanh neon/ánh hồng, tấm kính mờ, viền sáng, bóng đổ và các lớp hoạt ảnh dùng chung. Bộ dựng hình cần gắn các lớp `zone3d-object-enter`, `zone3d-object-hover`, `zone3d-object-selected`, `zone3d-place-confirm` vào phần tử tương ứng. Độ mờ lưới được điều khiển qua biến `--zone3d-grid-opacity`.

Các lớp này là bộ quy tắc giao diện; chúng chưa tự tạo hiệu ứng camera hoặc dựng hình 3D nếu chưa được nối vào bộ dựng hình.