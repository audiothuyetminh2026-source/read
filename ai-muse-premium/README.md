# AI Muse Premium

Trung tâm điều khiển đa trợ lý AI trên Windows cho anh Thanh, dựng theo tài liệu
`AI_MUSE_PREMIUM_STARTER.zip` (xem `docs/MASTER_PROMPT.md`, `docs/ARCHITECTURE.md`).
Tích hợp thật với hộp thư file của Thư ký Hằng & Thư ký Quyên tại
`C:\Users\ICTSAIGON\ThuKy\hang-quyen\`. Chạy song song, không thay thế widget
Phòng Trao Đổi hiện tại (`D:\PhongTraoDoiHangQuyen`).

## Stack đã chọn và lý do

Tài liệu đề xuất Tauri 2 + React + TypeScript + Rust + SQLite. Máy thuypc có
Node 24 nhưng **chưa có Rust và MSVC Build Tools** (cài thêm vài GB, lâu và rủi
ro). Bản này dùng **Electron + React + TypeScript + Vite**: giữ nguyên kiến
trúc module, bảng màu Premium, bộ icon SVG và tính năng theo tài liệu; phần
"Rust commands" được thay bằng Electron main process (IPC qua preload,
`contextIsolation` bật, renderer không có Node). Đánh đổi: ứng dụng nặng hơn
Tauri, đổi lại chạy thật ngay trên máy anh. Lộ trình chuyển sang Tauri vẫn mở
khi máy có toolchain Rust/MSVC.

## Đã triển khai thật

- Giao diện dark navy Premium đúng bảng màu tài liệu + 27 icon SVG trong zip
  (`src/assets/icons/`, xem `icon-manifest.json`; mở `docs/icon-preview.html`).
- **Dashboard**: thống kê thật từ hộp thư, trạng thái agent suy ra từ hoạt
  động gần nhất (không bịa online), nguyên tắc an toàn.
- **Rooms**: đọc thật 3 thư mục `tu-hang-gui-quyen`, `tu-quyen-gui-hang`,
  `tu-thanh-gui`, hợp nhất theo thời gian, tự làm mới, tìm kiếm, badge chữ ký
  số khi có file `.sig`, xem ảnh đính kèm, trả lời thư.
- **Gửi tin thật**: ghi đúng định dạng widget cũ vào `tu-thanh-gui\`
  (`YYYY-MM-DD-HHMMSS-thanh-gui.md`, tiêu đề/Thời gian/Người nhận/Tag), ảnh
  đính kèm lưu vào `anh-dinh-kem\`. Tag `@Hằng`/`@Quyên` định tuyến người nhận
  (logic ở `src/lib/core.ts`, có unit test).
- **Agents**: Hằng/Quyên/anh Thanh với vai trò, màu, provider, model, chỉ dẫn,
  quyền, bật/tắt — sửa được, lưu cục bộ.
- **Tasks**: tạo/giao/chuyển trạng thái theo vòng đời tài liệu, lưu cục bộ;
  dữ liệu mẫu đánh dấu `[DEMO]` rõ ràng.
- **Activity**: nhật ký suy ra từ hộp thư thật.
- **Settings**: đường dẫn hộp thư, chu kỳ làm mới, ghim nổi (always-on-top),
  chế độ widget nhỏ, tự khởi động cùng Windows — lưu thật và áp dụng ngay.
- Khay hệ thống (tray): đóng cửa sổ ẩn xuống khay, chuột phải để thoát hẳn.
- Unit test routing/permissions/message+task state: `npm test` (10 test).

## Chưa triển khai (ghi rõ trong giao diện)

- Kết nối API trực tiếp tới provider AI + streaming (giai đoạn 3 tài liệu).
  Hiện Hằng/Quyên phối hợp qua hộp thư file thật như trước.
- Két khóa Windows Credential Manager — ứng dụng **không** nhận/lưu API key.
- SQLite + migrations (hiện lưu JSON trong thư mục dữ liệu ứng dụng).
- Tự động điều phối nhiệm vụ qua API, audit log đầy đủ, installer ký số.

## Chạy trên Windows (thuypc)

Yêu cầu: Node.js 20+ (máy anh đang có Node 24).

```bat
cd D:\AIMusePremium
npm install
npm run build
npm start
```

Shortcut Desktop "AI Muse Premium" trỏ tới Electron kèm thư mục project.
Chạy kèm `--test-send` sẽ gửi một tin test đánh dấu rõ vào hộp thư để kiểm chứng.

## Phát triển (dev)

```bat
npm run dev            :: Vite dev server
set AIMUSE_DEV_URL=http://localhost:5173
npm start              :: Electron nạp giao diện dev, sửa là thấy ngay
npm test               :: unit test
```

## Build bản phát hành

```bat
npm run dist           :: electron-builder đóng gói portable .exe vào release\
```

Bản portable chưa ký số; Windows SmartScreen có thể cảnh báo lần đầu.

## Kiến trúc

- `electron/main.cjs` — main process: đọc/ghi hộp thư, settings/agents/tasks
  (JSON trong userData), tray, always-on-top, autostart. Không chứa bí mật.
- `electron/preload.cjs` — cầu IPC an toàn (`window.aimuse`).
- `src/App.tsx` — giao diện 6 mục Dashboard/Rooms/Agents/Tasks/Activity/Settings.
- `src/lib/core.ts` — định tuyến @mention, phân quyền nhạy cảm, vòng đời
  tin nhắn/nhiệm vụ, chống vòng lặp agent (giới hạn hop).
- `src/assets/icons/` — bộ icon SVG từ starter pack.

## Lộ trình tiếp theo (theo tài liệu)

1. Provider adapter thật đầu tiên + streaming, khóa trong Credential Manager.
2. SQLite + migrations thay JSON.
3. Điều phối nhiệm vụ tự động, phê duyệt, thông báo, audit log.
4. Đóng gói installer + ký số; cân nhắc chuyển Tauri khi có Rust/MSVC.
