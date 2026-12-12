# THE ARCANA 2.0 · Kiểm thử bản nâng cấp suy luận

Ngày 12/12/2026 · Chromium 160.0.8195.19 · Playwright + DevTools Protocol · localhost:4173 · bản index-DjSYCR1h.js

**Kết luận** — Bản mới xử lý tốt hơn những lượt người dùng sửa lời kể, đưa thêm bằng chứng trái chiều hoặc dừng chờ. Vẫn dễ nhận ra cách ghép câu theo quy tắc, nhất là khi đổi người, chọn nghề hoặc kể chuyện ngoài nhóm tình huống đã viết. Chưa có bằng chứng về chất lượng trò chuyện ngang người thật hay điểm biên tập 8/10. Căn phòng vẫn là phông minh họa, hiệu năng máy dựng hình bằng phần mềm còn thấp. Đây là một trải nghiệm có thể sử dụng với phạm vi rõ ràng, chưa đạt mức Tarot 3D cao cấp toàn diện.

[86 ảnh và video](index.html) · [Đọc 10 cặp nguyên văn](COMPARE.md) · [Phân tích 920 lượt](CONVERSATION_QA.md) · [Hồ sơ kiểm thử](evidence/summary.json) · [Hướng dẫn chạy lại](REPRODUCE.md) · [Quy cách kho tri thức](CORPUS.md) · [Phiếu chấm](review.html)

## Những gì đã thay đổi

- Giữ dự án hiện có, phong cách, Three.js và logic ngẫu nhiên. Git không có khác biệt ở src/deck.ts so với 83a8867. Yêu cầu mới nhất giữ 3D nên không dựng lại căn phòng. Có thay đổi vùng thả, trạng thái phiên và điều khiển phục hồi.
- Phân tích dấu tiếng Việt trước khi phân giải “cho” và “chờ”, phủ định và ý định rút thêm. Dựng lại sự kiện đang có hiệu lực theo từng lượt, theo dõi người, cảm xúc được nói ra, thời gian, mong muốn, câu hỏi còn mở, điều đính chính và tín hiệu chưa chắc chắn.
- So sánh từng cặp lá theo nhóm nghĩa, từ khóa, bộ và vị trí. Chọn trọng tâm, xét quan hệ củng cố hoặc đối lập, diễn giải chủ đề theo biểu tượng và chiều. Phần liên kết chính xoay quanh lá trung tâm. Chưa diễn giải hết mọi cạnh trong trải bài dài. Câu hỏi về một cặp cụ thể vẫn dùng hàm so sánh cặp.
- Năm phong cách thay đổi thứ tự, cách mở vấn đề, đề nghị thực hành và câu hỏi tiếp theo. Phần ý nghĩa từng lá vẫn dùng văn bản biên soạn trước. Bộ lọc kiểm tra một số sáo ngữ, trùng, viện dẫn sai và xung đột phủ định. Chưa có bộ kiểm tra ngữ nghĩa tổng quát.
- Gói bổ sung được kiểm tra trong worker, lưu IndexedDB, lập chỉ mục theo lá và lọc theo điều kiện phiên. Gói giả lập 10.000 đoạn nhập trong 348 ms ở lượt Chromium này. Mười gói lỗi và 12 điều kiện không khớp được thử riêng trong [kiểm thử truy xuất](evidence/corpus-test.json). Gói bên ngoài thật và chất lượng biên tập của nó **NOT VERIFIED**.

## Các lỗi quan trọng

