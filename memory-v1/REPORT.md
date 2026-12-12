# THE ARCANA · Bộ nhớ dài hạn V1.0

**12/12/2026 · Bản chạy cục bộ tại http://localhost:4173/**

144 hồ sơ mô phỏng có chuỗi nhập khác nhau, mỗi hồ sơ 3 phiên, từ 6 đến 8 lượt. Tổng cộng **432 phiên và 936 cặp phản hồi**. Có 396 lượt khác nhau giữa hai chế độ và 540 lượt giống nhau. Khác biệt câu chữ không tự chứng minh chất lượng. Bộ kiểm tra tự động đạt 4.488 điều kiện và 20 phép thử riêng về nhận nhầm dữ kiện. Chưa có đánh giá mù bởi người đọc Tarot.

[So sánh nguyên văn mọi lượt](BEFORE_AFTER.md) · [Lịch sử, điểm truy xuất và nguồn](evidence/scenarios.json) · [Tổng hợp](evidence/summary.json) · [Đối chiếu trình duyệt](evidence/verified.json)

## Một cặp phản hồi thực tế

Trong ca alias-1, người dùng từng nói “Họ ít khi chủ động nhắn tin.” và “Tôi vẫn muốn chờ thêm.”. Phiên sau bắt đầu bằng “Người ấy đã rủ tôi đi chơi.”. Cả hai nhánh đều nhận câu trả lời “Đúng” ở lượt 5, với Hoàng Hậu ngược, Phán Xét xuôi và Hai Tiền xuôi.

**Tắt**

> Phán Xét nhắc bạn xem lại quyết định cũ với những gì giờ đây bạn biết. Bạn có thể hỏi họ muốn tiếp tục tìm hiểu theo hướng nào, trước khi tự đặt thêm kỳ vọng.

**Bật**

> Bạn từng kể người ấy ít chủ động liên lạc. Lần này họ lại mở lời hẹn. Đó là một thay đổi ở cách họ bắt chuyện. Còn việc hai người mong gì ở nhau thì lời mời này chưa trả lời được.
>
> Khi cân nhắc lời hẹn, hãy để ý xem ai cùng bạn chọn thời gian và địa điểm.

Chỉ nhánh bật đã hỏi xác nhận danh tính ở lượt trước. Cùng một tiếng “Đúng” vì thế có ý nghĩa khác nhau giữa hai nhánh. Câu cuối ở nhánh bật lấy từ đoạn kiểm thử cục bộ fixture-contact. Đoạn này yêu cầu cả tiền sử ít chủ động và lời hẹn mới. Khi người dùng xóa hoặc đính chính dữ kiện cũ, nó không còn đủ điều kiện.

## Cách hoạt động

