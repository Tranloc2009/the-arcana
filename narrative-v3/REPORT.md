# THE ARCANA · Narrative Intelligence Overhaul V3.0

12/12/2026 · Bản thử nghiệm cục bộ · index-BdNZMkMe.js

[Mở trình đối chiếu offline](INSPECT.html) · [Đọc nguyên văn 210 cặp](BEFORE_AFTER.md) · [Dữ liệu và nguồn từng đoạn](evidence/pairs.json) · [Hội thoại nhiều lượt](evidence/chats.json) · [Cấu trúc gói Neon dự kiến](CORPUS.md)

## Đánh giá

Bản V3 giảm việc đưa từ khóa nội bộ vào câu văn và phân biệt được nhiều tình huống gần nhau hơn. Ví dụ khi người dùng kể rằng đối phương ít nhắn rồi lại rủ đi chơi, lượt sau có thể đối chiếu hai dữ kiện. Khi người dùng sửa chính mình là người rủ, engine bỏ kết luận đối phương chủ động. Vẫn nhận thấy cấu trúc lặp giữa các bài, nhất là phần dẫn từ lá quá khứ đến hiện tại và câu hỏi về quan hệ chưa rõ ràng. Có thể đưa ra câu đúng chủ đề rộng nhưng chưa đáp được chi tiết riêng.

**Chưa có bằng chứng biên tập độc lập về mức độ tự nhiên, đồng cảm hay chiều sâu ngang người đọc Tarot thật.** Toàn bộ hệ thống là quy tắc và dữ liệu trên máy. Không cần API AI, khóa hay máy chủ suy luận.

## Phép thử đối chứng

Dùng bản đã giao trong THE_ARCANA_DEEP.zip làm mốc. Đã so mã băm SHA-256 các tệp TypeScript sao chép vào before với gói trước. Giao diện main.tsx, Scene.tsx và style.css khớp gói cũ. Bộ bài sản phẩm không dùng seed thử nghiệm. Hàm answer gốc và composer mới nhận cùng câu hỏi, chủ đề đầu vào, thứ tự lá, chiều, vị trí, độ dài và phong cách. Chủ đề đầu vào lấy từ bộ phân tích hiện tại để cả hai engine được cấp cùng một phiên. Vì vậy đây không phải phép so sánh độc lập về độ chính xác phân loại. Không sử dụng gói sinh ngoài trong 210 cặp.

Có 210 câu hỏi độc lập, không trùng sau chuẩn hóa. Bảy nhóm mỗi nhóm 30 câu gồm tình yêu, học tập, gia đình, sự nghiệp, người cũ, mập mờ và teen code. Mỗi ca khởi đầu với lịch sử trống. Các phiên dùng 96 tổ hợp có thứ tự và chiều riêng biệt, bao phủ 144/156 tổ hợp lá và chiều. Dùng thêm một phép thử riêng cho đủ 156 tổ hợp. Các câu hỏi do trợ lý biên soạn, đã được dùng trong quá trình cải tiến, không phải bộ đánh giá mù. Không tra câu trả lời theo số ca hay theo bộ lá thử.

| Đo trên 210 câu | Bản trước | V3 |
|---|---:|---:|
| Có cụm bị cấm hoặc dấu hiệu lộ biến theo bộ dò | 83 | 0 |
| Từ khóa của lá bị đặt nguyên trong ngoặc kép | 206 | 0 |
| Đủ ba tên lá kèm đúng chiều | 206 | 210 |
| Từ 180 đến 350 từ theo khoảng trắng | 206 | 210 |
| Câu trả lời khác nhau hoàn toàn theo phép so chuỗi | 209 | 210 |
| Tần suất cao nhất của cùng một câu từ 7 từ trở lên | 103 | 26 |

