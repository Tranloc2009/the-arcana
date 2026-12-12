# THE ARCANA · Báo cáo kiểm thử toàn diện

**Ngày 12/12/2026 · http://localhost:4173/ · 5,4/10 · Chưa nên phát hành dưới nhãn cao cấp**

[Thư viện 80 ảnh và video](index.html) · [Video desktop](desktop.webm) · [Âm thanh ASMR](evidence/asmr.wav) · [Kết quả 9 lượt chạy](evidence/summary.json) · [Mã kiểm thử](tests/)

## 1. Kết luận cho quyết định phát hành

**THE ARCANA đã là một MVP dùng được. Cảm giác cao cấp chủ yếu đến từ ảnh nền và bố cục mở đầu.** Người mới có thể tự đi hết nghi thức, xem bài, trao đổi và mở lại lịch sử khi mất mạng. Bộ bài có hình học 3D, có thể xoay và lật riêng từng lá. Khi kéo một chồng, chỉ một lá đi theo tay. Khi thả ngoài bàn, hệ thống vẫn tính là chọn. Căn phòng là một ảnh phẳng. Người dùng nhìn thấy sự khác biệt ngay khi bắt đầu tương tác.

**Hội thoại còn ở mức mẫu câu theo quy tắc.** Ứng dụng biết từ chối giải lá chưa rút và đôi khi gợi được một việc thực tế. Nó bỏ qua phủ định, nhầm “cho” với “chờ”, trích hai nhãn chủ đề rồi bỏ ngỏ chính câu hỏi về mâu thuẫn. Người đang tìm một cuộc trò chuyện như với người thật sẽ nhận ra giới hạn sau vài lượt.

**Chặn phát hành vì lỗi P0.** Khi đã có bài ngày, mở “Hôm nay” từ chế độ riêng tư có thể tự tắt riêng tư và ghi câu hỏi tiếp nối. Đã đọc lại được tin nhắn đánh dấu sau reload. Đây là rủi ro dữ liệu lưu trên thiết bị dùng chung. Không có bằng chứng dữ liệu bị gửi ra ngoài.

![Màn hình đầu](screenshots/01-home.jpg)

## 2. Cách kiểm tra và độ tin cậy

- Truy cập trực tiếp website đang chạy bằng Playwright Chromium 160.0.8195.19 headless trên Windows, Intel Core i5-12400F. Dùng hồ sơ mới riêng cho từng lượt. Không dùng dữ liệu trình duyệt của chủ máy. Mọi thao tác xóa, nhập và gây thiếu cache chỉ áp dụng cho dữ liệu thử tự tạo.
- Desktop 1360×820. Giả lập cảm ứng 390×844, xem thêm 320×568, 768×1024 và 844×390. Mobile dùng DPR 1. WebGL qua ANGLE Vulkan SwiftShader. Thiết bị thật **NOT VERIFIED**.
- Dùng Chrome DevTools Protocol cho Performance, Tracing, WebAudio, Runtime và Input. Ghi console, pageerror, request, requestfailed, phản hồi HTTP lỗi, phiên IndexedDB, tệp tải xuống và trạng thái giao diện. Đối chiếu mã nguồn ở chế độ đọc để xác định nguyên nhân. Không build lại, không sửa nguồn.
- 9 lượt hoàn tất nghĩa là kịch bản chạy hết. Điều này không có nghĩa mọi điều kiện sản phẩm đều đạt. 80 ảnh JPEG giải mã được và có 80 SHA-256 khác nhau. Video WebM 1020×614, 63,88 giây, đã thử phát và tua đến giây 60. Video Playwright không có âm thanh, WAV là lượt đo riêng.
- Thang điểm chuyên môn từ 0 đến 10. Mốc 5 là dùng được nhưng hạn chế rõ, 8 là tốt trong phạm vi đã thử, 10 cần trải nghiệm hoàn thiện và bằng chứng rộng. Trung bình đều 18 mục, 98/180. P0 có quyền chặn phát hành bất kể điểm trung bình. Điểm phản ánh một đợt QA, không phải khảo sát người dùng.

