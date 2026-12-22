# Danh mục Kho Kiến Trúc Zone3D + Kho Zone3D

Danh mục này do Thư ký Quyên lập ngày 22/12/2026 để phụ ChatGPT cập nhật vật dụng thật vào Zone3D Architecture, theo yêu cầu của anh Thanh.

## Hai kho gốc trên thuypc (file gốc không nằm trên Git)

- `D:\Kho KienTruc Zone 3D` — 20.356 file, khoảng 16,16 GB. Chủ yếu là Revit family `.rfa` (17.337 file), kèm `.rvt`, `.dwg`, `.skp`, ảnh xem trước.
- `D:\Kho Zone 3D` — 65 file ảnh texture `.jpg`, khoảng 0,01 GB (thư mục Lam, Nano, Trần, _textures).

File nhị phân lớn (rfa/dwg/texture) không đẩy lên Git. Trên Git chỉ có danh mục máy đọc được để tra cứu.

## File danh mục

`kho-kien-truc-index.json` — 18.678 mục file model/ảnh chính (rfa, rvt, dwg, skp, dxf, jpg, png), nhóm theo 47 danh mục. Mỗi mục gồm đường dẫn tương đối trong kho, định dạng và dung lượng byte. Đường dẫn đầy đủ = thư mục gốc của kho + đường dẫn tương đối.

Danh mục tiêu biểu: 18-family-ghe-sofa (903), 30-family-phong-ngu (25), 39-giuong-ngu-tong-hop (184), 33-family-thang-may (80), 44-thiet-bi-ve-sinh-tong-hop (1.322), 28-family-phong-bep-tong-hop (1.423), 04-cau-thang-tong-hop (181), các nhóm cửa/cửa sổ, 34-family-thiet-bi-dien (2.296).

## Cách ChatGPT dùng danh mục này

1. Đọc `kho-kien-truc-index.json`, tìm danh mục và file vật dụng phù hợp (ví dụ ghế sofa trong `18-family-ghe-sofa`, giường trong `39-giuong-ngu-tong-hop`, thang máy trong `33-family-thang-may`).
2. Đăng ký vật dụng vào catalog của MCP server: tên tiếng Việt, danh mục, đường dẫn gốc trên thuypc, kích thước ước lượng.
3. Khi chèn vào bản vẽ: ưu tiên nạp hình học thật từ file gốc; nếu chưa nạp được hình học, dùng khối chi tiết theo đúng kích thước family và ghi rõ nguồn file trong thuộc tính đối tượng.
4. Không sửa/xóa file trong hai kho gốc. Không ghi mật khẩu/token vào code.
5. Giao diện và nhãn toàn bộ tiếng Việt có dấu, không còn nội dung liên quan Chili3D.
