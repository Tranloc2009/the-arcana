# Gói tri thức cục bộ

Đây là hợp đồng nhập thử do dự án đặt ra trong lúc chờ gói thật. Chưa xác nhận định dạng của bên sản xuất. Không có bước gọi Gemini hay gửi câu hỏi ra ngoài.

## Nạp và gỡ

Mở Cài đặt → Kho tri thức. Chọn [pack-example.json](pack-example.json) hoặc gói phù hợp. Tệp JSON UTF-8 tối đa 32 MiB, từ 1 đến 20.000 đoạn. Có thể dùng mảng hoặc đối tượng gồm version và fragments. Khuyến nghị dùng version dạng chuỗi có ngày phát hành. Mỗi lần nhập hợp lệ thay thế gói ngoài hiện tại. Nút Gỡ gói bổ sung giữ lại kho tích hợp. Các câu trả lời cũ vẫn nằm trong phiên đã lưu.

Worker kiểm tra toàn bộ trước khi ghi nội dung và metadata vào cùng giao dịch IndexedDB. SHA-256 tính trên dữ liệu đã chuẩn hóa dùng để nhận biết phiên bản thay đổi. Mã băm không xác thực tác giả. Chỉ nhập nội dung đã được biên tập từ nguồn tin cậy. Khi xóa dữ liệu cá nhân, gói ngoài cũng bị xóa.

## Trường dữ liệu

| Trường | Quy tắc |
|---|---|
| id, text | Bắt buộc. ID 1–120 ký tự, duy nhất, nên đặt tiền tố riêng. Tránh rws-. Văn bản 12–1800 ký tự, không trùng sau chuẩn hóa bỏ dấu và dấu câu. |
| function | Bắt buộc. Lượt đầu dùng CardMeaning, ContextualMeaning, PositionInterpretation, Connection, Contrast, EmotionalReflection, PracticalGuidance hoặc Summary. Tiếp nối dùng Clarification hoặc FollowUp. |
| cardIds | Mảng số 0–77 hoặc dạng rws-18 theo [bảng 78 lá](card-map.json). Tối đa 12 lá, tất cả phải hiện diện. |
| orientations | Mảng upright, reversed, xuôi, ngược hoặc boolean. true là ngược. |
| topics | Tình yêu, Người yêu tương lai, Mối quan hệ, Học tập, Sự nghiệp, Tài chính, Gia đình, Tình bạn, Bản thân, Hằng ngày. |
| intents | Ví dụ UnderstandRelationship, FuturePartner, StudyGuidance, CareerGuidance, DecisionSupport, ExplainConnection, ClarifyReading, DailyMessage. Xem analyze trong src/engine.ts. |
| positionRoles | Tên vị trí đúng theo spreads trong src/engine.ts. Ví dụ Hiện tại, Trở ngại, Hôm nay. |
| themes | Từ khóa theo chiều của lá, tên nhóm tình huống trong src/situations.ts hoặc cảm xúc đã ghi nhận. |
| facts | Tất cả phải có trong sự kiện hoặc dữ kiện đang hoạt động. Nên dùng mã sự kiện. |
| prerequisites, excludes | Bắt buộc đủ mọi điều kiện và không trùng bất kỳ mục loại trừ nào trong dữ kiện hoặc theme phiên. Ví dụ lowInitiative, invited, selfInvited, mixedSignals, lessCold, opposition, waiting, stopWaiting, separated, familyCareer. |
| keywords, priority | Từ khóa khớp câu hỏi sau chuẩn hóa tăng điểm. Ưu tiên từ −100 đến 100, mặc định 0. |
| sourceReferences, contentVersion | Mảng chuỗi để truy vết và số nguyên dương, mặc định 1. |

Cần ít nhất một ràng buộc trong cardIds, topics, intents, themes, prerequisites hoặc facts. Mảng chuỗi tối đa 64 mục, mỗi chuỗi tối đa 140 ký tự. Trường lạ bị từ chối. Các nhãn ngữ nghĩa so khớp chính xác, có phân biệt chữ hoa và dấu. Nhãn viết sai nhưng đúng kiểu có thể qua kiểm tra cấu trúc và không bao giờ khớp.

## Truy xuất

Chỉ mục theo ID lá đầu tiên và nhóm không giới hạn lá. Loại ID đã dùng, không đúng chức năng, không đủ điều kiện hoặc xung đột với quyết định dừng chờ. Trong từng danh sách chủ đề, ý định, chiều, vị trí hoặc theme chỉ cần khớp một mục. Với nhiều cardIds, mỗi lá chỉ định đều phải đạt các điều kiện dùng chung. Chưa hỗ trợ ghép riêng từng cặp lá và chiều trong cùng đoạn.

Điểm cộng theo số lá × 8, ý định 5, chủ đề 4, vị trí 4, chiều 2, theme 3, từng điều kiện bắt buộc và dữ kiện 1, từng từ khóa 3, priority × 0,1. Khi hòa điểm giữ ứng viên gặp trước. Tối đa một đoạn bổ sung sau lời giải đi qua kiểm tra chất lượng. Nếu không khớp, dùng nội dung tích hợp. Cần kiểm tra thủ công sự liền mạch, những nhận định sai nhưng viết khéo vẫn có thể vượt qua bộ lọc. Chưa có kiểm thử tải với văn bản thật dài đủ 10.000 đoạn.