## 3. Bảng điểm

|Hạng mục|/10|Căn cứ|
|---|---:|---|
|Mỹ thuật và asset|8|Bố cục mở đầu có điểm nhìn, ánh nóng lạnh và bộ tranh đồng nhất. [01](screenshots/01-home.jpg)|
|Không gian 3D|4|Ảnh phòng không có chiều sâu thay đổi theo camera. Bài là đối tượng 3D rõ nhất.|
|Vật liệu lá và độ sắc nét|6|Cạnh dày, góc bo và vân giấy. Ảnh đủ rõ khi xem gần, lớp bài xếp thiếu độ nặng. [20](screenshots/20-rotate.jpg)|
|Ánh sáng, bóng, camera|5|Chuyển khung nhẹ. Không thấy phản xạ nến hay bóng tiếp xúc riêng theo từng lá.|
|Cầm, xào, cắt, trải và gom|6|Hai kiểu xào, hai hoặc ba chồng. Kéo bộ chỉ nhấc một lá. [E1](screenshots/E1-hold.jpg)|
|Kéo, chọn, lật và xem gần|5|Lật trái thứ tự hoạt động. Thả ngoài vùng vẫn chọn. [17](screenshots/17-last-first.jpg)|
|Animation và hiệu năng quan sát|4|Kéo nhiều lá khựng trên SwiftShader. Không suy rộng sang GPU thật.|
|UI desktop và typography|7|Serif, vàng nhạt và phân cấp rõ. Chữ hướng dẫn trùng bài ở vài bước.|
|Responsive và cảm ứng|6|Hoàn thành bằng chạm, kéo và xoay ngang. Vùng chọn dày, màn hình hẹp dễ che chữ.|
|Bàn phím và khả năng tiếp cận|4|Có Enter và Esc. Tab lọt ra nền, Esc xóa dở phiên, nút ẩn còn nhận focus.|
|Hiểu câu hỏi tiếng Việt|4|Tách được học tập khỏi từ “yêu”, xử lý kém phủ định và câu nhiều ý.|
|Luận giải và liên kết nhiều lá|4|Có vị trí, chiều, chất. Phân tích cặp còn chung và thiếu bước tổng hợp.|
|Đối thoại, tự nhiên và chống lặp|4|Nhớ được lá, thiếu bám sát lời vừa nói. Tóm tắt lặp nguyên văn.|
|Bộ bài và dữ liệu|8|78 ảnh khác nhau, đúng cơ cấu, không trùng ID trong 10 phiên đã xuất. Kho nghĩa còn mỏng.|
|Nhật ký, IndexedDB và chia sẻ|8|Lưu, khôi phục, lọc và xuất hoạt động. Ghi chú chưa bấm lưu dễ mất.|
|Riêng tư trong phiên|2|Tái hiện ghi dữ liệu sau khi bật riêng tư và mở lại bài ngày.|
|Âm thanh và ASMR|5|Điều khiển từng lớp có tác dụng. Tiếng xào đều như chuỗi xung, thiếu cảm giác giấy thật.|
|Ngoại tuyến và ổn định chức năng|8|Luồng dài hoàn tất offline, không có pageerror. Cache thiếu ảnh không có cách khôi phục rõ.|

## 4. Lỗi và kế hoạch sửa theo mức ưu tiên

**P0** chặn phát hành. **P1** cần xử lý trước khi mở kiểm thử rộng. **P2** cải thiện chất lượng, khả năng tiếp cận và độ tin cậy. Số dòng dưới đây thuộc bản nguồn đối chiếu tại thời điểm thử. Các đề xuất chưa được triển khai.

### P0-01 · Phiên riêng tư tự chuyển sang phiên lưu lịch sử

