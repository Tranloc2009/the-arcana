# Đánh giá hội thoại · THE ARCANA

## Phạm vi và cách đọc

[Đối chiếu 10 phiên nguyên văn](COMPARE.md) · [Toàn bộ 200 phiên](evidence/conversations.json) · [1.840 dòng điểm](evidence/scores.csv) · [Kiểm tra thay đổi đầu vào](evidence/transfer.json) · [Phiếu đọc ẩn phiên bản](review.html)

Chạy hàm answer của mã gốc tại 83a886798cd19428f24ad03de0c398b9b0f548b8 và mã nâng cấp trong cùng quy trình Node. Mỗi cặp có cùng câu hỏi, lá, chiều, vị trí, phong cách và độ dài yêu cầu. Hai phiên tự tích lũy câu trả lời của chính mình. Không dùng dữ liệu sinh thêm từ dịch vụ bên ngoài. Câu trả lời trong hồ sơ được ghi thẳng từ hai hàm. Các lá cố định chỉ tồn tại trong phép thử. Kiểm tra trình duyệt dùng bộ bài ngẫu nhiên thực nên ảnh không phải đối chứng cùng lá.

40 câu chuyện × 5 nhánh khác nhau cho 200 hội thoại riêng biệt, mỗi hội thoại 4 hoặc 5 lượt, tổng 920 lượt mỗi phiên bản. Có 251 chuỗi đầu vào phân biệt. Nhánh 1 bổ sung sự kiện, nhánh 2 đính chính, nhánh 3 đổi đối tượng, nhánh 4 liên kết và tóm tắt, nhánh 5 thay đổi ý định hoặc từ chối rút thêm. Không nên xem 200 phiên là 200 bối cảnh độc lập. Nhánh và phong cách đi cùng nhau, vì vậy có phép thử riêng giữ câu hỏi và lá cố định cho cả năm phong cách ở transfer.json.

## Điểm tín hiệu trên thang 10

| Tiêu chí | Gốc | Mới | Tín hiệu chính |
|---|---:|---:|---|
| Hiểu câu hỏi | 5,43 | 6,06 | Từ khóa chủ đề, câu hỏi lại, giới hạn |
| Hiểu ngữ cảnh | 4,40 | 4,77 | Mốc thời gian, từ chủ đề và dấu hiệu sự kiện |
| Chiều sâu | 4,71 | 4,81 | Độ dài, lá được nhắc, đối chiếu |
| Sắc sảo | 5,71 | 6,04 | Cách phân biệt khả năng, chi tiết |
| Kết nối lá | 4,33 | 4,38 | Tên lá, vị trí và dấu hiệu đối chiếu |
| Tự nhiên | 5,70 | 5,80 | Độ dài, lỗi hình thức và lặp cụm từ |
| Thấu hiểu | 4,61 | 5,42 | Từ cảm xúc, hỏi tiếp, ngôn ngữ có điều kiện |
| Cụ thể | 5,48 | 5,53 | Mốc, hành động, lá và từ ngữ cụ thể |
| Nhất quán | 6,18 | 6,48 | Kiểm tra lá, lặp và xung đột ý muốn dừng chờ |
| Trung thực | 6,71 | 6,72 | Tuyên bố rủi ro, giới hạn và viện dẫn lá |

Các giá trị là trung bình của công thức trong tests/deep.ts, cùng bộ dò cho hai phiên bản. Phép đo không hiểu nghĩa đầy đủ. Một số tiêu chí có trần thấp theo công thức, ví dụ “tự nhiên” tối đa 6. Lượt ngắn đúng trọng tâm có thể bị trừ vì không nhắc tên lá, và câu văn dài rỗng có thể được cộng điểm. Không dùng bảng này để kết luận đạt hoặc không đạt mốc biên tập 8/10. Không có người chấm độc lập, **Human QA và mốc 8/10 đều NOT VERIFIED**.

## Kiểm tra tính đặc thù và trùng lặp

