# THE ARCANA 2.0 · Bản thử nghiệm

Mở http://localhost:4173/ khi máy chủ xem trước đang chạy. Trên Windows, chạy **Mo-Arcana.cmd** trong thư mục đã giải nén để khởi động lại bằng Node.js 22.12 trở lên. Giữ cửa sổ máy chủ mở trong lần tải đầu. Có thể dùng `node serve.mjs` tại thư mục dự án. Không mở trực tiếp index.html bằng file://.

1. Nhập câu hỏi hoặc để trống để nhận thông điệp trong ngày. Nút Ba lá mở danh sách 10 kiểu trải.
2. Bấm Bắt đầu trải bài, chọn cách xào, chọn chồng trên cùng rồi Trải ra bàn. Chạm hoặc kéo từng lá. Lật theo thứ tự tùy chọn và mở luận giải.
3. Chạm vào lá đã lật để xem gần và kéo ngang để xoay. Nhập câu hỏi tiếp theo hoặc chọn Rút thêm. Bấm Lưu để ghi cả cuộc trò chuyện và ghi chú. Lưu lại sau khi sửa.
4. Cài đặt cho phép đổi cách diễn giải, bật chế độ nhẹ và chọn phiên riêng tư trước khi bắt đầu. Bật biểu tượng loa để nghe âm thanh. Phím Esc đóng bảng, thu gọn lời giải hoặc về đầu.
5. Trong Cài đặt, chờ xác nhận gói ngoại tuyến. Cài ứng dụng từ menu trình duyệt nếu được hỗ trợ. Nhật ký gắn với đúng trình duyệt, hồ sơ và địa chỉ. Xuất JSON trước khi xóa dữ liệu hay đổi địa chỉ.

## Phát triển

Cài Node.js 22.12+ và npm. Chạy `npm ci`, `npm run dev`. Dùng `npm run build` để tạo dist rồi phục vụ nội dung dist ở gốc HTTPS hoặc localhost. Máy chủ chỉ phát tệp tĩnh. Không cần biến môi trường hay khóa API.

Chạy `npm test` sau build. Cài Chromium bằng `npx playwright install chromium ffmpeg`, mở `npm run preview` trên cổng 4173, sau đó chạy `npm run e2e` trong terminal khác. Ảnh và video mới sẽ cập nhật docs. Script chạy riêng có dùng ../work cho log tạm, hãy tạo thư mục này trước khi chạy lại nếu chỉ giải nén gói nguồn.

Xem [QA](docs/QA_REPORT.md), [giới hạn](docs/KNOWN_ISSUES.md), [nguồn tài nguyên](docs/ASSET_REGISTRY.md), [kế hoạch](docs/IMPLEMENTATION_PLAN.md).