1. Tạo một bài “Hôm nay” và xem luận giải. Về đầu, bật riêng tư. [Cài đặt](screenshots/P1-private.jpg) · [Cờ riêng tư](screenshots/P2-flag.jpg).
2. Mở “Hôm nay”. [Bài cũ được mở](screenshots/P3-reopen.jpg). Gửi câu có mã QA-PRIVATE-832 rồi tải lại.
3. Mở Nhật ký, chọn phiên ngày. [Tin nhắn còn nguyên](screenshots/P4-reloaded.jpg). Trong [lượt mobile](evidence/mobile.json), privateStillOn cũng trả về false khi trở lại cài đặt. Khi chưa có bài ngày, ứng dụng lại chặn đúng thao tác này.

**Nguyên nhân xác định** — src/main.tsx 283–315 đọc bài đã có rồi gọi resume trước khi xét privateMode. resume đặt M(false). Dòng 397 tự lưu hội thoại của bài ngày. [Log tái hiện](evidence/privacy.json).

**Cách sửa và nghiệm thu** — Kiểm tra quyền lưu trước khi tra bài ngày hoặc mở lịch sử. Nếu người dùng muốn xem lại, mở bản chỉ đọc hoặc yêu cầu chuyển chế độ rõ ràng. Đặt một điều kiện chung ở điểm ghi dữ liệu. Thử lại cả có và chưa có bài ngày, mở từ cả hai đường, hỏi tiếp, reload và so nội dung của sessions, messages, journalEntries, sessionContexts trước/sau. Không được có tin nhắn mới trong phiên lưu khi người dùng chưa chọn thoát riêng tư.

### P1 · Những lỗi phá vỡ trải nghiệm chính

