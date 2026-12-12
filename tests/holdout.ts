import { analyze } from "../src/engine";
const cases = [
  [
    "Tình yêu",
    "Em với người cũ còn cơ hội làm lại từ đầu chứ?",
    "Mình vừa kết thúc chuyện tình kéo dài ba năm.",
    "Tôi và ny đang tính chuyện lâu dài.",
  ],
  [
    "Người yêu tương lai",
    "Khi nào em gặp người yêu tương lai?",
    "Liệu bạn đời tương lai thích đi xa?",
    "Hình mẫu nửa kia sau này của mình là gì?",
  ],
  [
    "Mối quan hệ",
    "Hôm qua người ấy chủ động hẹn, hôm nay lại hủy.",
    "Tin nhắn toàn do em mở lời, liệu có nên dừng?",
    "Anh ấy đọc rồi im luôn nghĩa là gì?",
  ],
  [
    "Học tập",
    "Có cách nào qua môn giải tích không?",
    "Tôi theo học kỹ thuật mà lại thích vẽ.",
    "Trường xa nhà có phù hợp với em không?",
  ],
  [
    "Sự nghiệp",
    "Mình tính chuyển sang một công ty nhỏ hơn.",
    "Mình đang cân nhắc xin nghỉ ở chỗ làm hiện tại.",
    "Sau phỏng vấn đã ba tuần mà chưa có hồi âm.",
  ],
  [
    "Tài chính",
    "Lương về được vài hôm đã hết.",
    "Mình chật vật vì nợ thẻ tín dụng.",
    "Chi tiêu dịp cuối năm quá tay rồi.",
  ],
  [
    "Gia đình",
    "Mẹ tôi muốn tôi về sống cùng bà.",
    "Ba má cấm mình đi xa, giờ làm sao?",
    "Bố mẹ muốn em học y, em muốn thuyết phục họ.",
  ],
  [
    "Tình bạn",
    "Bạn cùng lớp tránh mặt sau buổi họp nhóm.",
    "Đứa bạn chơi từ nhỏ chẳng còn tìm mình nữa.",
    "Tình bạn lâu năm này có đáng cứu không?",
  ],
  [
    "Bản thân",
    "Làm sao để tự tin phát biểu trước đám đông?",
    "Mình thật sự không rõ mình là ai nữa.",
    "Đang thấy bản thân chậm hơn người khác.",
  ],
  [
    "Hằng ngày",
    "Mình muốn một lời nhắc cho hôm nay.",
    "Có thông điệp gì trước khi bắt đầu tuần mới?",
    "Cho tớ rút một lá đầu ngày.",
  ],
];
let ok = 0,
  total = 0;
for (const [topic, ...questions] of cases)
  for (const q of questions) {
    let a = analyze(q);
    total++;
    if (topic === a.topic) ok++;
    else console.log(q, "→", a.topic || "Không xác định", "/", topic);
  }
console.log({ ok, total });
