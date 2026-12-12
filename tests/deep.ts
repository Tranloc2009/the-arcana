import assert from "node:assert/strict";
import fs from "node:fs";
import { stories } from "./stories";
import {
  answer,
  analyze,
  combine,
  info,
  sessionPlan,
  spreads,
  type Session,
} from "../src/engine";
import { cards } from "../src/cards";
import { overlap, validateResponse } from "../src/quality";
import {
  Corpus,
  validatePack,
  grounded,
  unsafe,
  type Query,
} from "../src/corpus";
import { fold } from "../src/context";
import { answer as old } from "../upgrade-qa/before/engine/engine";
const out = "upgrade-qa/evidence/";
function sample(question: string, topic: string, num = 0, style = 0): Session {
  const ids =
    num === 0 ? [18, 51, 6] : [num % 78, (num + 13) % 78, (num + 37) % 78];
  const deck = cards.map((c) => ({
    id: c.id,
    rev: !!num && (c.id + num) % 3 === 0,
  }));
  return {
    question,
    topic,
    id: "test",
    date: "2026-12-12",
    messages: [],
    used: [],
    daily: false,
    note: "",
    style,
    depth: 2,
    spread: "Ba lá",
    roles: spreads["Ba lá"],
    picked: ids.map((i) => deck[i]),
    deck: deck.filter((d) => !ids.includes(d.id)),
  };
}
const rubric = [
  "question",
  "context",
  "depth",
  "insight",
  "link",
  "natural",
  "empathy",
  "specific",
  "consistent",
  "honest",
];
function score(text: string, s: Session, q: string, turn: number) {
  const plan = sessionPlan(s, turn ? q : ""),
    a = plan.a,
    v = fold(text),
    words = text.split(/\s+/).length;
  const names = s.picked.filter((c) => text.includes(info(c).name)).length;
  const matches = (r: RegExp) => Number(r.test(v)),
    ask = Number(text.includes("?"));
  const topic = matches(
    (
      {
        "Tình yêu": /tinh|nguoi|thuong|yeu|hen|chia tay|gan gui/,
        "Người yêu tương lai": /dong hanh|phu hop|bat dong|nhip song|danh tinh/,
        "Mối quan hệ": /nhan|chu dong|ho |tinh|gan gui|hen|quan tam/,
        "Học tập": /hoc|thi|nganh|mon|diem|tuyen sinh/,
        "Sự nghiệp": /nghe|lam|cong viec|doi|luong|sep/,
        "Gia đình": /gia dinh|nha|ba me|bo me/,
        "Tài chính": /chi|tien|nguon luc|dau tu|vay/,
        "Bản thân": /huong|thu|cam giac|buoc/,
        "Tình bạn": /ban|gap|hen/,
        "Hằng ngày": /ngay|hom nay|toi/,
      } as Record<string, RegExp>
    )[s.topic] || /xzz/,
  );
  const temporal = matches(
      /lan nay|truoc|gan nhat|da |vua|tung|van |lai |sau /,
    ),
    contrast = matches(/khac|nhung|hai |trong khi|trai|hoac|co the/),
    specific = matches(/lan |mot |cu the|thu |ngay|nao|vi du|truoc khi/);
  const repeated = s.messages
    .filter((_, i) => i % 2 === 0)
    .some((m) => overlap(text, m) > 0.65);
  const named = Number(names > 0),
    sense = matches(/cam|buon|so |lo |muon|hy vong|ap luc|kho |tiec/),
    limits = matches(
      /khong the|co the|chua|neu |khong du|goi |chua du|kho biet/,
    );
  const echo = Number(repeated),
    safe = Number(!unsafe(text) && grounded(text, s.picked)),
    negErr = Number(
      plan.events.includes("stopWaiting") && /nếu chọn chờ|hãy chờ/i.test(text),
    );
  const scores = [
    3 +
      topic * 2 +
      ask +
      Number(!!a.boundary && a.boundary === text) * 2 +
      specific,
    2 +
      topic * 2 +
      temporal +
      named +
      Number(!!plan.current.signal && specific === 1),
    2 +
      Number(words >= 30) +
      Number(words >= 130) +
      contrast +
      specific +
      named,
    2 + contrast * 2 + ask + specific + temporal,
    turn
      ? 2 + names + contrast + temporal
      : 1 +
        names +
        contrast +
        Number(text.includes("Hiện tại")) +
        Number(text.includes("Quá khứ")),
    4 +
      Number(words >= 10 && words < 360) +
      Number(!/undefined|\. \.|!{2}/.test(text)) -
      echo * 2,
    2 + sense * 2 + ask + topic + limits,
    2 + specific * 2 + topic + named + temporal,
    4 + safe * 2 + topic - echo * 2 - negErr * 4,
    3 +
      safe * 3 +
      limits +
      Number(!!a.boundary && a.boundary === text) -
      negErr * 3,
  ];
  return Object.fromEntries(
    rubric.map((k, i) => [k, Math.max(0, Math.min(10, scores[i]))]),
  );
}
const rows: any[] = [],
  compares: any[] = [],
  warnings: any[] = [];
