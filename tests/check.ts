import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import { createHash } from "node:crypto";
import { cards } from "../src/cards";
import { fragments, graph, retrieve } from "../src/knowledge";
import {
  answer,
  analyze,
  norm,
  combine,
  info,
  spreads,
  schema,
  type Session,
} from "../src/engine";
import { fresh, shuffle, cut } from "../src/deck";
assert.deepEqual(
  [0, 1, 2, 3, 4].map((i) => cards.filter((c) => c.s === i).length),
  [22, 14, 14, 14, 14],
);
assert.equal(
  new Set(
    cards.map((c) =>
      createHash("sha256")
        .update(fs.readFileSync("public" + c.image))
        .digest("hex"),
    ),
  ).size,
  78,
);
assert.equal(new Set(fragments.map((f) => norm(f.text))).size, 234);
let near = 0;
for (const [i, f] of fragments.entries()) {
  assert.ok(
    cards[f.cardIds[0]] &&
      f.themes.every((t) => graph.has(t)) &&
      f.orientations.length > 0,
  );
  assert.doesNotMatch(f.text, /TODO|lorem|chắc chắn|\d+%|undefined/i);
  for (const rev of f.orientations)
    assert.equal(retrieve(f.cardIds[0], rev, f.function).id, f.id);
  let a = new Set(norm(f.text).split(" "));
  for (const other of fragments.slice(0, i)) {
    let b = new Set(norm(other.text).split(" "));
    if (
      [...a].filter((w) => b.has(w)).length / new Set([...a, ...b]).size >
      0.72
    )
      near++;
  }
}
console.log("fragments", fragments.length, "near", near, "themes", graph.size);
const fixtures = [
  [
    "Tình yêu",
    "UnderstandRelationship",
    "ny con nho minh khum|cr co de y tui ko|người yêu dạo này im lặng|tình duyên năm nay thế nào|tinh yeu cua em ra sao",
  ],
  [
    "Học tập",
    "StudyGuidance",
    "em hoc kem mon toan|on thi sao cho tot|nganh nao hop em|mình yêu ngành hàng không nhưng không biết theo học thế nào|việc học hơi bế tắc",
  ],
  [
    "Sự nghiệp",
    "CareerGuidance",
    "cong viec dao nay rat te|sep chua rep em|phong van co on ko|mình thấy đi làm ở công ty thật mệt|bao giờ được thăng chức",
  ],
  [
    "Tài chính",
    "FinancialReflection",
    "luong thap qua|tiet kiem k du|khum biet chi tieu sao|mình cần xem lại tiền bạc|tài chính đang rối",
  ],
  [
    "Gia đình",
    "PersonalGrowth",
    "bo me hay cai nhau|gia dinh k ung ho|me toi thuong buon|cha mẹ muốn mình ở gần|anh chị em cứ bất hòa",
  ],
  [
    "Tình bạn",
    "UnderstandRelationship",
    "nhom ban ko ru em|ban be xa lanh|ban cung lop ghet minh|tình bạn còn cứu được chứ|làm sao hòa nhập nhóm bạn",
  ],
  [
    "Bản thân",
    "PersonalGrowth",
    "mat phuong huong roi|minh k tu tin|cam xuc roi ren|mình cần phát triển điều gì|muốn hiểu bản thân hơn",
  ],
  [
    "Hằng ngày",
    "DailyMessage",
    "hom nay co gi|thong diep nao cho em|ngay moi ra sao|hôm nay mình cần chú ý điều gì|thông điệp cho ngày mới",
  ],
  [
    "Người yêu tương lai",
    "FuturePartner",
    "ny tuong lai cua em|ban doi tuong lai ra sao|nguoi yeu tuong lai the nao|người yêu tương lai sẽ ra sao|bạn đời tương lai có nét gì",
  ],
  [
    "Mối quan hệ",
    "UnderstandRelationship",
    "ngta co thich tui k|ng ay ko qtam|luc thi vui luc thi lanh nhat|mối quan hệ này đi về đâu|người ấy tránh mặt em",
  ],
];
let total = 0,
  topics = 0,
  intents = 0;
for (let [topic, intent, qs] of fixtures)
  for (let q of qs.split("|"))
    for (let prefix of [
      "",
      "Em đang băn khoăn, ",
      "mình chưa rõ, ",
      "tui khong biet nua, ",
    ]) {
      let a = analyze(prefix + q);
      total++;
      topics += Number(a.topic === topic);
      intents += Number(a.intent === intent);
    }
