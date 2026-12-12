# Arcana Intelligence Engine

AIE là hệ thống quy tắc TypeScript. Câu gốc được giữ riêng. Phân tích dùng NFD, bỏ dấu, tách từ, chuẩn hóa viết tắt, tính điểm cụm chủ đề và ưu tiên mẫu ý định. Điểm dùng xếp hạng nội bộ. Có 10 chủ đề, 21 loại ý định với độ phủ khác nhau. Nhận diện phủ định, dấu hiệu không nhất quán, một số đại từ và thời điểm còn hạn chế.

Dữ liệu nguồn nằm trong cards.ts. knowledge.ts lập chỉ mục ID và liên kết nhãn với nghĩa, cực đối chiếu và câu gợi ý. Lọc chiều và chức năng trước khi lấy nội dung. engine.ts tìm cặp nổi bật theo nhóm chủ đề trái chiều, tương đồng và chất bài, xét đa số và một số tổ hợp riêng. Kiểu trải quy định vai trò. Phong cách thay đổi cách đặt phần tổng hợp, hình ảnh hoặc câu hỏi cuối. Đầu ra giới hạn trong danh sách lá của phiên. Có kiểm tra chuỗi dự đoán và một số trường hợp ngoài phạm vi trước khi trả kết quả.

Bộ nhớ gồm câu gốc, chủ đề, vai trò, ID, chiều, tin nhắn, kiểu đọc, ID nghĩa sử dụng. Tránh lặp nguyên văn một số lời giải tiếp nối, ưu tiên gợi ý còn mới. Chưa có phân giải thực thể tổng quát hay bộ kiểm chứng ngữ nghĩa hoàn chỉnh. Xem các ví dụ trong conversation.txt.

Worker xác thực dữ liệu với Zod, tắt JIT cho CSP, nhận INITIALIZE, ANALYZE_QUESTION, INTERPRET_SPREAD, PROCESS_FOLLOW_UP, CANCEL và trả READY, RESULT hoặc ERROR. UI hủy bằng terminate. Không có fetch trong AIE. Dữ liệu nhỏ nên chưa cần BM25, MiniSearch, FlexSearch hay mô hình ngôn ngữ.
