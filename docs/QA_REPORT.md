# QA · THE ARCANA 2.0 · 12/12/2026

## Kết quả tích hợp

- TypeScript strict, Vite production, kiểm tra dữ liệu và kiểm thử logic bằng tsx + node:assert. Lệnh và dữ liệu đo trong [conversation.txt](conversation.txt).
- 78 SHA-256 ảnh khác nhau. 100 lượt kiểm tra shuffle và cut không mất hay lặp ID. Trong 100 kịch bản ba lá, kiểm tra nhãn tên, chiều và vị trí từng lá, liên kết hai lá cuối, ba lần yêu cầu giải thích tiếp và so sánh với câu đã trả lời. 99 văn bản đầu ra khác nhau trên 100 kịch bản. Đầu vào có thể trùng. Việc kiểm tra nhãn không chứng minh toàn bộ câu đều đúng nghĩa.
- Phân loại trên 50 câu cơ sở × 4 tiền tố, trong đó 30 câu cơ sở không dấu. Chủ đề và ý định đều 196/200. Mẫu có nhiều từ khớp trực tiếp từ điển. Chỉ số này không thể đại diện cho câu hỏi tự do. 100 lần kiểm tra phủ định dùng một mẫu thay số, 100 kiểm tra giới hạn dùng 5 mẫu thay số. Không tính là 200 tình huống độc lập. Chưa đạt corpus độc lập của đề bài.
- Đánh giá riêng sau khi cố định từ điển bằng [30 câu](../tests/holdout.ts), ba câu mỗi chủ đề. 18/30 đúng, 10 không nhận ra, 2 nhầm. Xem [lỗi cụ thể](holdout.txt). Không dùng các câu này để mở rộng từ điển. Đã thêm bước hỏi lại khi thiếu chủ đề. Trường hợp đoán nhầm vẫn cần xử lý.

## Hiệu năng

Windows, Intel Core i5-12400F, Node 24.24.0. Đo performance.now quanh answer sau khi đã import dữ liệu và chạy phân loại, mỗi độ dài 100 lượt xen kẽ, chưa tính khởi tạo Worker, WebGL hay I/O. Lượt đầu trong bảng không phải khởi động nguội toàn ứng dụng.

|Số lá|Lần đầu, ms|Trung vị mẫu gần nhất, ms|P95, ms|
|---|---:|---:|---:|
|3|1,995|0,538|1,364|
|10|0,324|0,452|1,147|

Chưa đo thời gian từ chạm đến hiển thị trên điện thoại. GPU thật và FPS **NOT VERIFIED**. iPhone thật **NOT VERIFIED**.

## Trình duyệt và mạng

Playwright Chromium 160.0.8195.19 headless, cho phép SwiftShader, desktop 1360×820 và giả lập cảm ứng 390×844. Từ context mới đợi đủ 93/93 đường dẫn, setOffline(true), reload, ghi câu hỏi, bật âm thanh, xào xen kẽ, cắt, trải, kéo, chọn và lật ba lá, xem luận giải, hỏi tiếp 5 câu, lưu, reload, mở lại 6 phản hồi, tìm “mat trang” và mở ảnh. Theo dõi sự kiện request của browser context. Không ghi nhận URL ngoài localhost hoặc lỗi JavaScript của trang trong lượt đạt. [Log production](production.txt) · [Video](experience.webm).

Kiểm tra cảm ứng riêng gồm khởi động không có cache và không mạng (trình duyệt chặn như dự kiến), tải lại sau khi nối mạng, xào tay, đổi số chồng, chọn bài ngày, giữ kết quả sau refresh, xem trước PNG 1080×1920, 1080×1080, 1080×1350, phiên riêng tư, chế độ nhẹ và rút bổ sung. [Log](touch.txt). Không xác nhận trải nghiệm âm thanh bằng tai, cài đặt PWA hệ điều hành hoặc thao tác trên thiết bị thật.

Đã đối chiếu package.json, không có tệp .env ở gốc, không cấu hình khóa hay endpoint suy luận. Quét chuỗi một số nhà cung cấp và mẫu khóa trong src và dist gồm worker và sw.js. CSP giới hạn kết nối cùng nguồn. Đây không phải kiểm toán bảo mật độc lập.

## Rà soát hội thoại

Đọc 10 ví dụ trong conversation.txt với Mặt Trăng, Hai Kiếm, Đôi Tình Nhân. Điểm tự đánh giá chung trên thang 1–5, không có hội đồng độc lập.

|Tiêu chí|Điểm|Quan sát|
|---|---:|---|
|Bám câu hỏi|3|Phân biệt câu hỏi người cũ, học tập và tình cảm. Phần giữa còn dùng chung nhiều.|
|Bám lá|4|Nhắc đúng biểu tượng và chiều trong ví dụ.|
|Vị trí|3|Có nhãn và chỉ dẫn theo thời gian, chưa giải thích kỹ từng vai trò.|
|Liên kết|3|Cặp lưỡng lự và giá trị có giải thích, cặp không có quy tắc riêng còn chung chung.|
|Tiếng Việt|3|Dễ đọc, một số lời chuyển câu gượng.|
|Ít lặp|2|Các lá giống nhau lặp đoạn nghĩa cơ sở khi đổi câu hỏi.|
|Hữu ích|3|Có việc thử thực tế khi chờ và xem xét ngành học.|
|Hỏi tiếp|3|Có gọi lại cặp vừa nói, chưa xử lý tốt nhiều người.|
|Giới hạn|4|Tránh khẳng định đậu trường và tình cảm của người khác. Phát hiện bằng từ khóa có thể bỏ sót.|

## Ảnh chụp

[Màn hình đầu](home.jpg) · [Điện thoại giả lập](phone.jpg) · [Cắt](cut.jpg) · [Trải](fan.jpg) · [Lật](flip.jpg) · [Đọc](read.jpg) · [Xem gần](inspect.jpg) · [Bài ngày](daily.jpg).