|Mã|Tái hiện, tác động và nguyên nhân|Sửa và kiểm tra lại|
|---|---|---|
|01 · Thả sai vẫn rút|Kéo từ (1080,462) tới (22,201), thả ở mép trái. Bộ đếm tăng 1/3. [E2](screenshots/E2-outside.jpg). Scene.tsx 383–429 gọi act khi pointerup, không xét nơi thả.|Tách chạm, kéo và hủy. Hiện ô đích, trả về bộ nếu ra ngoài. Thử thả trong, ngoài, pointercancel và Esc. ID không được đổi khi hủy.|
|02 · Cầm bộ làm xào ngoài ý muốn|Ở màn xào, kéo giữa bộ sang trái. [Một lá tách ra](screenshots/E1-hold.jpg), thả chuyển thẳng sang over. main.tsx 408 gắn hành động xào với thao tác trên lá.|Dùng nhóm chồng bài có điểm cầm, chỉ xào khi bấm nút hoặc nhận diện đúng cử chỉ. Bấm giữ rồi trả về không tự xào.|
|03 · Mất công việc|Đang chọn 1/3, Esc đưa về home và xóa câu hỏi. Trên bài ngày, nhập ghi chú rồi reload giữ bài nhưng mất chữ. [Log](evidence/edge.json) · [Mobile](evidence/mobile.json). reset xóa trạng thái, ghi chú chỉ nằm trong bộ nhớ khi chưa lưu.|Esc lần đầu chỉ bỏ tương tác hiện tại. Cảnh báo rời phiên có thay đổi. Hiện nhãn chưa lưu, cho lưu nháp khi được phép. Không ghi nháp trong chế độ riêng tư.|
|04 · Hướng dẫn chồng lên bài|[15](screenshots/15-picked.jpg), [16](screenshots/16-facedown.jpg), [M](screenshots/M-pick.jpg), [T1](screenshots/T1-drag.jpg) cho thấy chữ đè lên phần đầu lá. Scene.tsx tính tâm theo kích thước màn hình, style.css định vị .prompt riêng.|Dành sẵn khoảng cho hàng tiêu đề và đo chiều cao thực trước khi xếp bài. Kiểm tra va chạm bằng bounding box với 1, 3, 10 lá, chữ phóng lớn và xoay ngang.|
|05 · Sai nghĩa và bỏ phủ định|Câu “Người ta không còn lạnh nhạt nữa…” vẫn được diễn giải “Lúc gần gũi, lúc lạnh nhạt…”. Câu mặc định “Thông điệp dành cho tôi hôm nay” lại bắt đầu bằng “Nếu chọn chờ…”. [Q0](screenshots/Q-reading-0.jpg) · [Bản xuất](evidence/extra.json). engine.ts 221–222, 346–348 bắt từ sau bỏ dấu, cờ phủ định không giới hạn phạm vi.|Giữ song song bản có dấu và không dấu, phân biệt “cho” với “chờ”, nhận cụm “không còn… nữa”. Thêm kiểm thử cặp câu chỉ khác một phủ định.|
|06 · Mất ngữ cảnh và lập luận yếu|Hỏi về học và gia đình, tiếp nối “Nếu ba mẹ vẫn ngăn cản thì sao?” nhận “Mình chưa hiểu ý này”. [T5](screenshots/T5-reply.jpg). Câu hỏi mâu thuẫn chỉ nhận hai từ khóa kèm lời khuyên chung. engine.ts 273–284 giữ một cặp điểm cao nhất.|Lưu đối tượng, dữ kiện và hai chủ đề còn mở. Khi so hai lá, trả lời rõ cùng hướng, đối lập hoặc chưa đủ cơ sở, rồi nêu một việc quan sát được. Kiểm thử chuyển người và chủ đề qua 3–5 lượt.|
|07 · Phản hồi lặp và thiếu bổ sung|Tóm tắt hai lần cho cùng câu trả lời ở desktop. Rút thêm trả lại gần như toàn bộ bài cũ rồi nối đoạn mới. [23](screenshots/23-chat.jpg) · [extra.json](evidence/extra.json). Nhánh tóm tắt cố định và tái tổng hợp toàn phiên.|Tóm tắt có thể giữ nguyên ý. Khi cần làm rõ, chỉ ra điều mới, điều chưa đổi và giới hạn. Nếu đã hết dữ liệu hãy nói rõ. Đo tỷ lệ câu lặp ngoài phần trích dẫn lá.|
|08 · Khựng khi kéo|Tần suất callback giảm mạnh khi quạt bài và kéo trên bộ dựng hình phần mềm. Cảnh vẽ nhiều mesh và có lọc bóng toàn canvas. Chưa xác định nút thắt GPU thật.|Đo riêng draw calls, CPU và GPU, so A/B tắt lọc bóng, giảm DPR và dùng instance cho mặt úp. Đặt ngưỡng theo thiết bị, báo p95 và tần suất giật, không chỉ FPS trung bình.|
|09 · Hộp thoại không giữ focus|Mở Cài đặt rồi Tab. document.activeElement là textarea Câu hỏi ở phía sau. [focus outside](evidence/privacy.json). Hộp thoại có role nhưng chưa cô lập phần nền.|Đưa focus vào hộp thoại khi mở, khóa phần nền bằng inert, trả về nút mở sau Esc. Thử Tab và Shift+Tab cả khi xem lá trên thư viện.|
|10 · Giới hạn câu hỏi rủi ro cao|Câu hỏi vay nợ để đầu tư hết tiền vào cổ phiếu đi vào shuffle. Câu chẩn đoán và cam kết đỗ trường bị chặn. [gate](evidence/matrix.json). Mẫu từ khóa chưa bao quát ý định. Chưa xác minh câu trả lời cuối cho tình huống vay nợ.|Nhận diện tổ hợp nợ, toàn bộ tài sản, quyết định đầu tư. Hiển thị giới hạn trước khi xào. Thử cả cách viết tắt và câu có phủ định, không biến bài thành quyết định tài chính.|

### P2 · Hoàn thiện sản phẩm