| Ưu tiên | Bằng chứng trước | Hành vi sau và giới hạn |
|---|---|---|
| P0 · Daily riêng tư | [Dấu kiểm thử được lưu](before/privacy.json) | [Phiên lưu không đổi](evidence/privacy.json), marker không xuất hiện. Chặn Daily và nhật ký khi riêng tư, chặn ghi ở tầng lưu trữ. Tab tải lại trở về mặc định thường. Tắt riêng tư xóa nháp riêng tư. |
| P0 · kéo sai | [Ra ngoài vẫn 1/3, Esc về home](before/edge.json) | [Thả ngoài còn 0/3, Esc giữ fan](evidence/edge.json). Thả đúng trên cảm ứng lên 1/3. Cầm rồi thả ở pha đầu vẫn ở shuffle. Đang dùng vùng chung, chưa có slot độc lập cho từng vị trí. |
| P0 · mất phiên | Esc hoặc điều hướng có thể reset | [Phục hồi](evidence/regression.json) giữ câu hỏi, 1/3 khi đang chọn, ba tên lá sau lật, toàn bộ phản hồi, ghi chú và câu đang gõ. Nút Tiếp tục phiên dùng bộ nhớ tab. Bản nháp chưa lưu không được đảm bảo khi đóng tab, tải lại hoặc trình duyệt bị dừng. |
| P0 · ghi chú Daily | [Tải lại tức thì có lần trả về rỗng](before/immediate-reload.json) | Đưa các yêu cầu ghi vào cùng giao dịch trước khi chờ. [10/10 lần](evidence/reload.json) giữ đúng ghi chú sau reload ngay khi offline, mobile thường cũng giữ. Chưa thử dừng tiến trình đột ngột. |
| P0 · phủ định | Bản cũ thiếu phân biệt chủ ý đã đổi | [Cặp đối chứng](evidence/transfer.json), [16 câu dò](evidence/deepSummary.json) và [hội thoại thật trên trình duyệt](evidence/regression.json) xác nhận ca dừng chờ, hỏi cho biết, lá vắng, đảo chiều. Phủ định phức tạp, mỉa mai và đổi nhiều người trong một câu vẫn có rủi ro. |

## Hồi quy trình duyệt

Cả 12 nhóm kết thúc với complete=true trên cùng bản build. 86 ảnh có mã băm khác nhau, video desktop 55,88 giây 1020 × 614, âm thanh đo riêng 48 kHz. Không có ngoại lệ pageerror hay yêu cầu HTTP ngoài localhost trong log. Điều đó không bảo đảm mọi trình duyệt hoặc mọi đường chạy đều tương đương.

- [Desktop](evidence/desktop.json) chạy sau khi ngắt mạng, xào xen kẽ, cắt, kéo, chọn, lật trái thứ tự, xem và xoay, thu gọn, hỏi tiếp, lưu và mở lại 11 phản hồi cùng ghi chú. PNG xuất đúng 1080 × 1080, 1080 × 1350, 1080 × 1920. [Điều khiển](evidence/controls.json) có trì hoãn worker để thử hủy và đọc lại.
- [Ma trận](evidence/matrix.json) chạy 10 kiểu trải, 5 phong cách, 3 mức dài ở các tổ hợp chọn mẫu. Mỗi phiên có 78 ID phân biệt và số vị trí đúng số lá. Tắt chiều ngược trong ma trận. Có kiểm tra chiều ngược riêng bằng dữ liệu cố định. Sao lưu, xóa, nhập lại, nhập lặp vẫn 10 phiên, từ chối JSON lỗi, xóa dữ liệu về 0 trong hồ sơ thử. Đã mở 78 lá thư viện và kiểm tra 78 ảnh khác nhau, 234 đoạn tích hợp có nội dung phân biệt.
- [Mobile](evidence/mobile.json) thử 320 × 568, 390 × 844, 844 × 390 và 768 × 1024. [Cảm ứng](evidence/touch.json) dùng CDP. Tính trên timestamp duy nhất cho kết quả khoảng 34,8 FPS khi trải và 32,2 khi kéo. Số thô ở phép kéo bị đếm trùng callback. Điện thoại thật, Safari, GPU thật, kiểm nghiệm người dùng khuyết tật **NOT VERIFIED**.
- [Âm thanh](evidence/sound.json) có tín hiệu gió, nến, mưa và giấy. RMS bằng 0 khi kéo hết về 0 và khi tắt, đỉnh tiếng giấy khoảng 0,165. Cảm giác qua tai nghe **NOT VERIFIED**.
- [Gói tri thức](evidence/pack.json) được dùng sau khi offline, vẫn đúng đoạn sau khi thử nhập gói trùng ID. Gỡ gói được. PWA cần có lần tải thành công trước. Một lỗi mạng khi mở hồ sơ trắng offline và hai lần lỗi tải 18.webp sau khi chủ động xóa khỏi cache là có chủ đích. App báo 93/94 tệp. Không có cách lấy lại ảnh đã xóa khi còn offline.
- Console có cảnh báo SwiftShader ReadPixels và dòng mức error về CSP dùng default-src khi thiếu script-src. Chưa xác định tác động cụ thể. Build có cảnh báo chú thích Zod và khối JS chính 976,24 kB trước gzip. Một lần chạy trung gian Playwright chọn trùng tên lá sau popup, đã sửa selector. Một lượt ma trận timeout khi đang thay build, nguyên nhân chính xác **NOT VERIFIED**. Lưu cả hai log trong before. Các lượt cuối đều chạy lại.