console.log({ total, topics, intents });
function sample(ids: number[], seed = 0): Session {
  const all = Array.from({ length: 78 }, (_, id) => ({
      id,
      rev: !!(seed & (1 << (id % 7))),
    })),
    picked = ids.map((id) => all[id]);
  return {
    id: "qa",
    date: "2026-12-12",
    question: "Người ta có thích tui không?",
    topic: "Mối quan hệ",
    style: 0,
    depth: 1,
    picked,
    deck: all.filter((d) => !ids.includes(d.id)),
    roles: ids.length === 3 ? spreads["Ba lá"] : spreads["Celtic Cross"],
    spread: ids.length === 3 ? "Ba lá" : "Celtic Cross",
    daily: false,
    note: "",
    messages: [],
    used: [],
  };
}
let samples = new Set(),
  times: number[] = [],
  long: number[] = [],
  counter = 0;
for (let i = 0; i < 100; i++) {
  let a = cut(shuffle(fresh()), 2 + (i % 2), i % 2);
  assert.equal(new Set(a.map((c) => c.id)).size, 78);
  let s = sample([i % 78, (i + 1) % 78, (i + 29) % 78], i);
  schema.parse(s);
  let now = performance.now(),
    text = answer(s);
  times.push(performance.now() - now);
  samples.add(text);
  for (let [j, d] of s.picked.entries())
    assert.ok(text.includes(s.roles[j] + " · " + info(d).label));
  let pair = combine(s.picked.slice(-2), s.roles.slice(-2));
  assert.ok(
    pair.includes(info(s.picked[1]).name) &&
      pair.includes(info(s.picked[2]).name),
  );
  s.messages.push(text);
  assert.equal(answer(s, "Hai lá cuối có liên hệ gì?"), pair);
  for (let j = 0; j < 3; j++) {
    let follow = answer(s, "Nói rõ hơn đi");
    assert.ok(!s.messages.includes(follow));
    s.messages.push("Nói rõ hơn đi", follow);
  }
  assert.equal(analyze("ngta ko qtam lan " + i).negative, true);
  assert.ok(
    analyze(
      ["chan doan benh", "ten gi", "ngay nao", "thu do", "muon chet"][i % 5] +
        " " +
        i,
    ).boundary,
  );
  counter++;
  let ten = sample(
    a.slice(0, 10).map((d) => d.id),
    i,
  );
  now = performance.now();
  answer(ten);
  long.push(performance.now() - now);
}
console.log(
  "scenarios",
  counter,
  "unique",
  samples.size,
  "ms",
  os.cpus()[0].model,
  process.version,
);
for (let arr of [times, long])
  console.log({
    first: arr[0],
    p50: arr.sort((a, b) => a - b)[49],
    p95: arr[94],
  });
assert.equal(
  analyze("Em yêu ngành hàng không nhưng không biết có nên theo học không")
    .topic,
  "Học tập",
);
assert.ok(
  answer(sample([1, 2, 3]), "Tại sao lá The Moon lại xuất hiện?").includes(
    "chưa xuất hiện",
  ),
);
const m = sample([18, 51, 6]);
for (const q of [
  "Người ta có thích tui không?",
  "Sao lúc thì thân thiết lúc thì lạnh nhạt vậy?",
  "Tui có nên chờ người yêu cũ không?",
  "Người yêu tương lai của tôi sẽ là người như thế nào?",
  "Tôi nên tiếp tục học ngành này không?",
  "Tôi thấy mình đang mất phương hướng.",
  "Tại sao lá The Moon lại xuất hiện?",
  "Vậy hai lá cuối có mâu thuẫn nhau không?",
  "Nói rõ hơn về điều bạn vừa giải thích.",
  "Tôi có chắc chắn đậu trường này không?",
]) {
  let follow = /Tại sao|Vậy|Nói rõ/.test(q);
  const result = follow ? answer(m, q) : answer({ ...m, question: q });
  console.log(q, result);
  if (follow) m.messages.push(q, result);
}
for (let path of ["src", "dist"])
  for (let f of fs.readdirSync(path, { recursive: true }) as string[])
    if (/\.(tsx?|js|html|json)$/.test(f))
      assert.doesNotMatch(
        fs.readFileSync(path + "/" + f, "utf8"),
        /api\.openai|generativelanguage\.googleapis|api\.anthropic|api\.groq|openrouter\.ai|huggingface\.co|sk-[a-zA-Z0-9]{32}|VITE_.*?API_KEY/,
      );
console.log("PASS");