- 185 lượt mở đầu có luận giải đều nằm trong 180–350 từ khi đếm theo khoảng trắng. Trung vị cả 200 mở đầu là 303. 15 lượt còn lại thuộc ba đề bài yêu cầu ngày chính xác, khẳng định đậu hoặc quyết định vay để đầu tư. Cả 15 được trả lời theo giới hạn. Harness vẫn chạy các lượt sau để thử engine. Giao diện có thể chặn từ đầu.
- [deepSummary.json](evidence/deepSummary.json) ghi 17 cờ. 15 cờ thiếu vị trí thuộc các câu giới hạn kể trên và hai câu từ chối lặp ở phiên 81 và 111. Lượt trong mảng warnings đếm từ 0. Không có cơ sở xem đây là 17 lỗi đọc sai bài.
- 396 câu trả lời khác nhau trước nâng cấp, 508 sau nâng cấp. Phản hồi lặp nhiều nhất giảm từ 239 xuống 40 lần. Hai mẫu về đổi người vẫn lặp đúng 40 lần mỗi mẫu. Có phần do cùng lời nhắc ở nhánh 3. Phong cách ở lượt tiếp nối chưa phân hóa tốt.
- Thay câu tình cảm bằng câu chọn ngành trên 40 bộ lá. Tỷ lệ giao của tập cụm bốn từ sau chuẩn hóa chia theo tập nhỏ hơn trung bình 40,29%, cao nhất 46,21%. Không cặp nào vượt 50%. Đây là một cặp câu hỏi trên nhiều bộ lá. Vẫn còn nhiều phần dùng chung, đặc biệt mô tả biểu tượng.
- Đổi bộ lá, giữ nguyên câu hỏi và phong cách, 40/40 cặp khác nhau ở hai đoạn cuối. Đổi tên lá cũng làm chuỗi khác nhau. Phép thử này chưa chứng minh lập luận đã thay đổi tương ứng. [transfer.json](evidence/transfer.json) có cả trường hợp đảo chiều và đảo vị trí cùng bộ.
- 196/200 nhãn chủ đề và 196/200 nhãn ý định đúng trên bộ đơn vị có sẵn. Bộ 30 câu đạt 22/30 trước khi mở rộng từ vựng và 30/30 khi chạy lại. Bộ bổ sung 40 câu đạt 16/40 ở bản gốc, [21/40 lần đầu](evidence/transfer-first.json) và 37/40 sau khi sửa. Cả hai bộ đã dùng để điều chỉnh từ vựng, không phải bằng chứng tổng quát hóa. Còn bỏ ngỏ người đồng hành cả đời, bạn cùng phòng và lời nhắc cho thứ hai. Hỏi lại hợp lý hơn tự gán quan hệ.

## Đọc định tính các phản hồi thực tế

Đây là nhận xét của trợ lý sau khi đọc kết quả, không phải khảo sát người dùng. Số phiên tương ứng id trong conversations.json.

| Phiên | Kết quả quan sát |
|---|---|
| 1, 2, 5 | Nhận ra ít nhắn và chủ động hẹn có thể cùng đúng. Sau khi người dùng sửa “người rủ là tôi”, lượt kế chuyển sang xem người kia đáp lại thế nào. Khi đổi ý dừng chờ, lượt sau không khuyên chờ thêm. |
| 3, 4 | Tách được người mới nhưng hai lượt hỏi lại gần như cùng nội dung. Lượt tóm tắt lặp nguyên lời khuyên vừa đưa. Kiểm tra trùng cả đoạn chưa đủ để tránh lặp ý. |
| 31 | Không còn hiểu “mọi dịp” thành lời mời sau khi bỏ dấu. Có đề nghị cụ thể chia việc chọn giờ và thu xếp buổi đi chơi. |
| 76 | Người hỏi muốn bạn đời tôn trọng lịch làm việc. Trả lời nghiêng sang nghỉ bù và khung giờ. Từ khóa công việc lấn át nhu cầu trong quan hệ. |
| 91 | Liên kết nỗi lo đầu ra nghề nghiệp của gia đình với việc mẹ vừa đồng ý nghe trình bày. Gợi ý đem tin tuyển dụng thật có thể thực hiện được. |
| 106 | Câu hỏi về cách kết hợp y và vẽ bị đáp bằng câu hỏi chung về học tập. Bỏ sót đầu mối lớp vẽ khoa học người dùng đã nêu. |
| 111, 151 | Phân biệt tiến bộ ở đề thi với bảo đảm đậu. Dùng việc đào tạo nhân viên mới làm căn cứ hỏi sếp về khả năng dẫn dắt. |
| 136 | Nhận ra buồn nhưng khi được hỏi cách nói với gia đình lại hỏi ngược về kỳ vọng. Chưa đưa lời mở đầu phù hợp. |

## Cách xác minh biên tập độc lập

Mở review.html offline. Mỗi lượt hiện các câu người dùng trước đó, bộ lá và hai phản hồi A/B đã xáo thứ tự. Chọn 0–10 hoặc bỏ trống khi không áp dụng. Xuất CSV trước khi đóng. Dùng [khóa phiên bản](evidence/review-key.csv) sau khi chấm. Tệp khóa và HTML phải đi cùng nhau, chạy lại tests/review.cjs sẽ xáo lại thứ tự. Phiếu không hiển thị toàn bộ câu trả lời trước của từng phía, cần xem thêm conversations.json để đánh giá mạch dài. Đã thử chuyển lượt, giữ giá trị 0, tới lượt 920 và xuất CSV trên Chromium. Không lưu điểm thử làm kết quả đánh giá.

