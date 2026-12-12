import fs from "node:fs";
import assert from "node:assert/strict";
import { analyze, spreads, info, type Session } from "../src/engine";
import { explainReading } from "../src/narrative/composer";
import { answer as old } from "../narrative-v3/before/engine";
import { cards } from "../src/cards";
import { fold } from "../src/context";
import { banned, sentences } from "../src/narrative/repetition";
import { overlap } from "../src/quality";
const root = "narrative-v3/";
const folder = root + "evidence/";
let group = "";
const rows: any[] = [];
const fallback: Record<string, string> = {
  "Tình yêu": "Tình yêu",
  "Người cũ": "Tình yêu",
  "Mập mờ": "Mối quan hệ",
  Teen: "Mối quan hệ",
};
export function sample(q: string, i: number, topic: string): Session {
  const ids = [i % 78, (i * 17 + 29) % 78, (i * 37 + 55) % 78];
  for (let j = 1; j < 3; j++)
    while (ids.slice(0, j).includes(ids[j])) ids[j] = (ids[j] + 1) % 78;
  const all = cards.map((c) => ({
    id: c.id,
    rev: !!((Math.floor(i / 78) + c.id + (i % 7)) % 2),
  }));
  return {
    id: "v3-" + i,
    question: q,
    topic,
    picked: ids.map((x) => all[x]),
    roles: spreads["Ba lá"],
    spread: "Ba lá",
    deck: all.filter((c) => !ids.includes(c.id)),
    messages: [],
    note: "",
    used: [],
    date: "2026-12-12",
    depth: 2,
    style: i % 5,
    daily: false,
  };
}
for (const raw of fs
  .readFileSync("tests/v3-inputs.txt", "utf8")
  .split(/\r?\n/)) {
  const q = raw.trim();
  if (!q) continue;
  if (q.startsWith("# ")) {
    group = q.slice(2);
    continue;
  }
  const auto = analyze(q);
  const topic = auto.topic || fallback[group] || group;
  const s = sample(q, rows.length, topic);
  const before = old(structuredClone(s));
  const { text: after, debug } = explainReading(s);
  assert.ok(debug);
  const labels = s.picked.map((x) => info(x).label);
  const flags = (v: string) => ({
    banned: banned.test(v),
    quotedKeyword: s.picked.some((x) => v.includes("“" + info(x).key + "”")),
    words: v.split(/\s+/).length,
    all: labels.every((x) => v.includes(x)),
    repeated: sentences(v).length !== new Set(sentences(v).map(fold)).size,
  });
  assert.equal(
    debug.claims
      .map((x) => x.text)
      .join(" ")
      .replace(/\s+/g, " "),
    after.replace(/\s+/g, " "),
  );
  assert(
    debug.claims.every(
      (c) =>
        c.cardIds.every((id) => s.picked.some((x) => x.id === id)) &&
        c.turns.every((t) => debug.active.some((v) => v.turn === t)),
    ),
  );
  rows.push({
    id: rows.length + 1,
    group,
    q,
    auto: auto.topic,
    topic,
    clarification: !auto.topic,
    boundary: !!auto.boundary,
    style: s.style,
    labels,
    picked: s.picked,
    roles: s.roles,
    before,
    after,
    oldFlags: flags(before),
    flags: flags(after),
    debug,
  });
}
assert.equal(new Set(rows.map((r) => fold(r.q))).size, rows.length);
assert(rows.length >= 200);
const diag = (k: string, txt: string) => {
  const eligible = rows.filter((r) => !r.boundary);
  const phrases = new Map<string, number>();
  for (const r of eligible)
    for (const s of sentences(r[txt]))
      if (s.split(" ").length >= 7) phrases.set(s, (phrases.get(s) || 0) + 1);
  return {
    banned: eligible.filter((r) => r[k].banned).length,
    keywords: eligible.filter((r) => r[k].quotedKeyword).length,
    all: eligible.filter((r) => r[k].all).length,
    repeat: eligible.filter((r) => r[k].repeated).length,
    range: eligible.filter((r) => r[k].words >= 180 && r[k].words <= 350)
      .length,
    unique: new Set(eligible.map((r) => r[txt])).size,
    top: [...phrases.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10),
  };
};
const summary = {
  count: rows.length,
  clarification: rows.filter((r) => r.clarification).length,
  boundary: rows.filter((r) => r.boundary).length,
  orientation: new Set(rows.flatMap((r) => r.labels)).size,
  before: diag("oldFlags", "before"),
  after: diag("flags", "after"),
};
const label = ["Dịu dàng", "Huyền bí", "Trực tiếp", "Lạc quan", "Phân tích"];
fs.writeFileSync(folder + "pairs.json", JSON.stringify(rows, null, 2));
fs.writeFileSync(folder + "summary.json", JSON.stringify(summary, null, 2));
fs.writeFileSync(
  root + "BEFORE_AFTER.md",
  "# V3 · Đối chiếu nguyên văn\n\n" +
    rows
      .map(
        (r) =>
          "## " +
          r.id +
          " · " +
          r.group +
          " · " +
          label[r.style] +
          "\n\n" +
          r.q +
          "\n\n" +
          r.labels.join(" / ") +
          " · " +
          r.topic +
          (r.clarification ? " (chọn chủ đề thủ công trong bài thử)" : "") +
          "\n\n**Trước**\n\n" +
          r.before +
          "\n\n**Sau**\n\n" +
          r.after,
      )
      .join("\n\n"),
);
console.log(summary);
