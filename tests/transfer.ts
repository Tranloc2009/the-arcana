import fs from "node:fs";
import { analyze, answer, spreads, type Session } from "../src/engine";
import {
  answer as old,
  analyze as original,
} from "../upgrade-qa/before/engine/engine";
import { cards } from "../src/cards";
import { overlap } from "../src/quality";
const cases: Record<string, string[]> = {
  "Tình yêu": [
    "Bạn trai ngỏ ý muốn cưới, mình có nên nhận lời?",
    "Mình còn vương vấn sau cuộc chia tay.",
    "Yêu xa khiến cả hai kiệt sức.",
    "Mình đang yêu thầm một người ở lớp bên.",
  ],
  "Người yêu tương lai": [
    "Người sẽ đi cùng mình cả đời sẽ ra sao?",
    "Làm sao biết ai là bạn đời tương lai?",
    "Mình muốn biết về nửa kia chưa xuất hiện.",
    "Mình sẽ gặp người yêu tương lai trong hoàn cảnh nào?",
  ],
  "Mối quan hệ": [
    "Bạn ấy nhắn tin toàn vào đêm muộn.",
    "Mình luôn là bên mở lời trước.",
    "Họ nói nhớ mình rồi biến mất cả tháng.",
    "Vì sao anh ấy lại né tránh khi gặp mình?",
  ],
  "Học tập": [
    "Em có nên chuyển trường để được gần nhà không?",
    "Đến mùa kiểm tra là em mất ngủ.",
    "Mình trượt kỳ thi chứng chỉ lần thứ hai.",
    "Có nên bảo lưu một học kỳ?",
  ],
  "Sự nghiệp": [
    "Tôi phân vân giữa hai lời mời nhận việc.",
    "Đồng nghiệp được đề bạt trước mình.",
    "Mình muốn đổi nghề nhưng chưa có kinh nghiệm.",
    "Tôi đang tìm việc ở xa nhà.",
  ],
  "Tài chính": [
    "Cuối tháng mình thường xuyên cháy túi.",
    "Mình nên dành dụm thế nào?",
    "Mình muốn tiết kiệm để đi xa.",
    "Lương tăng mà vẫn thiếu trước hụt sau.",
  ],
  "Gia đình": [
    "Em và chị gái chưa nói chuyện cả năm.",
    "Ba mẹ không chấp nhận người mình yêu.",
    "Ông bà kỳ vọng quá nhiều ở em.",
    "Mâu thuẫn gia đình làm mình mất ngủ.",
  ],
  "Tình bạn": [
    "Tụi bạn không rủ mình đi nữa.",
    "Tình bạn lâu năm rạn nứt vì chuyện nhỏ.",
    "Mình lạc lõng giữa nhóm bạn.",
    "Bạn cùng phòng cũng là người mình tin nhất.",
  ],
  "Bản thân": [
    "Mình thấy trống rỗng dù đạt mục tiêu.",
    "Mình muốn hiểu cảm xúc của chính mình.",
    "Mình rất sợ thất bại.",
    "Cảm giác như mình đang giậm chân tại chỗ.",
  ],
  "Hằng ngày": [
    "Sáng nay tôi nên ưu tiên điều gì?",
    "Lời nhắc cho ngày mới của em là gì?",
    "Rút một lá cho thứ hai nhé.",
    "Hôm nay mình cần lưu tâm gì?",
  ],
};
const results = Object.entries(cases).flatMap(([target, lines]) =>
  lines.map((q) => ({
    q,
    target,
    before: original(q).topic,
    after: analyze(q).topic,
  })),
);
const deck = cards.map(({ id }) => ({ id, rev: id === 51 })),
  ids = [18, 51, 6];
const s: Session = {
  id: "test",
  question: "Vì sao người ấy lúc gần gũi lúc lạnh nhạt?",
  date: "2026-12-12",
  topic: "Mối quan hệ",
  note: "",
  daily: false,
  used: [],
  deck: deck.filter((c) => !ids.includes(c.id)),
  roles: spreads["Ba lá"],
  picked: ids.map((i) => deck[i]),
  depth: 2,
  style: 0,
  messages: [],
  spread: "Ba lá",
};
const styles = ["Gentle", "Mystic", "Direct", "Optimistic", "Analyst"].map(
  (name, style) => ({
    name,
    before: old({ ...s, style }),
    after: answer({ ...s, style }),
  }),
);
const contrast = [
  "Tôi vẫn muốn chờ thêm.",
  "Tôi không muốn chờ thêm.",
  "Tôi không muốn chờ nữa, cho tôi lời khuyên.",
  "Cho mình biết về lá The Moon và lá The Tower.",
  "Nếu họ rủ tôi đi chơi thì sao?",
  "Họ không còn lạnh nhạt nữa.",
].map((q) => ({
  q,
  before: old({ ...s, messages: [styles[0].before] }, q),
  after: answer({ ...s, messages: [styles[0].after] }, q),
}));
const counterfactuals = [
  s,
  { ...s, picked: s.picked.map((d) => ({ ...d, rev: !d.rev })) },
  { ...s, picked: s.picked.slice().reverse() },
  {
    ...s,
    topic: "Học tập",
    question: "Em đang chọn ngành học, làm sao biết mình có hợp ngành này?",
  },
].map((v) => ({
  q: v.question,
  cards: v.picked,
  before: old(v),
  after: answer(v),
}));
const totals = {
  before: results.filter((t) => t.before === t.target).length,
  after: results.filter((t) => t.after === t.target).length,
  n: results.length,
};
fs.writeFileSync(
  "upgrade-qa/evidence/transfer.json",
  JSON.stringify(
    { totals, results, styles, contrast, counterfactuals },
    null,
    2,
  ),
);
console.log(
  totals,
  contrast.map((t) => t.after),
);
