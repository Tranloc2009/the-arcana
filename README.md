# THE ARCANA 2.0 · Long-Term Memory V1.0

Ứng dụng Tarot tiếng Việt chạy trên trình duyệt. Bản phát hành gồm 78 lá, 10 kiểu trải, bàn bài 3D, âm thanh, Tarot hằng ngày, Nhật ký và hội thoại tiếp nối. Phần luận giải dùng quy tắc trên thiết bị. Ứng dụng không cần tài khoản, máy chủ xử lý hội thoại hay khóa API.

Sau lần tải thành công đầu tiên, xem trạng thái ngoại tuyến trong Cài đặt trước khi ngắt mạng. Mã nguồn nằm trong `src/`, bản web đã biên dịch nằm trong `dist/`.

## Bộ nhớ dài hạn V1.0

Vào **Cài đặt → Bộ nhớ của Arcana → Bộ nhớ dài hạn** để bật. Mặc định tắt. Chỉ những lượt tiếp theo được lưu, không nhập ngược từ Nhật ký. Nếu Arcana hỏi về người cũ, trả lời “đúng”, “người khác” hoặc “số 1”, “số 2” theo danh sách. Khi có nhầm lẫn, dùng “Đính chính, …” hoặc sửa mục đã lưu trong Cài đặt.

Tắt để ngừng lưu và tra cứu. Xem, sửa, xóa từng lượt, xóa toàn bộ hoặc xuất JSON ở cùng mục. Kho nằm trong IndexedDB của trình duyệt và không mã hóa. Xóa bộ nhớ không xóa Nhật ký, cuộc trò chuyện đã hiển thị hoặc file đã xuất. Riêng tư được giữ qua tải lại trong cùng tab nếu sessionStorage hoạt động. Trong phiên riêng tư không thể mở Nhật ký, kho bộ nhớ hay Daily Tarot. Daily thông thường cũng không đọc hoặc ghi kho bộ nhớ dài hạn.

Xem [báo cáo và cách chạy kiểm thử](memory-v1/REPORT.md) và [so sánh hai chế độ](memory-v1/BEFORE_AFTER.md).

### Giới hạn của V1.0

- Bộ nhớ lưu theo trình duyệt và địa chỉ trang, không đồng bộ giữa các máy. Cả IndexedDB và bản sao JSON đều chưa được mã hóa. Người có quyền truy cập hồ sơ trình duyệt hoặc tệp xuất có thể đọc nội dung.
- Bộ nhớ dùng quy tắc tiếng Việt. Đại từ, nhiều người trùng tên, nhiều công việc hoặc ngành học và câu có nhiều lớp phủ định có thể bị hiểu sai. Trình tự cập nhật dựa vào lúc ghi nhận. Một câu trả lời khác đi không tự chứng minh lời giải tốt hơn.
- Khi đã bật, hệ thống đọc tập bản ghi của hồ sơ để truy xuất. Chưa xác minh hiệu năng với hồ sơ nhiều năm. Kiểm thử di động sử dụng mô phỏng Chromium.
- Tarot phục vụ suy ngẫm. Ứng dụng không xác nhận suy nghĩ của người khác hoặc dự đoán chắc chắn sự kiện.

## Kiểm thử bản phát hành

Tại thư mục gốc với Node.js 22.12 trở lên, cài các gói và chạy kiểm thử sau. Bộ kiểm thử kho tri thức sử dụng dữ liệu tổng hợp. Các kịch bản bộ nhớ dùng hồ sơ giả lập.

```sh
npm ci
npm run build
npm test
npx tsx tests/memory.ts
npx tsx tests/memory-regression.ts
npx tsx tests/memory-corpus.ts
npx playwright install chromium
node serve.mjs
```

Giữ máy chủ chạy tại http://localhost:4173/ và mở terminal thứ hai tại thư mục gốc.

```sh
cd memory-v1
node tests/run.cjs memory privacy mobile reload
node tests/verify.cjs
```

