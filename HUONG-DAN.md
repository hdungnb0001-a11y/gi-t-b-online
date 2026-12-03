# GIỰT BỒ ONLINE — Hướng dẫn nhanh

## 1. Chơi thử ngay (không cần TikTok)
Mở `giut-bo-online.html` (hoặc `index.html`) bằng Chrome/Safari → bấm **"Chơi thử ngay"**. Khách ảo tự vào, tặng quà, cầu hôn, giựt bồ, đánh ghen.
Nút ⚙ (góc phải) có bảng thử tay: gõ bình luận, bấm quà như người xem thật.

## 2. Luật chơi
- Quà → điểm: 1 xu = 5 điểm, 5 xu = 50, 30 xu = 200 (giữa các mốc tự nội suy, trên 30 xu +6,5 điểm/xu). Sửa trong `CFG.ptsTable`.
- Người xem gõ **nam** / **nữ** để chọn giới tính (TikTok không cung cấp giới tính). Top 1 nam = tân lang, top 1 nữ = tân nương, tự lên lễ đài.
- Tân lang/tân nương gõ **cầu hôn**, người kia gõ **đồng ý** (hoặc **từ chối**) → banner "Happy Wedding A + B".
- Sau khi kết đôi, ai cùng giới tính tặng quà vượt điểm người đang đứng đài → **"B đã thành công giựt bồ của A"**.
- Người bị giựt có 150 giây gõ **đánh ghen @tên** → trận 40 giây. Tự tặng quà = tăng sức mạnh; người xem cổ vũ bằng quà theo đội:
  - Đội A (người bị giựt): Hoa hồng 1 xu • Heo con 5 xu • Bánh vòng 30 xu
  - Đội B (người giựt): TikTok 1 xu • Tim ngón tay 5 xu • Nước hoa 20 xu
  - Tên quà TikTok khác nhau theo vùng → sửa trong ⚙ → "Bộ quà cổ vũ". Quà ngoài danh sách: gõ "phe A" / "phe B".
  - Hai bên lao vào đấm đá túi bụi (mặt xước, tóc rối). Người thua nằm lăn ra, 2 nhân viên khiêng cáng chạy vào đưa ra ngoài, 30 giây sau mới quay lại phòng tiệc (đổi `CFG.banSec`). Thắng: lấy lại ngôi (đối thủ mất 30% điểm); thua: mất 20% điểm.
- Di chuyển bằng bình luận: `bàn 1`…`bàn 6`, `trái` `phải` `lên` `xuống` (kèm số 1-5), `ngồi`, `giữa`, `cửa`, `vẫy tay`. Gõ `lên đài` khi không phải top → bị chặn.

- Chỉ cần vào xem live (không cần bình luận) là nhân vật tự bước vào sảnh và ngồi vào bàn (cần máy chủ cầu nối nhận được sự kiện "vào phòng" của TikTok). Sảnh tối đa 60 người (`CFG.maxHere`); đông hơn thì người ít điểm, im lặng lâu nhất ra ngoài nhường chỗ.
- Rời live: nhân vật đi ra cửa, điểm được giữ đến hết ngày. Quay lại (chỉ cần bình luận/tặng quà) thì vào lại với điểm cũ. Sang ngày mới (0h) điểm tự làm mới, bảng điểm cao nhất vẫn giữ.

## 3. Nối TikTok LIVE thật
Trình duyệt/điện thoại không đọc được bình luận-quà TikTok trực tiếp, nên cần **máy chủ cầu nối nhỏ** (file `server.mjs`, dùng thư viện không chính thức `tiktok-live-connector`):
1. Máy tính: cài Node.js → `npm install` → `node server.mjs ten_tiktok` → mở `http://localhost:8790/`.
2. iPhone cùng Wi‑Fi: mở địa chỉ `http://IP-may-tinh:8790/iphone` in ra trong cửa sổ lệnh.
3. Đám mây (để dùng 4G, tắt máy tính): đưa thư mục lên Render/Railway (có sẵn `render.yaml`, `Dockerfile`), đặt `ACCESS_KEY`. Trong game nhập địa chỉ máy chủ + ID TikTok + mã.
Mọi sự kiện đều đi qua hàm `handleTikTokEvent(type, user, value)` (trong `src/core.js`, cũng có trong file HTML).

## 4. Cài lên iPhone
Mở trang game bằng Safari (qua https) → Chia sẻ → **Thêm vào Màn hình chính**. Mở từ biểu tượng sẽ toàn màn hình. Muốn live: dùng TikTok → LIVE → chia sẻ màn hình (Phát trực tiếp màn hình) và chọn TikTok; đặt game ở ứng dụng nền.
Đóng gói ứng dụng gốc (Capacitor, GitHub Actions) có sẵn trong `app/` và `.github/` nhưng chưa được kiểm chứng; iOS cần máy Mac + tài khoản Apple Developer.

## Lưu ý
Chưa thử trên TikTok LIVE thật và iPhone thật (chỉ thử bằng trình duyệt giả lập + máy chủ giả). Thư viện TikTok không chính thức có thể ngừng hoạt động khi TikTok đổi giao thức.