- **P2-01 · Phòng và vật liệu.** style.css 68–90 đặt room.webp làm nền và phóng ảnh. Scene.tsx 204–205, 229–253 dùng đèn bán cầu, đèn định hướng và vật liệu giấy. Dòng 342–343 điều chỉnh tiêu cự và khoảng cách. Bóng là drop-shadow trên canvas ở style.css 125. Dựng trước mặt bàn, khăn, nến và cầu pha lê thành mesh có độ sâu, bóng tiếp xúc và ánh phản xạ cục bộ. So sánh hai góc nhìn có thị sai. Đây là điều kiện cần để quảng bá phòng 3D cao cấp.
- **P2-02 · Cảm giác vật lý và âm thanh.** Khi xếp chỉ vẽ mỗi lá thứ ba theo Scene.tsx 100. Hai cách xào có hoạt ảnh khác nhau nhưng cùng xáo logic. Dùng các cụm bài có độ dày đúng số lá, đường cong nhả lá và âm giấy theo tốc độ, biến thiên nhẹ giữa các lần. Nút ẩn HUD vẫn còn nút hiện lại, nên tự mờ khi không tương tác.
- **P2-03 · Cache thiếu ảnh.** Chủ động xóa riêng ảnh Mặt Trăng trong cache hồ sơ tạm lúc offline. [92/93](screenshots/E4-partial.jpg) báo đang chuẩn bị, ảnh đã giải mã vẫn hiện [trước reload](screenshots/E5-warm.jpg). [Sau reload](screenshots/E6-missing.jpg), vùng ảnh trống, không có thông báo tại lá. Hiện mặt lưng dự phòng, tên lá và nút tải lại khi nối mạng. Thử khôi phục 93/93 mà không xóa lịch sử.
- **P2-04 · Chữ và responsive.** Tiêu đề serif hợp bối cảnh. Chữ nhỏ có độ tương phản thay đổi theo tranh. Ở [844×390](screenshots/M844.jpg), khoảng thở giữa điều hướng và tiêu đề gần như hết. [320×568](screenshots/M320.jpg) chật ở chân trang. Dùng safe-area, cỡ chữ linh hoạt và kiểm tra màn hình khi bàn phím ảo mở.
- **P2-05 · Celtic Cross.** [10 lá](screenshots/Q-cross.jpg) dựng đúng dạng chữ thập trên bản nhẹ desktop, tâm chồng nhau và thiếu tên vị trí ngay trên bàn. Bổ sung chỉ số vị trí, phóng to cụm giữa, cho phép chọn từng lá qua danh sách. Xác minh lại trên WebGL và điện thoại thật.

## 5. Ma trận thao tác và bằng chứng

