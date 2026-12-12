import { explainReading } from "../src/narrative/composer";
import { analyze, info, spreads, type Session } from "../src/engine";
import { cards } from "../src/cards";
import { validatePack, Corpus } from "../src/corpus";
import { banned } from "../src/narrative/repetition";
import { answer as before } from "../narrative-v3/before/engine";
import assert from "node:assert/strict";
import fs from "node:fs";
const folder = "narrative-v3/evidence/";
const test = (question: string, ids = [18, 51, 6], rev = false): Session => ({
  id: "trial",
  depth: 2,
  style: 0,
  question,
  topic: analyze(question).topic,
  roles:
    ids.length === 1
      ? ["Trọng tâm"]
      : ids.length === 10
        ? spreads["Celtic Cross"]
        : spreads["Ba lá"],
  deck: cards
    .filter((x) => !ids.includes(x.id))
    .map((x) => ({ id: x.id, rev: false })),
  spread:
    ids.length === 1 ? "Một lá" : ids.length === 10 ? "Celtic Cross" : "Ba lá",
  picked: ids.map((id) => ({ id, rev })),
  used: [],
  messages: [],
  note: "",
  date: "2026-12-12",
  daily: false,
});
const cases = [
  [
    "Người ấy có thích tôi không?",
    "Nhưng họ ít khi chủ động nhắn tin.",
    "Hôm qua họ lại rủ tôi đi chơi.",
    "Tôi không muốn tiếp tục chờ nữa.",
    "Tôi nên làm gì tiếp theo?",
  ],
  [
    "Người ấy có thích tôi không?",
    "Hôm qua họ rủ tôi đi chơi.",
    "Mình nói nhầm, người rủ là tôi.",
    "Vậy điều đó thay đổi cách hiểu thế nào?",
  ],
  [
    "Mình muốn học nhưng gia đình phản đối.",
    "Ba mẹ lo em khó xin việc.",
    "Hôm qua mẹ đã đồng ý nghe em trình bày.",
    "Làm sao thuyết phục ba mẹ?",
  ],
  [
    "Tôi nên chọn ngành nào?",
    "Tôi đang chú ý đến hai ngành.",
    "Giờ tôi chuyển sang hỏi về công việc.",
    "Tôi đang tìm việc, nên chú ý gì?",
  ],
  ["nyc co con thik mik ko", "tui k muon cho nyc them nua", "gio nen lm j"],
  [
    "Người ấy quan tâm em không?",
    "Nếu họ rủ em đi chơi thì sao?",
    "Lá The Tower có ý nghĩa gì?",
  ],
  [
    "Tôi vẫn muốn chờ người yêu cũ.",
    "Tôi không muốn chờ nữa, cho tôi lời khuyên.",
    "Tôi hỏi về người khác.",
    "Mình nên làm gì tiếp theo?",
  ],
  [
    "Mình bị so sánh với chị gái.",
    "Tôi rất buồn khi nghe họ nói.",
    "Nên nói cảm giác này ra thế nào?",
  ],
  [
    "Mình đang cân nhắc đổi việc.",
    "Lá The Moon nói gì?",
    "Lá đó thì sao?",
    "Nói rõ hơn đi",
    "Nói rõ hơn đi",
  ],
  [
    "Mẹ không đồng ý cho em học nhạc.",
    "Mẹ không còn phản đối nữa.",
    "Em nên làm gì?",
  ],
  ["Tôi không còn buồn sau chia tay.", "Anh ấy buồn lắm.", "Còn tôi thì sao?"],
  [
    "Tôi không muốn rút thêm lá khi xem tình yêu.",
    "Hai lá cuối có mâu thuẫn?",
    "Mình muốn tóm tắt.",
  ],
];
const chats = cases.map((lines) => {
  const s = test(lines[0]),
    original = structuredClone(s);
  return lines.map((q, i) => {
    const old = before(original, i ? q : ""),
      out = explainReading(s, i ? q : "");
    assert(!banned.test(out.text));
    s.messages.push(...(i ? [q] : []), out.text);
    original.messages.push(...(i ? [q] : []), old);
    return { q, before: old, after: out.text, debug: out.debug! };
  });
});
fs.writeFileSync(folder + "chats.json", JSON.stringify(chats, null, 2));
assert.match(chats[0][2].after, /ít khi chủ động/);
assert.match(chats[0][3].after, /không muốn chờ/);
assert.match(chats[1][2].after, /Bạn là người/);
assert(!chats[1][3].debug.active.some((t) => t.events.includes("invited")));
assert(!chats[5][1].debug.active.some((t) => t.events.includes("invited")));
assert.match(chats[5][2].after, /chưa xuất hiện/);
assert.equal(chats[4][1].debug.core.lens, "stop");
assert(!chats[6][2].debug.active.some((t) => t.events.includes("stopWaiting")));
assert(!chats[10][0].debug.claims.some((t) => t.kind === "emotion"));
const orientations = cards.flatMap(({ id }) =>
  [false, true].map((rev) => {
    const s = test("Ngày hôm nay tôi nên chú ý điều gì?", [id], rev);
    const x = explainReading(s);
    assert(x.text.includes(info(s.picked[0]).label));
    assert(!banned.test(x.text));
    assert(
      x.debug?.claims.some((c) =>
        c.fragments.includes("rws-" + id + "-" + Number(rev)),
      ),
    );
    return { id, rev, text: x.text };
  }),
);
const variants = [
  "Người ấy có thích tôi không?",
  "Em nên học ngành nào?",
  "Mình có nên đổi việc?",
  "Gia đình cứ so sánh em với anh trai.",
].map((q) => {
  const s = test(q);
  const entries = [
    s,
    test(q, [18, 51, 6], true),
    test(q, [6, 51, 18]),
    test(q, [9, 23, 62]),
  ].map((session) => explainReading(session));
  assert.equal(new Set(entries.map((e) => e.text)).size, 4);
  return { q, entries };
});
const ten = explainReading(
  test("Tôi muốn đổi nghề.", [2, 64, 77, 51, 0, 43, 52, 21, 34, 15]),
);
assert.equal(ten.debug?.edges.length, 45);
assert.equal(ten.debug?.claims.filter((c) => c.kind === "card").length, 10);
const seed = test("Em có nên chọn ngành thiết kế?");
const fragment = {
  id: "neon-fixture-01",
  topics: ["Học tập"],
  cardIds: [18],
  orientations: ["upright"],
  positionRoles: ["Quá khứ"],
  function: "ContextualMeaning",
  text: "Thử làm một bài tập nhập môn với giới hạn thời gian của một buổi học.",
};
const pack = new Corpus(validatePack([fragment]));
const first = explainReading(seed, "", pack);
assert.deepEqual(first.used, [fragment.id]);
assert(
  first.debug?.claims.some(
    (c) => c.kind === "external" && c.fragments.includes(fragment.id),
  ),
);
assert(
  !explainReading({ ...seed, used: first.used }, "", pack).text.includes(
    fragment.text,
  ),
);
const unsafe = [
  "Người ấy thầm yêu bạn từ rất lâu.",
  "Bạn sắp gặp định mệnh.",
  "Hãy yêu bản thân mình nhiều hơn.",
  "Ở đây, mình chú ý đến chủ đề này.",
  "Lá The Tower là điều quan trọng.",
  "Hãy nhắn cho người yêu cũ ngay.",
];
for (const text of unsafe) {
  const x = explainReading(
    seed,
    "",
    new Corpus(validatePack([{ ...fragment, text }])),
  );
  assert(!x.used.length && !x.text.includes(text));
}
fs.writeFileSync(
  folder + "checks.json",
  JSON.stringify({ orientations, variants, ten, first, unsafe }, null, 2),
);
console.log(
  "PASS",
  chats.length,
  chats.flat().length,
  orientations.length,
  unsafe.length,
);
