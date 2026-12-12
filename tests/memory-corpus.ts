import assert from "node:assert/strict";
import fs from "node:fs";
import { Corpus, validatePack, type Query } from "../src/corpus";
import { analyze, sessionPlan, spreads, type Session } from "../src/engine";
import { cards } from "../src/cards";
const t = performance.now();
const f = {
  id: "focus",
  text: "Thử nhớ lại lần họ tự thu xếp thời gian để hai bạn gặp nhau.",
  function: "FollowUp",
  cardIds: ["rws-18", 51],
  orientations: ["upright"],
  topics: ["Mối quan hệ"],
  positionRoles: ["Quá khứ", "Hiện tại"],
  intents: ["UnderstandRelationship"],
  themes: ["mixed"],
  facts: ["invited"],
  prerequisites: ["lowInitiative"],
  excludes: ["stopWaiting"],
  keywords: ["thời gian"],
};
const pool = Array.from({ length: 9999 }, (_, i) => ({
  id: "test-" + i,
  text: "Nội dung kiểm tra truy xuất dữ liệu giả lập " + i,
  topics: ["Gia đình"],
  function: "ContextualMeaning",
  cardIds: [i % 78],
}));
const pack = validatePack({ version: "QA", fragments: [f, ...pool] });
const validated = performance.now();
const idx = new Corpus(pack);
const built = performance.now();
const query: Query = {
  cards: [
    { id: 18, rev: false, role: "Quá khứ", theme: "" },
    { id: 51, rev: false, role: "Hiện tại", theme: "" },
  ],
  topic: "Mối quan hệ",
  intent: "UnderstandRelationship",
  themes: ["mixed"],
  facts: ["invited", "lowInitiative"],
  used: [],
  q: "thoi gian",
  functions: ["FollowUp"],
};
assert.equal(idx.rank(query)?.id, f.id);
const misses = [
  { topic: "Học tập" },
  { intent: "future" },
  { cards: query.cards.slice(1) },
  { cards: query.cards.map((c) => ({ ...c, rev: true })) },
  { cards: query.cards.map((c) => ({ ...c, role: "Trở ngại" })) },
  { themes: [] },
  { facts: ["invited"] },
  { facts: ["lowInitiative"] },
  { facts: [...query.facts, "stopWaiting"] },
  { used: [f.id] },
  { functions: ["Summary"] },
  { focus: 2 },
];
for (const patch of misses)
  assert.equal(idx.rank({ ...query, ...patch }), undefined);
const wrong = [
  [],
  [f, f],
  [f, { ...f, id: "other" }],
  ...[
    { function: "X" },
    { cardIds: [78] },
    { cardIds: [18, 18] },
    { unknown: true },
    { orientations: ["horizontal"] },
    { text: "Bạn chắc chắn sẽ yêu họ vào ngày mai." },
    { excludes: ["invited"] },
  ].map((p) => [{ ...f, ...p }]),
];
for (const v of wrong) assert.throws(() => validatePack(v));
const rank = new Corpus(
  validatePack([
    {
      ...f,
      keywords: [],
      id: "less",
      text: "Điều bạn cần làm rõ là cuộc hẹn đó có diễn ra không.",
    },
    f,
  ]),
);
assert.equal(rank.rank(query)?.id, "focus");
const then = performance.now();
for (let i = 0; i < 100; i++) assert.equal(idx.rank(query)?.id, "focus");
const timing = {
  records: pack.fragments.length,
  validationMs: validated - t,
  indexMs: built - validated,
  lookup100Ms: performance.now() - then,
  excluded: misses.length,
  invalid: wrong.length,
  synthetic: true,
};
assert.equal(
  analyze("Tôi không muốn chờ nữa, cho tôi một góc nhìn khác").waiting,
  -1,
);
const s = {
  question: "Tôi không được trân trọng trong tình yêu à?",
  topic: "Tình yêu",
  picked: [{ id: 18, rev: false }],
  roles: ["Hôm nay"],
  messages: ["a"],
} as Session;
for (const line of [
  "Mọi dịp kỷ niệm đều do tui sắp xếp.",
  "Tôi rủ họ đi chơi.",
  "Nếu họ rủ tôi đi chơi thì sao?",
  "Họ không rủ tôi đi chơi.",
])
  assert(!sessionPlan(s, line).events.includes("invited"));
assert(sessionPlan(s, "Họ rủ tôi đi chơi.").events.includes("invited"));
fs.writeFileSync(
  "memory-v1/evidence/corpus-test.json",
  JSON.stringify(timing, null, 2),
);
fs.writeFileSync(
  "memory-v1/card-map.json",
  JSON.stringify(
    cards.map(({ id, name, en }) => ({ id, name, en })),
    null,
    2,
  ),
);
console.log(timing);