[Thống kê cuối](evidence/summary.json) ghi cả các câu lặp phổ biến nhất. Bản đầu thử V3 còn 4 câu bị chặn nhầm, đã sửa trong các vòng sau. Đó là ca 31 học công thức, 57 học lập trình, 104 “bấp bênh” bị hiểu thành bệnh và 141 kể về ngày cưới đã định. Kết quả V3 dài 192–284 từ, trung vị khoảng 224. Mỗi bài có ba đoạn căn cứ theo lá, phần tổng hợp và dấu hỏi ở cuối. Những con số này chỉ đo cấu trúc. Hai cách diễn đạt khác chữ vẫn có thể trùng ý. Câu lặp nhiều nhất trước đây là một lời giới hạn, việc giảm câu đó không đủ để chứng minh chất lượng lập luận.

## Các vòng sửa và kiểm thử bổ sung

- [Vòng 1](evidence/round1.json) còn 37 câu không đủ tín hiệu chọn chủ đề, một câu kết xuất hiện 42 lần. [Vòng 2](evidence/round2.json) còn 4 câu cần chủ đề gợi ý. Vòng cuối không còn câu trống chủ đề trên tập này, điều đó không đồng nghĩa đúng cả 210 nhãn.
- [12 phiên bổ sung](evidence/chats.json) có 44 lượt xuất nguyên văn cả hai phiên bản. Thử sửa người mời, ngừng chờ, giả định chưa xảy ra, đổi chủ đề, giải lá vắng và đổi người được hỏi. Một vòng phát hiện từ “nói” trong “nghe họ nói” bị hiểu thành yêu cầu soạn lời. Bộ lọc cũng từng loại nhầm dữ kiện tuyển dụng trong chuyện gia đình và học tập. Đã thu hẹp các quy tắc và chạy lại.
- [Kiểm tra hướng lá và truy xuất](evidence/checks.json) bao gồm 78 × 2 hướng, bốn câu hỏi lần lượt đổi chiều, đảo vị trí hoặc thay bộ, Celtic Cross với 45 cặp, gói có điều kiện và sáu đoạn không phù hợp. Kiểm tra khác biệt chuỗi không phải xác nhận rằng mọi cách hiểu đều đúng.
- [Bộ test có sẵn](evidence/unit.txt) chạy PASS. Trong 200 biến thể có 196 nhãn chủ đề và 196 nhãn ý định đúng. [Bộ 30 câu](evidence/holdout.txt) đạt 30/30 sau hiệu chỉnh. Không dùng kết quả này để suy ra độ chính xác ngoài tập.
- [Trình duyệt](evidence/verified.json) dùng hồ sơ Playwright tách biệt. [Ma trận](evidence/matrix.json) chạy 10 kiểu trải, 5 phong cách và 3 mức độ dài ở các tổ hợp chọn mẫu, lưu và nhập lại nhật ký. [Khôi phục](evidence/regression.json) kiểm tra Esc, ghi chú và câu chưa gửi. [Mobile mô phỏng](evidence/teen.json) dùng câu không dấu, thay đổi ý định và hỏi tiếp sau khi tắt mạng. [Kiểm thử importer](evidence/pack.json) nhập 10.000 đoạn giả lập, từ chối ID trùng, truy xuất offline rồi gỡ. Console vẫn có cảnh báo ReadPixels và thông báo CSP dùng default-src. Chưa kiểm tra điện thoại vật lý hay gói Gemini Neon thật.
- Xem [màn hình mobile](screenshots/V3-mobile.jpg), [lượt sau](screenshots/V3-mobile-continuation.jpg), [Celtic Cross](screenshots/Q-cross.jpg), [nhập gói](screenshots/K1-import.jpg) và [trình xem](screenshots/inspect.jpg).

## Kiến trúc và truy vết