- **Đồng ý trước khi ghi.** Mở Cài đặt → Bộ nhớ của Arcana, bật Bộ nhớ dài hạn. Khi tắt, lượt đọc thường chỉ kiểm tra cờ đồng ý. Không đọc hồ sơ để luận giải, không ghi mới và không nhập ngược Nhật ký. Vẫn quản lý dữ liệu cũ được khi chủ động mở mục này.
- **Nguồn và hiệu lực.** Mỗi lượt có mã phiên, thứ tự, thời gian ghi, cụm thời gian người dùng nói nếu nhận ra, nguyên văn đầu vào, đối tượng, liên hệ, chủ đề, ý định, trạng thái, lá và vị trí. Dữ kiện thay đổi có liên kết đến lượt thay thế. Sửa thủ công thay văn bản gốc và trích xuất lại. Xóa một lượt bỏ các dữ kiện cùng lượt và không phục hồi mặc định dữ kiện cũ đã bị thay thế.
- **Các góc nhìn.** Từ các bản ghi, hệ thống tạo đồ thị người dùng và người được nhắc, chuỗi cảm xúc, quyết định, câu hỏi, các phiên trải và tập dữ kiện còn hiệu lực. Lượt chưa rõ danh tính được giữ riêng. Không lưu ghi chú hay coi lời luận giải là bằng chứng. Dấu vân tay câu trả lời giúp tránh dùng lại lời khuyên.
- **Đối tượng.** Trong cùng mạch có thể dùng đại từ. Qua phiên mới, tên trùng vẫn cần xác nhận trừ khi có dấu hiệu chỉ đích danh người từng kể và chỉ có một ứng viên. Có thể trả lời “đúng”, “người khác” hoặc chọn số. Chỉ tối đa 5 ứng viên gần nhất được đề xuất. Nếu có nhiều người cùng tên và cùng ngày, nên nói rõ hoặc sửa trong Cài đặt.
- **Truy xuất.** Loại phiên hiện tại, người khác, chủ đề không phù hợp, lượt chưa xác nhận và dữ kiện hết hiệu lực. Xếp hạng phần còn lại theo ý định, từ liên quan, quan hệ giữa sự kiện, thời gian, độ xác nhận và thông tin đối lập. Ưu tiên mâu thuẫn để làm rõ thay đổi, loại dữ kiện bị phủ định khỏi điều kiện chọn nội dung. Hạn chế nhắc lại thông tin sau 180 ngày. So khớp câu hỏi cũ theo chữ đã chuẩn hóa và kiểm tra quyết định về sau.
- **Lời giải.** Tách lời người dùng khỏi ý nghĩa các lá và giả thuyết. Chỉ đưa dữ kiện liên quan vào truy vấn kho cục bộ. Khi xác nhận hoặc đính chính, câu trả lời có thể tập trung vào sự thay đổi. Hệ thống chọn lá trước khi truy xuất. [Đối chiếu SHA-256](evidence/v3-hashes.json) xác nhận Scene.tsx, deck.ts, cards.ts, room.webp và style.css giữ nguyên so với gói V3.
- **Riêng tư.** Kho IndexedDB arcana-memory độc lập với Nhật ký, chỉ trên trình duyệt hiện tại và không mã hóa. Phiên riêng tư không mở kho này, không mở Daily hay Nhật ký. Cờ riêng tư được giữ qua tải lại trong cùng tab bằng sessionStorage nếu trình duyệt cho phép. Daily bình thường vẫn có cơ chế lưu riêng theo ngày và không dùng bộ nhớ dài hạn. File xuất JSON chứa nội dung nhạy cảm. Xóa kho không thu hồi file đã tải, bản Nhật ký hay tin nhắn đang mở. Có thể xóa cả dữ liệu ứng dụng qua Xóa dữ liệu cá nhân khi đã thoát riêng tư.

## Phương pháp và kết quả

Mỗi nhóm có 12 biến thể. Mỗi hồ sơ khởi tạo kho rỗng. Hai nhánh chạy riêng qua compose và advance, cùng câu hỏi, lựa chọn lá, chiều, vị trí, độ dài, phong cách và gói nội dung. Bộ bài cố định chỉ có trong kiểm thử. Mỗi nhánh giữ riêng các câu trả lời trước của chính nó. Thời gian phiên mô phỏng có khoảng cách khác nhau.

| Nhóm | Kiểm tra chính | Kết quả |
|---|---|---|
| alias, deny, switch | Đại từ, xác nhận, từ chối và đổi người giữa lượt | 36/36 |
| multiple, namesake, revision | Hai người, trùng tên, xác nhận có tên và đính chính qua phiên | 36/36 |
| career, study | Nghỉ việc, diễn biến cảm xúc, gia đình đổi ý và chuyển ngành | 24/24 |
| correct, delete | Sửa hoặc xóa trước khi tra lại, chặn đoạn phụ thuộc dữ kiện cũ | 24/24 |
| repeat | Lặp câu hỏi và cùng lá, kiểm tra có nhận ra và đổi phần kết | 12/12 |
| private | Thêm kiểm tra chặn mở IndexedDB tại readTurn cho riêng tư và Daily | 12/12 |

Trong vòng đầu 120 ca có 105 điều kiện không đạt. Các lỗi gồm nhận “Ổng”, “Crush”, “Nyc”, “Ex”, “Ngta” là tên, mất ngữ cảnh công việc khi người dùng lo lắng và gán nhầm việc người khác nghỉ làm. Sau khi bổ sung chặn lặp, 24 kiểm tra kho nội dung phát hiện đoạn thử đã được dùng ngay từ phiên cũ. Đã đổi điều kiện thử để yêu cầu cả hai sự kiện và đưa dữ kiện của lượt vừa được xác nhận vào truy vấn. Bổ sung 24 ca trùng tên và đính chính. Kết quả lưu là lần chạy cuối.

### Trình duyệt và offline

Chromium 160.0.8195.19 qua Playwright với hồ sơ thử độc lập, WebGL phần mềm và mô phỏng cảm ứng. 4/4 luồng hoàn tất, 28 ảnh, không có lỗi JavaScript chưa xử lý hay yêu cầu HTTP ra ngoài localhost. Có 16 cảnh báo đồ họa trong console. Một yêu cầu thất bại do cố ý ngắt mạng trước lần truy cập đầu tiên. Phải tải lần đầu khi có mạng hoặc máy chủ cục bộ.

