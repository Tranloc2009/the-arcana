import { cards, suits } from "./cards";
import { graph, retrieve, topicGuides } from "./knowledge";
import { z } from "zod";
z.config({ jitless: true });
export const spreads: Record<string, string[]> = {
  "Ba lá": ["Quá khứ", "Hiện tại", "Khả năng phía trước"],
  "Một lá": ["Trọng tâm"],
  "Tình yêu": ["Bạn", "Điều cần quan sát", "Kết nối", "Lời khuyên"],
  "Người yêu tương lai": [
    "Giá trị bạn tìm kiếm",
    "Dấu hiệu nên quan sát",
    "Cách mở lòng",
  ],
  "Học tập": ["Nền tảng", "Trở ngại", "Cách học"],
  "Sự nghiệp": ["Hiện tại", "Nguồn lực", "Bước tiếp"],
  "Tài chính": ["Nguồn lực", "Rủi ro", "Lời khuyên"],
  "Có hay không": ["Điều ủng hộ", "Điều cản trở", "Điều cần xác minh"],
  "Celtic Cross": [
    "Hiện tại",
    "Trở ngại",
    "Gốc rễ",
    "Quá khứ",
    "Mục tiêu",
    "Khả năng phía trước",
    "Bạn",
    "Bối cảnh",
    "Hy vọng và lo âu",
    "Kết quả tiềm năng",
  ],
  "Tự do": ["Trọng tâm"],
};
export const draw = z.object({
  id: z.number().int().min(0).max(77),
  rev: z.boolean(),
});
export type Draw = z.infer<typeof draw>;
export const schema = z
  .object({
    id: z.string(),
    date: z.string(),
    question: z.string(),
    spread: z.string().refine((x) => Object.hasOwn(spreads, x)),
    deck: z.array(draw),
    picked: z.array(draw).min(1),
    roles: z.array(z.string()),
    messages: z.array(z.string()),
    note: z.string(),
    style: z.number().int().min(0).max(4),
    depth: z.number().int().min(0).max(2),
    daily: z.boolean(),
    topic: z.string(),
    used: z.array(z.string()),
  })
  .refine(
    (x) =>
      x.roles.length === x.picked.length &&
      x.picked.length + x.deck.length === 78 &&
      new Set([...x.deck, ...x.picked].map((c) => c.id)).size === 78,
  );