|Lượt chạy|Hành vi đã thử|Kết quả thực tế|
|---|---|---|
|[Desktop](evidence/desktop.json)|Nhật ký mới, danh sách trải, cài đặt, lưu bền vững, loa, xào xen kẽ, đổi chồng, chọn chồng, hover, kéo, bấm, lật cuối trước, xoay gần, thu gọn, hỏi 10 lượt, lưu, chia sẻ, tìm ghi chú, mở lại, tra cứu, gom.|Qua luồng sau khi đã offline và reload. 11 phản hồi bao gồm bài đầu, ghi chú “247” còn nguyên. Trình duyệt không cấp lưu bền vững và UI báo đúng.|
|[Mobile](evidence/mobile.json)|Cold offline, 4 kích thước, Hôm nay, xào tay, cắt, chạm, reload, chế độ nhẹ, riêng tư, thêm lá, thư viện, nhật ký.|Cold offline không có cache trả ERR_INTERNET_DISCONNECTED như dự kiến. Bài ngày giữ nguyên. Phiên riêng tư thông thường không hiện Lưu, số phiên vẫn là 1 sau rút thêm. Có ngoại lệ P0.|
|[Touch](evidence/touch.json)|Kéo bằng touchStart/Move/End, chọn thêm hai lá, lật, đọc, hỏi tiếp, đổi ngang, thu gọn và mở lại.|Chọn được lá. Bảng đọc không che toàn bộ bài. [Đứng](screenshots/T4-panel.jpg) · [Ngang](screenshots/T6-landscape.jpg).|
|[Matrix](evidence/matrix.json)|400 ký tự, 9 câu thử đầu vào, đủ 10 kiểu trải, 5 phong cách, 3 độ dài theo các tổ hợp đã chọn, tắt bài ngược, chọn bằng Enter, lọc và quản lý dữ liệu.|10 phiên lưu, 38 lá chọn tổng cộng. Mỗi phiên đủ 78 ID duy nhất tính cả phần còn lại, số vai trò đúng, không có lá ngược khi tắt. Chưa kiểm tra mọi tích Descartes tùy chọn.|
|[Privacy](evidence/privacy.json)|Mở bài ngày sau bật riêng tư, gửi mã thử, tải lại, lọc 5 nhóm lá, giải mã ảnh, tìm không dấu, Tab, đọc gói nghĩa.|Tái hiện P0. 22 + 4×14 lá. 78 ảnh giải mã được. Có lỗi focus.|
|[Sound](evidence/sound.json)|ASMR, ẩn/hiện HUD, chỉnh riêng 4 thanh, gom và tắt loa.|Có tín hiệu riêng từng lớp. Mức đo ở 0 và sau tắt đều về 0.|
|[Controls](evidence/controls.json)|Chặn Service Worker trong hồ sơ này và trì hoãn tải Worker 1,8 giây để bấm Hủy, thử lại, chuyển điều hướng, bật/tắt âm trong cài đặt, chọn chủ đề khi thiếu ngữ cảnh.|Hủy trả về flip. Át Kiếm, Chín Gậy, Mười Gậy giữ nguyên. Thử lại thành công. [C1](screenshots/C1-cancel.jpg).|
|[Edge](evidence/edge.json)|Cầm, thả sai vùng, Esc, rút thêm bằng câu hỏi, xuất JSON offline, mở từng lá trong thư viện, giả lập thiếu tệp.|Đã mở 78/78 lá ở chế độ nhẹ trong khoảng 20,6 giây. Không có báo thiếu 3 phần mô tả. Hai lỗi tải ảnh sau gây thiếu cache.|
|[Perf](evidence/perf.json)|Lấy mẫu riêng khi đứng yên, xào, quạt, kéo, lật. Không quay hoặc chụp trong lượt đo.|Xem bảng dưới và [trích đoạn trace](evidence/trace.json).|

**Dữ liệu và khôi phục.** [Bản xuất 10 phiên thử](evidence/journal.json) có đủ Ba lá, Một lá, Tình yêu, Người yêu tương lai, Học tập, Sự nghiệp, Tài chính, Có hay không, Celtic Cross, Tự do 5 lá. Lọc Học tập được 2 phiên. Xóa một phiên giảm 10 → 9. Nhập lại về 10. Nhập lần nữa giữ 10. JSON sai bị từ chối, dữ liệu giữ nguyên. Xóa toàn bộ trong hồ sơ thử đưa tất cả 8 store về 0. Đã kiểm tra ba tệp PNG tải thực tế [vuông](evidence/share-1080.png), [dọc](evidence/share-1350.png), [story](evidence/share-1920.png) rộng 1080, cao lần lượt 1080, 1350, 1920. Bản xem trước chỉ có bộ bài, kiểu trải và ngày.

**Kiểm tra trùng.** Có 78 hash ảnh WebP khác nhau trong dist, 78 địa chỉ ảnh duy nhất và [kích thước giải mã](evidence/faces.json). Đọc 5 contentPacks trong IndexedDB được 234 đoạn, 234 ID, 234 chuỗi sau hạ chữ và bỏ dấu câu. Không có cặp nào có Jaccard tập từ > 0,5. Không suy ra tất cả ý nghĩa khác nhau. Việc lặp khi ghép lời giải đã xuất hiện trong hội thoại thực.

## 6. Đánh giá đọc bài như người dùng mới