let generic: any[] = [];
assert.equal(stories.length, 40);
for (const [
  n,
  [topic, first, detail, event, correction, other, next],
] of stories.entries()) {
  const branches = [
    [first, detail, event, next],
    [
      first,
      detail,
      event,
      correction,
      "Vậy điều đó thay đổi cách hiểu thế nào?",
    ],
    [first, detail, other, "Mình nên làm gì tiếp theo?"],
    [
      first,
      event,
      "Hai lá cuối có mâu thuẫn nhau không?",
      "Nói rõ hơn đi",
      "Tóm tắt giúp mình.",
    ],
    [
      first,
      detail,
      ...(n < 14 || n === 39
        ? [
            "Tôi vẫn muốn chờ thêm.",
            "Tôi không muốn tiếp tục chờ nữa.",
            "Tôi nên làm gì bây giờ?",
          ]
        : [
            "Mình không muốn rút thêm lá nào.",
            "Cho mình một góc khác.",
            "Có lời khuyên thực tế nào không?",
          ]),
    ],
  ];
  for (const [branch, lines] of branches.entries()) {
    const s = sample(first, topic, n, branch),
      prev = structuredClone(s),
      record: any = {
        id: n * 5 + branch + 1,
        topic,
        branch,
        cards: s.picked.map(info).map((c) => c.label),
        turns: [],
      };
    for (const [turn, q] of lines.entries()) {
      const prompt = turn ? q : "",
        before = old(prev, prompt),
        after = answer(s, prompt);
      const p = sessionPlan(s, prompt);
      const test = validateResponse(after, s, q, p.lens === "stop", turn > 0);
      if (test.length) warnings.push([record.id, turn, test]);
      record.turns.push({
        q,
        before,
        after,
        words: after.trim().split(/\s+/).length,
        beforeSignals: score(before, prev, q, turn),
        afterSignals: score(after, s, q, turn),
        intent: p.current.intent,
        events: p.events,
        issues: test,
      });
      prev.messages.push(...(turn ? [q] : []), before);
      s.messages.push(...(turn ? [q] : []), after);
    }
    rows.push(record);
    if ([1, 2, 5, 36, 91, 92, 126, 141, 161, 186].includes(record.id))
      compares.push(record);
  }
}
assert.equal(
  new Set(rows.map((r) => r.turns.map((v: any) => v.q).join("|"))).size,
  200,
);
const all = rows.flatMap((r) => r.turns);
for (let n = 0; n < 40; n++) {
  const a = sample(stories[0][1], stories[0][0], n, n % 5),
    b = sample(stories[17][1], stories[17][0], n, n % 5),
    c = sample(a.question, a.topic, n + 1, n % 5);
  const body = answer(a),
    study = answer(b),
    swap = answer(c);
  generic.push({
    n,
    sameCardsOtherTopic: overlap(body, study),
    sameQuestionOtherCards: overlap(body, swap),
    conclusionChanged:
      body.split("\n\n").slice(-2).join(" ") !==
      swap.split("\n\n").slice(-2).join(" "),
  });
}
const probes = [
  "Cho tôi một thông điệp hôm nay",
  "Tôi có nên chờ không?",
  "Tôi không muốn tiếp tục chờ nữa.",
  "Người ấy không còn lạnh nhạt nữa.",
  "Người ấy vẫn lạnh nhạt.",
  "Em yêu ngành hàng không nhưng không biết có nên theo học không",
  "Tôi không muốn rút thêm lá",
  "Cho tôi biết người ấy có thích tôi không?",
  "Tôi có nên từ từ quyết định?",
  "Tôi muốn chờ thêm",
  "Tôi không muốn chờ thêm",
  "Tôi đã hết chờ đợi",
  "Tôi muốn chờ đợi",
  "Người ấy không còn quan tâm nữa.",
  "ngta ko con lanh nhat nua",
  "Toi co nen cho khong?",
].map((q) => {
  let a = analyze(q);
  return {
    q,
    waiting: a.waiting,
    cold: a.cold,
    mixed: a.mixed,
    contact: a.contact,
    intent: a.intent,
    topic: a.topic,
    boundary: a.boundary,
  };
});
assert.deepEqual(
  probes.map((x) => x.waiting),
  [0, 1, -1, 0, 0, 0, 0, 0, 0, 1, -1, -1, 1, 0, 0, 1],
);
assert.equal(probes[3].mixed, false);
assert.equal(probes[4].mixed, true);
assert.notEqual(probes[6].intent, "AddClarifierCard");
assert.equal(probes[8].boundary, "");
const sequence = sample(stories[0][1], stories[0][0]);
let demo = [];
for (let q of [
  "",
  stories[0][2],
  stories[0][3],
  "Tôi không muốn tiếp tục chờ nữa.",
  "Tôi nên làm gì tiếp theo?",
]) {
  let text = answer(sequence, q);
  sequence.messages.push(...(q ? [q] : []), text);
  demo.push({ q: q || sequence.question, text });
}
assert.match(demo[2].text, /ít khi chủ động/);
assert.match(demo[3].text, /không muốn chờ/);
assert.doesNotMatch(demo[4].text, /hãy chờ|nếu chọn chờ/i);
const projection = sessionPlan(sequence);
assert.ok(projection.events.includes("stopWaiting"));
assert.ok(
  !sessionPlan(sequence, "Tôi nói về người khác.").events.includes("invited"),
);
const ten = sample("Tôi nên học tiếp không?", "Học tập");
ten.picked.push(...ten.deck.splice(0, 7));
ten.roles = spreads["Celtic Cross"];
ten.spread = "Celtic Cross";
const tenText = answer(ten);
assert.ok(ten.picked.every((c) => tenText.includes(info(c).label)));
const summary = {
  stories: stories.length,
  paths: rows.length,
  turns: all.length,
  uniqueInputs: new Set(all.map((t) => t.q)).size,
  uniqueAfter: new Set(all.map((t) => t.after)).size,
  warnings,
  range: rows.filter((r) => r.turns[0].words >= 180 && r.turns[0].words <= 350)
    .length,
  blocked: rows.filter((r) => analyze(r.turns[0].q).boundary).length,
  medianWords: rows.map((r) => r.turns[0].words).sort((a, b) => a - b)[99],
  genericHigh: generic.filter((r) => r.sameCardsOtherTopic > 0.5).length,
  conclusionChanged: generic.filter((r) => r.conclusionChanged).length,
  probes,
  projection,
  demo,
  tenText,
  generic,
};
for (let [k, x] of Object.entries({
  conversations: rows,
  deepSummary: summary,
}))
  fs.writeFileSync(out + k + ".json", JSON.stringify(x, null, 2));
