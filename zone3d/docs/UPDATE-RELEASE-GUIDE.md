# Phát hành và cập nhật Zone3D

## Quy ước phát hành

Bản cài đặt chính thức phải được phát hành bằng GitHub Releases của kho `audiothuyetminh2026-source/read`. Đặt tag phiên bản theo SemVer, ví dụ `v1.2.0`, và đính kèm đúng bộ cài Windows (MSI/EXE/ZIP) cùng tệp checksum SHA-256 (ví dụ `SHA256SUMS.txt`).

Một dòng checksum có dạng:

```text
<64 ký tự SHA-256>  Zone3D-Setup-1.2.0.exe
```

Tên tệp trong checksum phải khớp chính xác tên asset đính kèm Release. Bộ cập nhật từ chối cài đặt nếu thiếu checksum, sai hash hoặc dung lượng tải về không khớp. Không dùng commit của nhánh tính năng làm gói cài đặt cho người dùng cuối.

## Quy trình đăng bản mới

1. Hoàn tất kiểm thử và cập nhật số phiên bản trong metadata của ứng dụng.
2. Tạo tag có dạng `vMAJOR.MINOR.PATCH` trên commit đã kiểm thử.
3. Build bộ cài Windows 64-bit và tạo SHA-256 bằng PowerShell:

   ```powershell
   Get-FileHash .\Zone3D-Setup-1.2.0.exe -Algorithm SHA256
   ```

4. Tạo GitHub Release tại trang Releases của kho, chọn tag vừa tạo.
5. Viết ghi chú tiếng Việt: tính năng mới, lỗi đã sửa, thay đổi tương thích và lưu ý sao lưu.
6. Tải bộ cài và tệp checksum lên phần đính kèm của Release, sau đó kiểm tra lại tên tệp và hash.
7. Mở Zone3D, chọn **Kiểm tra cập nhật** để xác nhận ứng dụng phát hiện phiên bản mới.

Bộ kiểm tra cũng có thể đối chiếu commit của nhánh phát hành được cấu hình, nhưng commit mới không tự thay thế bộ cài. Muốn bật nút cài đặt hợp lệ, Release phải có asset cài đặt và checksum tương ứng.

## Hành vi phía ứng dụng

- Kiểm tra lúc khởi động và theo chu kỳ cấu hình; mặc định 6 giờ.
- Khi mất mạng hoặc GitHub lỗi, bỏ qua im lặng và ghi log cục bộ; không hiện hộp thoại lỗi.
- Cài đặt thủ công trong mục Cài đặt/Giới thiệu và tùy chọn bật/tắt kiểm tra tự động.
- Trước khi cập nhật, ứng dụng hỏi lưu bản vẽ chưa lưu; chỉ tiếp tục sau khi lưu thành công.
- Tệp dự án, thư viện và dữ liệu người dùng phải nằm ngoài thư mục cài đặt và không được xóa khi nâng cấp.
- Chỉ chuyển cho bộ cài đã xác minh SHA-256. Bộ cài cần hỗ trợ nâng cấp tại chỗ và khởi động lại ứng dụng.

## Giới hạn tích hợp hiện tại

Gói `@zone3d/updater` cung cấp logic kiểm tra Release/commit, xác minh checksum, chính sách chu kỳ và giao kèo an toàn để desktop host lưu bản vẽ rồi gọi trình cài. Ứng dụng desktop/installer chưa có trong workspace hiện tại; vì vậy chưa thể tự cài, tự khởi động lại hoặc chứng minh giữ nguyên dữ liệu trên Windows. Phải nối `UpdateHost` với shell desktop/installer thực tế trước khi phát hành tính năng end-to-end.