| Module trong src/narrative | Trách nhiệm |
|---|---|
| question.ts | Tách câu hỏi hiện tại, đối tượng, mục tiêu, hai cách hiểu và điều cần kiểm chứng. |
| emotion.ts | Ưu tiên phát biểu trực tiếp ở ngôi thứ nhất, loại giả định và phủ định. |
| interpret.ts, applications.ts | Gắn hướng lá với thao tác suy xét, vai trò vị trí và ứng dụng theo lĩnh vực. |
| argument.ts | Kết hợp dữ kiện, nhận định, điểm căng và kết luận. |
| crossCards.ts | So từng cặp, tìm lá củng cố hoặc đối trọng với lá trọng tâm. |
| planner.ts | Sắp xếp lập luận theo độ dài và phong cách, giữ bảng vị trí lá để đối chiếu. |
| composer.ts | Ghép các phần đã chọn, lọc nội dung, trả lời hoặc yêu cầu làm rõ. |
| repetition.ts | Kiểm tra lặp câu và cụm bốn từ. |
| relevance.ts | Lọc một số trường hợp lệch chủ đề, hỗ trợ học tập gắn với gia đình. |
| generic.ts | Kiểm tra lời khuyên chung và dấu hiệu bám vào câu hỏi. |
| claims.ts | Kiểm tra lá vắng, khẳng định vô căn cứ, sai phủ định và biến nội bộ. |
| followup.ts | Hỏi tiếp, đính chính, nhóm sự kiện và thay đổi chủ ý. |

Dùng explainReading(session, follow, corpus) từ src/narrative/composer.ts trong công cụ phát triển. Mỗi mục debug.claims có đoạn văn, vị trí ký tự, mảng turn, ID lá, nguồn, chiều và vai trò. support.verbatim phân biệt trích trực tiếp với suy diễn theo quy tắc. Các mã axis, operator, role và relation là quy tắc nội bộ. Mã rws chỉ nghĩa gốc theo chiều. external là ID gói thêm. Không phải mọi câu đều có nguồn lá, chẳng hạn lời xác nhận người dùng vừa sửa. Với nhận định tổng hợp, danh sách lượt là phạm vi ngữ cảnh, không khẳng định tất cả đều là bằng chứng độc lập. Worker chỉ trả văn bản và ID đã sử dụng. Trang INSPECT chỉ đọc dữ liệu giả lập của bộ QA, không đọc nhật ký người dùng.

## Chạy lại

Sau khi cài Node và chạy npm ci trong thư mục mã nguồn, dùng các lệnh sau. Không build lại giữa lúc đang chạy thử browser.

```powershell
npm run build
npm test
npx tsx tests/v3.ts
npx tsx tests/v3-regression.ts
npx playwright install chromium
npm run preview -- --port 4173 --strictPort
```

Nếu cổng 4173 đã phục vụ dist, bỏ qua lệnh cuối. Trong terminal khác tại thư mục mã nguồn chạy tiếp.

```powershell
Set-Location narrative-v3
node tests/run.cjs teen regression pack matrix
node tests/inspect.cjs
node tests/verify.cjs
```

Bộ test sẽ ghi đè bằng chứng cùng tên. Để so sánh các lần chạy, giữ một bản sao trước. Cần đọc cả trường complete và problem trong JSON vì runner có thể trả mã 0 dù ca bị ngắt.

## Giới hạn và ưu tiên tiếp

1. Kiểm chứng thêm các câu có nhiều người, phủ định lồng nhau và chuyển chủ đề ngầm. Cơ chế hiện tại dựa trên từ vựng và thứ tự lượt, chưa theo dõi được mọi tham chiếu.
2. Thẩm định độc lập độ liên quan của từng câu và bản dịch nghĩa lá. Dù mọi bài đều khác nhau, một câu về việc nói rõ giới hạn còn lặp 26 lần. Bộ lọc cú pháp không chứng minh không còn suy diễn.
3. Đối chiếu schema Gemini Neon thật, thử tải với độ dài thực, kiểm duyệt nguồn và xác nhận chất lượng sau khi chèn. Hiện chỉ nhận JSON theo hợp đồng thử, tối đa một đoạn bổ sung mỗi lượt.