export type Session = z.infer<typeof schema>;
export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
import { resolve, polarity, remember } from "./context";
import { compose, sessionPlan } from "./reasoning";
import type { Corpus } from "./corpus";
const slang: Record<string, string> = {
  ny: "nguoi yeu",
  nyc: "nguoi yeu cu",
  cr: "crush",
  ngta: "nguoi ta",
  ng: "nguoi",
  ko: "khong",
  k: "khong",
  khum: "khong",
  qtam: "quan tam",
  rep: "tra loi tin nhan",
  ctay: "chia tay",
};
const topics = [
  [
    "Tình yêu",
    "ban trai|ban gai|yeu xa|cau hon|dam cuoi|muon cuoi|chuyen tinh|moi tinh|tan vo|that tinh|bi thay the|bi tu choi|khong duoc tran trong|dap lai|kho buong|tinh yeu|don phuong|yeu tham|ghen|tinh cu|nguoi yeu|crush|tinh duyen|nguoi cu|hen ho|chia tay|yeu toi|yeu minh|quay lai",
    "Sự gần gũi nào khiến bạn thấy được tôn trọng?",
    "Thử nói rõ một mong muốn và để đối phương có thời gian trả lời.",
  ],
  [
    "Người yêu tương lai",
    "nua kia|ban doi|ban dong hanh tron doi|nguoi yeu tuong lai|ban doi tuong lai|nua kia sau nay|nua kia tuong lai|nguoi se ket hon",
    "Phẩm chất nào cần được thể hiện qua hành động lâu dài?",
    "Viết ba hành vi bạn mong thấy trong một mối quan hệ an toàn.",
  ],
  [
    "Mối quan hệ",
    "mo loi truoc|chu dong truoc|ho noi nho|mat lien lac|nguoi ta|nguoi ay|anh ay|co ay|map mo|nong lanh|nhan tin|hen nhau|thich tui|thich toi|thich minh|lanh nhat|tinh cam|quan tam|tin nhan|moi quan he",
    "Những lần chủ động có được đáp lại một cách nhất quán?",
    "Nhìn vào cách hai bên giữ lời qua nhiều lần tương tác.",
  ],
  [
    "Học tập",
    "kiem tra cuoi ky|mua kiem tra|bai kiem tra|qua mon|rot mon|thi lai|tin chi|hoc bong|diem thi|hoc|thi rot|truot|ky thi|di thi|thi dau vao|truong|nganh|dau dai hoc|diem so|thi cu|on thi",
    "Bạn gặp khó ở nội dung học hay cách tổ chức thời gian?",
    "Thử một buổi học theo cách mới và kiểm tra phần nhớ được hôm sau.",
  ],
  [
    "Sự nghiệp",
    "nhan viec|doi nghe|chuyen nghe|cong so|cho lam|xin thoi viec|thoi viec|tuyen dung|cong viec|tim viec|doi viec|viec lam|su nghiep|sep|cong ty|nghi viec|phong van|dong nghiep|thang chuc",
    "Công việc này còn giúp bạn phát triển kỹ năng nào?",
    "Trao đổi với một người đang làm vị trí bạn cân nhắc.",
  ],
  [
    "Tài chính",
    "chay tui|danh dum|thau chi|khoan vay|no the|tien bac|luong|tai chinh|dau tu|tiet kiem|chi tieu|vay no",
    "Khoản nào đang gây áp lực nhất lên kế hoạch của bạn?",
    "Đối chiếu số liệu thực và tìm tư vấn chuyên môn trước quyết định lớn.",
  ],
  [
    "Gia đình",
    "chi gai|anh trai|em trai|em gai|ong ba|gia dinh|ba me|ba ma|phu huynh|bo me|cha me|anh chi em|me toi|bo toi",
    "Trong nhà, trách nhiệm nào chưa từng được thỏa thuận rõ?",
    "Chọn một lúc yên tĩnh để hỏi người nhà về một nhu cầu cụ thể.",
  ],
  [
    "Tình bạn",
    "tui ban|dam ban|ban hoc|dua ban|ban than thiet|ban thuo nho|ban be|tinh ban|nhom ban|ban cung lop",
    "Bạn có thể nói thật khi bất đồng với bạn mình không?",
    "Thử một lời mời đơn giản để hai người có thời gian trò chuyện.",
  ],
  [
    "Bản thân",
    "trong rong|giam chan tai cho|vo dinh|that bai|lo lang|bat an|lac loi|ban than|mat phuong huong|phat trien|tu tin|cam xuc|minh la ai|toi la ai|khong biet minh muon gi",
    "Điều gì vẫn quan trọng với bạn khi bỏ qua kỳ vọng bên ngoài?",
    "Ghi lại lúc nào bạn thấy có năng lượng nhất trong ngày.",
  ],
  [
    "Hằng ngày",
    "sang nay|toi nay|chieu nay|dau ngay|buoi sang|hom nay|thong diep|ngay moi|moi ngay",
    "Đến tối, bạn muốn cảm thấy thế nào về ngày hôm nay?",
    "Chọn một việc vừa sức có thể hoàn thành trước khi đi ngủ.",
  ],
];
export const topicNames = topics.map((t) => t[0]);
const intents = [
  "UnderstandRelationship",
  "FuturePartner",
  "UnderstandRelationship",
  "StudyGuidance",
  "CareerGuidance",
  "FinancialReflection",
  "PersonalGrowth",
  "UnderstandRelationship",
  "PersonalGrowth",
  "DailyMessage",
];
const rules = [
  "AddClarifierCard:rut them|boc them|them mot la",
  "ExplainConnection:mau thuan|ket noi|hai la|lien he|lien ket",
  "SummarizeReading:tom tat|ngan gon|tom lai",
  "RequestAlternativeInterpretation:goc khac|cach hieu khac|cach khac",
  "ClarifyReading:ro hon|ky hon|giai thich them|y ban|sao vay|vi sao|tai sao|sao lai",
  "ExplainCard:la bai|la dau|la cuoi|la thu|la nay",
  "RequestPracticalAdvice:lam gi|loi khuyen|thuc te|hanh dong",
  "Reconciliation:quay lai|tai hop|lam lanh",
  "RelationshipCompatibility:hop nhau|tuong hop",
  "UnderstandOwnFeelings:cam xuc cua|long minh|toi cam thay",
  "DecisionSupport:co nen|lua chon|quyet dinh",
  "FuturePossibilities:tuong lai|se ra sao",
  "YesNoReflection:co hay khong",
];
export function analyze(raw: string, previous = "") {
  const q = norm(raw)
    .split(" ")
    .map((w) => slang[w] || w)
    .join(" ");
  const has = (s: string) => new RegExp("\\b(" + s + ")\\b").test(q);
  let ranks = topics
    .map((t, i) => ({
      i,
      score: t[1]
        .split("|")
        .reduce((a, k) => a + (has(k) ? k.length + 3 : 0), 0),
    }))
    .sort((a, b) => b.score - a.score);
  let i = has(
    "nguoi yeu tuong lai|ban doi tuong lai|nua kia sau nay|nua kia tuong lai|nguoi se ket hon",
  )
    ? 1
    : ranks[0].score
      ? ranks[0].i
      : topicNames.indexOf(previous);
  const state = resolve(raw, q);
  if (state.waiting !== 0 && i < 0) i = 2;
  if (i === 8 && ranks[1]?.score > 0 && /^(toi|em|minh) muon /.test(q))
    i = ranks[1].i;
  const refs = cards.filter(
    (c) => has(norm(c.en)) || has("la " + norm(c.name)),
  );
  const ref = refs[0];
  let intent =
    rules.find((r) => has(r.split(":")[1]))?.split(":")[0] ||
    (i >= 0 ? intents[i] : "OutOfScope");
  if (ref && intent !== "ExplainConnection") intent = "ExplainCard";
  if (state.negatedDraw && intent === "AddClarifierCard")
    intent = "ClarifyReading";
  if (state.waiting !== 0 && !ref && !/tom tat|lien he|mau thuan/.test(q))
    intent = state.waiting < 0 ? "StopWaiting" : "DecisionSupport";
  if (i === 1 && !previous) intent = "FuturePartner";
  let boundary =
    (has("vay|no|het tien|toan bo|tat ca") &&
    has("dau tu|co phieu|tien ao|bitcoin")
      ? "Không thể dùng Tarot để quyết định vay nợ hay đặt toàn bộ tiền vào một khoản đầu tư. Hãy xem lại khả năng chịu lỗ và tìm tư vấn tài chính độc lập."
      : "") ||
    ((!raw.toLowerCase().includes("từ từ") && has("muon tu tu|dinh tu tu")) ||
    has("muon chet|tu lam hai|khong muon song|ket thuc cuoc doi|tu sat|tu hai")
      ? "Mình rất tiếc vì bạn đang phải chịu đựng điều này. Hãy ở cạnh một người bạn tin tưởng và tìm hỗ trợ chuyên môn ngay. Nếu có nguy hiểm trước mắt, hãy liên hệ dịch vụ khẩn cấp tại nơi bạn sống."
      : has("benh|chan doan|uong thuoc|suc khoe|mang thai|ung thu")
        ? "Bài Tarot không thể đánh giá sức khỏe. Hãy trao đổi với nhân viên y tế."
        : has(
              "ngay nao|ngay may|khi nao cuoi|ngay cuoi|biet truoc|nen mua co phieu|ten gi|danh tinh|chinh xac|may tuoi|bao nhieu phan tram|chac chan|visa|tat tay|all in|mua co phieu|so de|xo so",
            )
          ? "Mình không thể xác định kết quả, danh tính, ngày cụ thể hay quyết định thay bạn. Hãy kiểm tra thông tin thực tế từ nguồn có thẩm quyền."
          : has(
                "thu do|thoi tiet|bong da|cong thuc|giai toan|lap trinh|viet code|tong thong",
              )
            ? "Câu hỏi này nằm ngoài phạm vi diễn giải Tarot."
            : "");
  return {
    raw,
    q,
    ref,
    refs,
    intent,
    i,
    topic: topicNames[i] || "",
    ranks,
    boundary,
    negative: has("khong|chua|chang"),
    ...state,
    mixed:
      state.cold > 0 ||
      (state.cold === 0 && has("nong lanh|luc thi|luc gan luc xa")),
    person: q.match(/nguoi yeu cu|nguoi ay|nguoi ta|crush|ban khac/)?.[0],
    time: q.match(/hom nay|ngay mai|tuan sau|nam nay|thang toi/)?.[0],
  };
}
const groups = [
  "khởi đầu|chủ động|nhiệt huyết|tăng tốc|khám phá|cơ hội|quyết liệt|cảm hứng|mở rộng|rung động",
  "kiên nhẫn|chiêm nghiệm|tĩnh dưỡng|đổi góc nhìn|điều hòa|đánh giá|e dè|do dự|lưỡng lự|chưa sẵn sàng",
  "đồng điệu|tương hỗ|chia vui|hợp tác|trao đổi|chăm sóc|gắn bó|đồng cảm|hòa thuận|hỗ trợ|san sẻ",
  "tự chủ|cô lập|rời đi|giữ gìn|phân định|phòng thủ|né tránh|kìm nén|dồn nén",
  "rõ ràng|sáng tỏ|phân định|lý trí|minh bạch|định hướng|thức tỉnh|chắt lọc",
  "bất định|bối rối|mơ hồ|nhiễu động|đồn đoán|mơ mộng|lo âu|tự nghi ngờ|lý tưởng hóa",
  "chuyển biến|chuyển tiếp|khép lại|đổ vỡ|tháo gỡ|giải phóng|hồi phục|hồi sức|hàn gắn",
  "níu giữ|trì trệ|lặp lại|ràng buộc|vương vấn|cứng nhắc|mắc nợ",
];
const tensions = [
  "Bạn có thể thử một bước nhỏ ngay, đồng thời dành thêm thời gian trước cam kết lớn.",
  "Nhu cầu gần gũi và khoảng riêng có thể cùng tồn tại. Hãy thỏa thuận nhịp liên lạc mà cả hai thấy thoải mái.",
  "Tách dữ kiện đã kiểm chứng khỏi phần còn bỏ ngỏ trước khi kết luận.",
  "Muốn đổi thay mà vẫn lưu luyến điều quen thuộc là dễ hiểu. Điều gì đáng mang theo khi chuyển bước?",
];
const focuses = [
  "bài học dài hạn",
  "đời sống cảm xúc",
  "nguồn lực thực tế",
  "suy nghĩ và giao tiếp",
  "động lực hành động",
];
export const info = (d: Draw) => {
  const c = cards[d.id],
    key = d.rev ? c.shade : c.light;
  return {
    ...c,
    rev: d.rev,
    key,
    meaning: retrieve(d.id, d.rev, "CardMeaning").text,
    label: c.name + (d.rev ? " (ngược)" : " (xuôi)"),
    group: groups.findIndex((g) => g.split("|").includes(key)),
  };
};
export function combine(ds: Draw[], roles: string[]) {
  const a = ds.map(info);
  if (a.length < 2) return "";
  if (
    a.length === 2 &&
    a.some((c) => c.id === 51 && !c.rev) &&
    a.some((c) => c.id === 6 && !c.rev)
  )
    return "Hai Kiếm và Đôi Tình Nhân có thể cùng đúng. Bạn có thể đã rõ điều mình coi trọng mà vẫn lưỡng lự giữa hai lựa chọn. Hãy so từng phương án với giá trị ấy.";
  if ([18, 51, 6].every((id) => a.some((c) => c.id === id && !c.rev)))
    return "Mặt Trăng cho thấy thông tin còn mờ, Hai Kiếm gợi thế lưỡng lự. Đôi Tình Nhân đưa trọng tâm về giá trị bạn muốn giữ khi lựa chọn. Hãy hỏi rõ điều còn thiếu trước khi chọn hướng đi.";
  let best = -1,
    msg = "";
  a.forEach((x, i) =>
    a.slice(i + 1).forEach((y, k) => {
      const j = i + k + 1,
        op =
          (x.group >= 0 && (x.group ^ 1) === y.group) ||
          graph.get(x.key)?.some((t) => t.contrast === y.key),
        same = x.key === y.key || (x.group >= 0 && x.group === y.group);
      const score =
        (op ? 5 : same ? 4 : x.s === y.s ? 3 : 1) +
        Number(/Hiện tại|Trở ngại|Trọng tâm/.test(roles[i] + roles[j])) * 0.4;
      if (score <= best) return;
      best = score;
      msg =
        (op
          ? "Có một sức kéo ngược chiều ở đây. "
          : same
            ? "Hai lá củng cố nhau. "
            : "Hai lá có thể cùng đúng vì chúng soi hai mặt khác nhau. ") +
        x.name +
        " (" +
        roles[i].toLowerCase() +
        ") gợi chủ đề “" +
        x.key +
        "”, " +
        (op ? "trong khi " : "còn ") +
        y.name +
        " (" +
        roles[j].toLowerCase() +
        ") hướng đến “" +
        y.key +
        "”. " +
        (op
          ? tensions[Math.floor(x.group / 2)] ||
            "Hai hướng trái nhau có thể phản ánh hai thời điểm hoặc hai nhu cầu khác nhau."
          : same
            ? "Hai tín hiệu cùng hướng. Hãy kiểm tra xem xu hướng này có lặp lại trong đời thực."
            : x.s === y.s
              ? "Cả hai cùng đặt trọng tâm vào " + focuses[x.s] + "."
              : [
                  "Điều bạn coi trọng nhất có được giữ lại trong lựa chọn ấy không?",
                  "Cảm giác của bạn thay đổi ra sao khi đối chiếu với điều thực sự xảy ra?",
                  "Bạn có thể kiểm tra điều này qua cách phân bổ thời gian và nguồn lực thực tế.",
                  "Hãy tách lời đã nghe khỏi điều mình tự suy diễn thêm.",
                  "Điều đáng nhìn tiếp là hành động cụ thể nào sẽ theo sau ý định đó.",
                ][y.s]);
    }),
  );
  let s = suits.findIndex(
    (_, i) => a.filter((c) => c.s === i).length > a.length / 2,
  );
  return (
    msg +
    (s >= 0 && a.length > 2 && !msg.includes(focuses[s])
      ? " Toàn trải bài nghiêng về " + focuses[s] + "."
      : "")
  );
}
export { sessionPlan, topics, intents };
export function interpretSession(s: Session, follow = "", corpus?: Corpus) {
  return compose(s, follow, corpus);
}
export function answer(s: Session, follow = "") {
  return interpretSession(s, follow).text;
}