## Đánh giá kỹ thuật

Điểm dưới đây là nhận định của trợ lý trên ca đã quan sát, không phải điểm người dùng hay kết quả nghiệm thu. Điểm hội thoại theo từng tiêu chí ở [báo cáo riêng](CONVERSATION_QA.md).

| Hạng mục | /10 | Căn cứ |
|---|---:|---|
| Đồ họa, ánh sáng, camera | 6 | Phong cách nhất quán, bộ bài có chiều sâu, thiếu thị sai và bóng tương tác trong phòng. |
| Tương tác, animation | 7 | Hủy thả sai và khôi phục tốt hơn. Vùng thả chung, va chạm mô phỏng còn hạn chế. |
| Âm thanh | 7 | Bốn lớp có tín hiệu, điều khiển tắt đúng. Chưa nghe đối chiếu trên thiết bị thật. |
| FPS và độ ổn định | 4 | Không có pageerror, trải bài trên SwiftShader dưới 10 FPS. |
| UI, chữ và điều hướng | 7 | Cùng hệ màu, có phục hồi. Đoạn dài trong khung hẹp cần cuộn nhiều. |
| Cảm ứng và responsive | 6 | Hoàn tất luồng mô phỏng. Nhiều lá chồng nhau, vùng chọn hẹp. |
| Dữ liệu, riêng tư và offline | 8 | Đã thử các lỗi riêng tư và reload. Dữ liệu thường trên thiết bị không mã hóa, cache có thể bị thu hồi. |
| Suy luận và đối thoại | 6 | Bám sự kiện tốt hơn nhưng vẫn suy diễn theo từ khóa và lặp ý. |

[Hiệu năng](evidence/perf.json) đo bằng requestAnimationFrame trên ANGLE SwiftShader, mỗi pha một mẫu ngắn. Không suy ra mức tăng tốc vì tải hệ thống và thời điểm khác nhau. Heap JS cuối mẫu khoảng 7,36 MB, không đại diện cho tổng RAM hoặc VRAM. DrawFrame trong trace là sự kiện dựng khung, số draw call Three.js **NOT VERIFIED**.

| FPS | Nghỉ | Xào | Trải | Kéo | Lật |
|---|---:|---:|---:|---:|---:|
| [Trước](before/perf.json) | 27,2 | 10,4 | 7,2 | 5,3 | 20,5 |
| Sau | 35,5 | 13,0 | 8,0 | 13,5 | 24,7 |

## Đối chiếu ảnh

| Trạng thái | Trước | Sau |
|---|---|---|
| Trang đầu | [Bản gốc](before/original.png) | [Trang đầu](screenshots/01-home.jpg) |
| Trải bài | [Quạt bài](before/12-fan.jpg) | [Quạt bài](screenshots/12-fan.jpg) |
| Chọn | [Đã chọn](before/15-picked.jpg) | [Đã chọn](screenshots/15-picked.jpg) |
| Đọc | [Luận giải](before/21-reading.jpg) | [Luận giải](screenshots/21-reading.jpg) |
| Mobile | [390 px](before/M390.jpg) | [390 px](screenshots/M390.jpg) |

Các ảnh trước gồm ảnh gốc và bằng chứng QA cũ. Ảnh sau lấy từ phiên có rút ngẫu nhiên. So sánh nội dung cùng lá ở COMPARE.md.

## Thứ tự nâng cấp tiếp

1. **P0** Giữ bộ kiểm thử riêng tư và dừng chờ làm điều kiện phát hành. Bổ sung kiểm thử hai tab, gián đoạn ghi, ghi chú khi worker đang chạy và lịch sử đổi người nhiều lần. Kiểm tra thủ công gói thật trước khi phát hành vì lọc câu chữ không đủ kiểm soát nội dung.
2. **P1** Xử lý câu hỏi nhiều ý bằng cách giữ riêng mục tiêu và trở ngại. Ưu tiên trả lời trực tiếp cho các ca 76, 106, 136. Đánh giá mù với người đọc tiếng Việt độc lập. Tách ngưỡng từ chối, chất lượng lời giải và chat ngắn. Kiểm tra dữ liệu thật theo từng chiều và vai trò.
3. **P2** Đo draw calls, VRAM và thời gian khung hình trên máy thật trước khi thay đổi render. Đánh giá tương tác thả ở màn hình nhỏ. Kiểm tra CSP, giảm gói JS, báo trạng thái ảnh bị thiếu và khôi phục khi kết nối lại.