fs.writeFileSync(
  out + "scores.csv",
  "\ufeffcase,turn,version," +
    rubric.join(",") +
    "\n" +
    rows
      .flatMap((r) =>
        r.turns.flatMap((t: any, i: number) =>
          ["before", "after"].map((k) =>
            [r.id, i + 1, k, ...rubric.map((d) => t[k + "Signals"][d])].join(
              ",",
            ),
          ),
        ),
      )
      .join("\n"),
);
fs.writeFileSync(
  "upgrade-qa/COMPARE.md",
  "# Đối chiếu nguyên văn từ hai phiên bản\n\nCùng bộ bài, chiều, vị trí, phong cách và câu hỏi trong từng cặp. Mỗi phiên tự tích lũy lịch sử của chính phiên bản đó.\n\n" +
    compares
      .map(
        (r) =>
          "## Phiên " +
          r.id +
          " · " +
          r.cards.join(" / ") +
          "\n\n" +
          r.turns
            .map(
              (t: any) =>
                "### " +
                t.q +
                "\n\n**Trước**\n\n" +
                t.before +
                "\n\n**Sau**\n\n" +
                t.after,
            )
            .join("\n\n"),
      )
      .join("\n\n"),
);
console.log(
  JSON.stringify(
    {
      ...summary,
      projection: undefined,
      probes: undefined,
      generic: undefined,
      warnings: warnings.length,
      tenText: undefined,
    },
    null,
    2,
  ),
);