- [Bộ nhớ](evidence/memory.json) kiểm tra mặc định tắt, bật sau một phiên không lưu, ngắt mạng, tải lại, xác nhận đúng người, sửa, [xuất JSON thử](evidence/backup.json), xóa một lượt, giữ nguyên kho khi riêng tư và khi tắt, xóa hết khi offline. [Ảnh xác nhận](screenshots/A2-confirm.jpg) · [Phản hồi](screenshots/A3-recalled.jpg) · [Danh sách](screenshots/A4-list.jpg).
- [Riêng tư](evidence/privacy.json) kiểm tra Daily đã tồn tại, chặn Nhật ký, nội dung phiên đã lưu không thay đổi, cờ riêng tư còn sau khi tải lại và dấu thử không xuất hiện trong phiên đã lưu. So sánh kho trước và sau kiểm tra ghi. Phép thử riêng ở tầng readTurn đặt bẫy mọi truy cập IndexedDB và ghi nhận 0 lần mở trong các lệnh riêng tư và Daily.
- [Di động](evidence/mobile.json) kiểm tra Daily giữ lời giải và ghi chú, riêng tư vẫn bật sau thao tác Hôm nay, không có nút Lưu, thêm lá. [Cài đặt trên màn hình 390 px](screenshots/M-memory.jpg). [Tải lại tức thời](evidence/reload.json) giữ ghi chú cả 10 lần.
- TypeScript, Vite PWA, [kiểm tra nền](evidence/unit.txt) và [hồi quy](evidence/regression.txt) đều qua. Hồi quy gồm 12 hội thoại, 44 lượt, 156 tổ hợp lá và chiều, 6 đoạn không an toàn. [Kho 10.000 đoạn tổng hợp](evidence/corpus-test.json) kiểm tra xác thực, lập chỉ mục và truy vấn riêng. Kịch bản bộ nhớ dùng gói nhỏ có điều kiện, không phải dữ liệu Gemini Neon thật.

### Kiểm tra lại trước khi phát hành

Đã đối chiếu 233 tệp trong src, public, tests và dist với gói V1.0 bằng SHA-256. Cả 233 tệp khớp. Đã chạy lại npm run build, npm test và ba bộ kiểm thử memory. Lần chạy Playwright song song ghi nhận thêm một yêu cầu required.json bị hủy (ERR_ABORTED), khiến bước verify không đạt. Chạy lại riêng luồng mobile trên cùng bản build, không thay đổi tiêu chí, rồi kiểm tra lại cả bốn luồng bằng verify.cjs đã đạt. Chưa xác định nguyên nhân hủy yêu cầu ở lần đầu.

## Hạn chế

**NOT VERIFIED** với kho Gemini Neon chính thức, máy iOS/Android thật, hồ sơ tích lũy nhiều năm và đánh giá chất lượng bởi người dùng thật. Cách hiểu dùng quy tắc tiếng Việt, có thể bỏ sót biệt danh, mỉa mai, câu nhiều người hoặc nhiều phủ định. Các chủ đề của bản thân có thể gộp hai công việc hoặc hai ngành khác nhau. Mốc thời gian trong câu được lưu ở dạng cụm chữ, thứ tự cập nhật dựa vào thời điểm ghi. Việc đổi phần kết chưa đảm bảo không lặp ý. Trò chuyện đang mở vẫn dùng ngữ cảnh nội phiên. Kho được đọc và ghi theo cả tập bản ghi, cần đo thêm khi có nhiều dữ liệu. Build cảnh báo gói JavaScript lớn và chú thích thư viện Zod.

## Chạy lại

Từ thư mục dự án đầy đủ với Node.js 22.12+ và Chromium cho Playwright, chạy npm ci, npm run build, npm test, sau đó lần lượt chạy các lệnh sau. Với phần trình duyệt, giữ máy chủ chạy ở cổng 4173 bằng node serve.mjs trong cửa sổ riêng. Kết quả kiểm thử sẽ ghi lại vào thư mục báo cáo.

```powershell
npx tsx tests/memory.ts
npx tsx tests/memory-corpus.ts
npx tsx tests/memory-regression.ts
Set-Location memory-v1
node tests/run.cjs memory privacy mobile reload
node tests/verify.cjs
```

