# Kiến trúc hệ thống Zone3D

## Nguyên tắc
1. Tách mô hình nghiệp vụ công trình khỏi giao diện và bộ dựng hình.
2. Lưu kích thước chuẩn bằng mi-li-mét; chỉ đổi đơn vị tại biên giao diện và tệp.
3. Mọi thao tác từ giao diện, AI và MCP dùng chung dịch vụ kiểm tra dữ liệu.
4. Không thực thi mã tùy ý từ câu lệnh người dùng.
5. Hỗ trợ làm việc ngoại tuyến với các chức năng cốt lõi.
6. Không âm thầm thay tài sản 3D bị thiếu bằng khối hộp.

## Các lớp
- Ứng dụng máy tính: cửa sổ, lưu dự án, giao tiếp an toàn và đóng gói.
- Bộ dựng hình: cảnh 3D, vật liệu, lưới, chọn đối tượng, camera và hoạt ảnh.
- Mô hình BIM: tầng, phòng, tường, sàn, cột, dầm, mái, cửa, cửa sổ, cầu thang, thang máy và nội thất.
- Dịch vụ ứng dụng: giao dịch, ràng buộc, bắt điểm, đo đạc, lưu trữ và kiểm tra.
- Điều phối AI: mô hình cục bộ/đám mây, ngữ cảnh dự án và xác nhận thao tác.
- Biên MCP: công cụ có kiểu dữ liệu, giới hạn phạm vi dự án và xác nhận thao tác phá hủy.
- Trao đổi dữ liệu: STEP, STL, IGES, DXF và DWG chỉ được công bố hỗ trợ sau khi kiểm thử chuyển đổi hai chiều.

## Quy ước đối tượng BIM
Mỗi đối tượng cần có mã ổn định, loại, tầng, tham chiếu hình học, kích thước, vật liệu, phân loại, quan hệ tham số và thông tin nguồn tạo.

## Giao diện và hiệu ứng
- Phông Times New Roman cho toàn bộ giao diện và nhãn; mọi nội dung hiển thị bằng tiếng Việt có dấu.
- Tấm kính mờ trong suốt, nền tối, chữ trắng, điểm nhấn xanh neon và hồng.
- Đối tượng xuất hiện mượt khi tạo; viền sáng khi rê chuột/chọn; bóng đổ mềm.
- Camera chuyển động có giảm chấn; lưới nền giảm độ đậm theo khoảng cách/độ thu phóng.
- Khi đặt vật dụng, dùng hiệu ứng hạ nhẹ và vòng sáng xác nhận vị trí.
- Tôn trọng tùy chọn giảm chuyển động của hệ điều hành.

## Kiểm soát chất lượng
- Kiểm thử đơn vị cho hình học và dữ liệu.
- Kiểm thử tích hợp tạo/sửa/xóa, lưu/đọc và hoàn tác.
- Kiểm thử tài sản 3D, đường dẫn, định dạng và vật liệu.
- Kiểm thử đóng gói Windows và hiệu năng trên máy RAM 16 GB.