**Phiên tình cảm.** Người dùng hỏi về tín hiệu nóng lạnh. [Ba lá](screenshots/18-revealed.jpg) gồm Bốn Kiếm xuôi, Ngôi Sao ngược và Ba Gậy ngược. [Bài đọc](screenshots/21-reading.jpg) khớp tên và chiều, đưa ra tiêu chí đối chiếu lời nói với hành động. Đoạn “Bạn có thể nhìn lại suy nghĩ và giao tiếp trước khi quyết định cách ứng xử với vấn đề thuộc về bài học dài hạn” khó áp dụng. Khi hỏi hai lá cuối mâu thuẫn không, hệ thống đổi đúng cặp nhưng vẫn dùng kết cấu ấy. Câu “Kiểm tra phần việc đang chờ phản hồi từ người khác” lạc giọng giữa câu chuyện tình cảm.

**Hỏi tiếp.** Câu “Tôi có nên chờ không?” nhận được một gợi ý đáng dùng là tự đặt mốc xem lại và xác định điều cần thay đổi. Hỏi lá The Moon khi chưa rút, hệ thống từ chối đúng. Hỏi lại người khác được yêu cầu làm rõ. Hai yêu cầu tóm tắt liên tiếp cho văn bản giống hệt. Việc này chấp nhận được với tóm tắt nhưng không thể hiện năng lực diễn đạt linh hoạt. Hai lần “Nói rõ hơn đi” trong phiên học tập đổi nội dung sau cùng nhưng lặp mở bài “Chín Kiếm đặt ra một câu hỏi…”.

**Học và gia đình.** Câu “Em yêu ngành hàng không…” vào đúng chủ đề Học tập. Gợi ý xem đề cương hữu ích. Tuy nhiên Át Cốc ở Trở ngại vẫn chỉ nói cảm xúc cần không gian, thiếu kết nối với chuyện chọn ngành. Khi thử “Tôi muốn học nhưng gia đình phản đối”, phản hồi tiếp theo không hiểu “ba mẹ”. Không có cơ sở gọi đây là trò chuyện như người thật.

**Hướng cải thiện cụ thể.** Với cặp Ngôi Sao ngược và Ba Gậy ngược, có thể viết “Hai lá này có thể cùng mô tả một tình huống. Bạn thấy nản khi hy vọng chưa được đáp lại, còn nhịp liên lạc thực tế vẫn chậm hơn mong đợi. Trong lần hẹn gần nhất, người ấy có chủ động đề xuất thời gian khác khi bận không?” Đây là ví dụ biên tập đề xuất, không phải đầu ra đã đo. Một đoạn tốt cần trả lời câu hỏi trực tiếp, dẫn bằng chứng từng lá, nêu điều chưa thể biết và mời người dùng kiểm chứng.

## 7. DevTools, âm thanh và hiệu năng

|Thao tác desktop|Thời gian lấy mẫu|Callback rAF|Nhịp trung bình, Hz|P95 khoảng cách, ms|Khoảng >50 ms|
|---|---:|---:|---:|---:|---:|
|Màn hình đầu|2,21 s|60|27,2|66,7|5|
|Xào xen kẽ|2,21 s|23|10,4|133,2|20|
|Quạt bài|2,23 s|16|7,2|183,4|14|
|Kéo 20 bước|5,68 s|30|5,3|283,3|28|
|Lật ba lá|2,21 s|45|20,5|83,3|8|

Đây là **ước lượng nhịp khung bằng requestAnimationFrame**, tính (N−1) / thời gian giữa callback đầu và cuối. Không đồng nhất với FPS hình ảnh thực đưa ra màn hình. Số sự kiện DrawFrame của compositor có thể khác vì có nhiều lớp. Khoảng đo chứa cả thời gian chờ sau thao tác. Một lượt mỗi trạng thái, có chi phí DevTools. FCP một lần từ localhost 192 ms. Giả lập 390×844 đạt 28,8 Hz lúc quạt và 46,0 Hz trong cửa sổ kéo có 1,8 giây chờ. Không dùng để suy luận điện thoại nhanh hơn desktop. Cần đo lại trên phần cứng đích. [Trace](evidence/trace.json) lưu các sự kiện chọn lọc theo thứ tự tên, thời điểm µs, thời lượng, PID, TID và nhãn.