Các lệnh ghi lại bằng chứng trong `memory-v1/`. Bước xác minh kiểm tra kết quả từng luồng, kể cả trường hợp trình chạy trả mã 0 nhưng trình duyệt chưa hoàn thành. Xem [kết quả tổng hợp](memory-v1/evidence/summary.json) và [kiểm thử trình duyệt](memory-v1/evidence/verified.json).

## Khởi chạy

Mở http://localhost:4173/ khi máy chủ xem trước đang chạy. Trên Windows, chạy **Mo-Arcana.cmd** trong thư mục đã giải nén để khởi động lại bằng Node.js 22.12 trở lên. Giữ cửa sổ máy chủ mở trong lần tải đầu. Có thể dùng `node serve.mjs` tại thư mục dự án. Không mở trực tiếp index.html bằng file://.

1. Nhập câu hỏi hoặc để trống để nhận thông điệp trong ngày. Nút Ba lá mở danh sách 10 kiểu trải.
2. Bấm Bắt đầu trải bài, chọn cách xào, chọn chồng trên cùng rồi Trải ra bàn. Chạm hoặc kéo từng lá. Lật theo thứ tự tùy chọn và mở luận giải.
3. Chạm vào lá đã lật để xem gần và kéo ngang để xoay. Nhập câu hỏi tiếp theo hoặc chọn Rút thêm. Bấm Lưu để ghi cả cuộc trò chuyện và ghi chú. Lưu lại sau khi sửa.
4. Cài đặt cho phép đổi cách diễn giải, bật chế độ nhẹ và chọn phiên riêng tư trước khi bắt đầu. Bật biểu tượng loa để nghe âm thanh. Phím Esc đóng bảng hoặc thu gọn lời giải và giữ phiên. Nếu lỡ về đầu, dùng Tiếp tục phiên trong cùng tab. Bản nháp tạm mất khi tải lại. Phiên riêng tư không mở Daily hay nhật ký. Tắt riêng tư xóa nháp riêng tư.
5. Trong Cài đặt, chờ xác nhận gói ngoại tuyến. Cài ứng dụng từ menu trình duyệt nếu được hỗ trợ. Nhật ký gắn với đúng trình duyệt, hồ sơ và địa chỉ. Xuất JSON trước khi xóa dữ liệu hay đổi địa chỉ.

## Narrative Intelligence V3.0

Xem [báo cáo V3](narrative-v3/REPORT.md) và [trình so sánh offline](narrative-v3/INSPECT.html). Đối chiếu với engine trước nâng cấp bằng `npx tsx tests/v3.ts`. Hướng dẫn chạy các kiểm thử trình duyệt nằm trong báo cáo V3.

## Deep Reasoning Engine · hồ sơ trước V3

Chọn Cài đặt → Chuyên sâu để thử lời giải dài. Mục Kho tri thức cho phép nhập gói [JSON cục bộ](upgrade-qa/CORPUS.md). Bản phát hành không kèm kho Gemini 10K. Xem [QA hiện tại](upgrade-qa/FULL_QA_REPORT.md), [đối chiếu](upgrade-qa/COMPARE.md) và [cách chạy lại](upgrade-qa/REPRODUCE.md).

## Phát triển

Cài Node.js 22.12+ và npm. Chạy `npm ci`, `npm run dev`. Dùng `npm run build` để tạo dist rồi phục vụ nội dung dist ở gốc HTTPS hoặc localhost. Máy chủ chỉ phát tệp tĩnh. Không cần biến môi trường hay khóa API.

Chạy `npm test` sau build. Cài Chromium bằng `npx playwright install chromium ffmpeg`, mở `npm run preview` trên cổng 4173, sau đó chạy `npm run e2e` trong terminal khác. Ảnh và video mới sẽ cập nhật docs. Script chạy riêng có dùng ../work cho log tạm, hãy tạo thư mục này trước khi chạy lại nếu chỉ giải nén gói nguồn.

Tài liệu phiên bản trước gồm [QA](docs/QA_REPORT.md), [giới hạn](docs/KNOWN_ISSUES.md), [nguồn tài nguyên](docs/ASSET_REGISTRY.md), [kế hoạch](docs/IMPLEMENTATION_PLAN.md).