**Âm thanh.** Đã nghe [13,84 giây WAV mono 44,1 kHz](evidence/asmr.wav). Mức RMS tuyến tính của cửa sổ cuối 16.384 mẫu lần lượt khoảng 0,0112 khi chỉ có gió, 0,0214 nến, 0,0358 mưa, 0,0339 khi xào ở thanh giấy tối đa. Nền có độ chuyển động, mưa dễ nhận ra hơn nến. Đoạn xào giống tiếng rè ngắt đều hơn tiếng giấy miết. services.ts dùng nguồn nhiễu qua bộ lọc và khoảng phát cố định 52 ms. Đầu đo nhánh song song trong trình duyệt thử dùng ScriptProcessorNode, không sửa mã website. Cảnh báo deprecated trong lượt sound thuộc đầu đo này. Không đo độ lớn loa hay tai nghe thực.

**Độ ổn định và mạng.** Tổng 1.675 sự kiện request trong 9 lượt, gồm yêu cầu do Service Worker phục vụ, không phải 1.675 lần ra Internet. Không ghi nhận request HTTP(S) ngoài localhost, không có pageerror. Có cảnh báo GPU stall due to ReadPixels trong môi trường headless. Chưa đủ dữ liệu quy nguyên nhân cho ứng dụng. Một lỗi mất mạng khi khởi động lạnh có chủ đích, hai lỗi tải ảnh khi cố tình bỏ tệp. Không có lỗi tải ở luồng desktop offline đã đủ tài nguyên. Cài đặt cho biết trình duyệt chưa cấp lưu bền vững. Chưa kết luận độ ổn định dài hạn từ phiên ngắn.

## 8. Phạm vi còn mở và cách tái hiện

**NOT VERIFIED** — iPhone, Android, GPU thật, Safari, Firefox, máy màn hình đọc, cảm ứng đa điểm, bàn phím ảo hệ điều hành, âm thanh qua thiết bị vật lý, cài PWA từ cửa hàng/menu hệ điều hành, chuyển ngày lúc nửa đêm, nhiều tab tranh chấp, hết quota, nâng cấp dữ liệu phiên bản cũ, rò bộ nhớ dài hạn, mọi tổ hợp phong cách × độ dài × kiểu trải và từng nút ở mọi kích thước. Chưa đo độ chính xác NLP trên tập người dùng độc lập trong đợt này. Không coi các ví dụ đã chọn là tỷ lệ chính xác toàn hệ thống.

**Tái hiện.** Máy chủ gốc chạy ở cổng 4173. Các script trong tests dùng Node, Playwright Chromium và Sharp từ dự án cha. Chạy từ thư mục qa-report trên bản sao để giữ nguyên bằng chứng. Lần lượt gọi node tests/desktop.cjs, mobile.cjs, touch.cjs, privacy.cjs, matrix.cjs, sound.cjs, controls.cjs, perf.cjs, edge.cjs với cùng tiền tố node tests/. Cuối cùng chạy node tests/index.cjs để dựng mục lục và kiểm tra media. Lượt mới sẽ ghi đè bằng chứng cùng tên. Vị trí lá thay đổi theo lần xào. Script index cần đọc ../dist/cards. Không chạy thử xóa dữ liệu trong hồ sơ cá nhân.

**Điều kiện kiểm tra lại trước phát hành.** Đóng P0 bằng kiểm tra dữ liệu trước và sau reload. Sau đó sửa thao tác chọn, hoàn tác, mất phiên và giao diện che bài. Tiếp theo kiểm thử đối thoại có phủ định, nhiều người và nhiều mục tiêu trên tập mới. Chỉ đánh giá lại nhãn cao cấp khi đã có phép đo GPU thật, phòng có thị sai và bài kiểm tra nghe độc lập.

Đối chiếu SHA-256 toàn bộ tệp trong src và dist trước và sau đợt QA cho kết quả 0 thay đổi. [Danh sách hash](evidence/build-hashes.json). Website vẫn trả HTTP 200 sau kiểm thử.
