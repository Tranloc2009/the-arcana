import { writeFileSync } from "node:fs";
import { advance, erase, correct } from "../src/memory/engine";
import { ledger, extract, type History } from "../src/memory/records";
import { readTurn } from "../src/memory/store";
import { compose } from "../src/narrative/composer";
import { analyze, spreads, type Session } from "../src/engine";
import { cards } from "../src/cards";
import { Corpus, validatePack } from "../src/corpus";
const path = "memory-v1/",
  data: any[] = [],
  failures: string[] = [],
  counts: Record<string, number> = {};
const pack = new Corpus(
  validatePack([
    {
      id: "fixture-contact",
      text: "Khi cân nhắc lời hẹn, hãy để ý xem ai cùng bạn chọn thời gian và địa điểm.",
      function: "FollowUp",
      facts: ["lowInitiative", "invited"],
    },
  ]),
);
const names = "Linh Hương Tuấn Khoa Hạnh Vân Long Lâm Việt Thanh Hà Hùng".split(
  " ",
);
const alias = [
  "Người ấy",
  "Bạn ấy",
  "Bả",
  "Ổng",
  "Crush",
  "Nyc",
  "Ex",
  "Ngta",
  "Anh ấy",
  "Cô ấy",
  "Người yêu cũ",
  "Bạn ấy",
];
const majors =
  "luật|thiết kế|công nghệ|âm nhạc|y|kinh tế|điện tử|báo chí|du lịch|điều dưỡng|kiến trúc|hóa".split(
    "|",
  );
const job =
  "bán hàng|kế toán|môi giới|lập trình|thiết kế|kỹ thuật|tư vấn|đào tạo|tiếp thị|vận hành|nhân sự|biên dịch".split(
    "|",
  );
const moods = ["buồn", "lo lắng", "thất vọng", "mệt mỏi", "bất an", "áp lực"];
let opens = 0;
Object.defineProperty(globalThis, "indexedDB", {
  get() {
    opens++;
    throw Error("private access");
  },
});
async function run() {
  for (let i = 0; i < 12; i++)
    for (const group of [
      "alias",
      "deny",
      "multiple",
      "career",
      "study",
      "correct",
      "delete",
      "repeat",
      "switch",
      "private",
      "namesake",
      "revision",
    ]) {
      const id = group + "-" + (i + 1),
        turns: any[] = [],
        checks: string[] = [],
        operations: string[] = [];
      let rows: History = [],
        seq = 0,
        on: Session,
        off: Session;
      const who = alias[i],
        name = names[i],
        mood = moods[i % 6],
        q = who + " có thích tôi không?",
        jobQ = "Tôi nên đổi việc hay ở lại công ty " + job[i] + "?",
        studyQ =
          "Mình muốn học ngành " + majors[i] + " nhưng gia đình phản đối.";
      const check = (key: string, ok: unknown) => {
        counts[key] = (counts[key] || 0) + 1;
        checks.push(key);
        if (!ok) failures.push(id + " #" + turns.length + " " + key);
      };
      function start(text: string, fixed = false) {
        const picked = [0, 1, 2].map((j) => ({
          id: (i * 11 + j * 17 + (fixed ? 0 : seq * 3) + data.length) % 78,
          rev: (i + j) % 3 === 0,
        }));
        on = {
          question: text,
          roles: spreads["Ba lá"],
          id: id + "-" + ++seq,
          deck: cards
            .filter((c) => !picked.some((t) => t.id === c.id))
            .map((c) => ({ id: c.id, rev: false })),
          picked,
          daily: false,
          style: 0,
          depth: 2,
          date: "2026-12-12",
          note: "",
          spread: "Ba lá",
          used: [],
          topic: analyze(text).topic,
          messages: [],
        };
        off = structuredClone(on);
        return say("");
      }
      function say(text: string) {
        const before = compose(off, text, pack);
        const x = advance(
          rows,
          on,
          text,
          pack,
          Date.UTC(2026, 8, 1) +
            (seq * (1 + i) + turns.length / 1440) * 86400000,
        );
        rows = x.rows;
        const r = rows.at(-1)!;
        turns.push({
          session: seq,
          input: text || on.question,
          cards: on.picked,
          before: before.text,
          after: x.result.text,
          memory: x.memory,
          source: r.id,
          person: r.person,
          values: r.facts.map((f) => f.value),
          fragments: x.result.used,
        });
        check(
          "sameCards",
          JSON.stringify(off.picked) === JSON.stringify(on.picked),
        );
        check(
          "userOnly",
          r.text === (text || on.question) && r.source === "user",
        );
        check(
          "relevant",
          x.memory?.matches.every((m) =>
            rows.some(
              (e) =>
                e.id === m.source &&
                e.person === r.person &&
                e.session !== r.session &&
                !e.pending &&
                e.facts.some((t) => t.value === m.value),
            ),
          ) ?? false,
        );
        check("answers", before.text.trim() && x.result.text.trim());
        for (const [s, a] of [
          [off, before],
          [on, x.result],
        ] as const) {
          s.messages.push(...(text ? [text] : []), a.text);
          s.used.push(...a.used);
        }
        return {
          ...x.memory,
          row: r,
          after: x.result.text,
          used: x.result.used,
        };
      }
      const old = "Họ ít khi chủ động nhắn tin.",
        change =
          who +
          " đã rủ tôi đi " +
          ["chơi", "ăn", "xem phim", "cà phê"][i % 4] +
          ".";
      if (group === "namesake") {
        const a = start("Bạn " + name + " có thích tôi không?");
        say(old);
        const b = start("Bạn " + name + " có thích tôi không?");
        check("namesakePending", b.ask && !b.matches?.length);
        const c = say("Không phải người cũ, người khác cùng tên.");
        check(
          "namesakeNew",
          a.row.person !== c.row.person && !c.matches?.length,
        );
        say("Họ đã chủ động nhắn tin.");
        const d = start("Bạn " + name + " lần trước còn quan tâm tôi không?");
        check("twoNames", d.row.pending?.length === 2 && !d.matches?.length);
        const e = say("số 1");
        check(
          "secondName",
          e.row.person === c.row.person &&
            e.facts?.includes("initiative") &&
            !e.facts.includes("lowInitiative"),
        );
      } else if (group === "revision") {
        const a = start("Bạn " + name + " có thích tôi không?");
        say(old);
        say("Tôi vẫn muốn chờ thêm.");
        const b = start("Bạn " + name + " lần trước còn quan tâm tôi không?");
        check(
          "namedReturn",
          a.row.person === b.row.person && b.facts?.includes("lowInitiative"),
        );
        const c = say("Đính chính, họ đã chủ động nhắn tin.");
        check(
          "correction",
          c.row.corrected &&
            c.row.facts.some(
              (f) => f.value === "initiative" && f.certainty === "confirmed",
            ) &&
            c.after.includes("đính chính"),
        );
        const d = start("Bạn " + name + " lần trước còn quan tâm tôi không?");
        check(
          "revisedReturn",
          d.facts?.includes("initiative") &&
            !d.facts?.includes("lowInitiative"),
        );
      } else if (group === "career" || group === "private") {
        start(
          group === "private"
            ? "Tôi đang thử việc trong lĩnh vực " +
                job[i] +
                ". Có nên ký hợp đồng không?"
            : jobQ,
        );
        say("Mình muốn ở lại công ty.");
        say("Tôi rất " + mood + ".");
        const a = start("Tôi vừa nghỉ việc.");
        check(
          "job",
          a.after.includes("ở lại công ty") &&
            a.row.facts.some((f) => f.value === "resigned"),
        );
        const b = say("Tôi thấy nhẹ nhõm.");
        check(
          "mood",
          b.after.includes(mood) &&
            b.after.includes("nhẹ nhõm") &&
            ledger(rows).emotions.length === 2,
        );
        if (group === "private") {
          const copy = JSON.stringify(rows);
          for (const daily of [false, true]) {
            const s = { ...on!, messages: [], daily, question: jobQ };
            const res = await readTurn(s, "", pack, daily);
            check(
              daily ? "daily" : "private",
              opens === 0 &&
                res.text === compose(s, "", pack).text &&
                JSON.stringify(rows) === copy,
            );
          }
        }
        check("stalePlan", !start(jobQ).facts?.includes("stayJob"));
      } else if (group === "study") {
        start(studyQ);
        say(i % 2 ? "Ba mẹ sợ khó xin việc." : "Ba mẹ lo học phí.");
        say("Em muốn học tiếp.");
        const a = start("Bố mẹ đã đồng ý cho em học ngành này.");
        check(
          "parents",
          a.matches?.some((m) => m.value === "opposition" && m.conflict) &&
            a.after.includes("chưa đồng ý"),
        );
        const b = say("Em muốn chuyển ngành.");
        check(
          "studyDecision",
          b.matches?.some((m) => m.value === "keepStudy" && m.conflict),
        );
        check(
          "staleFamily",
          !start("Có nên học ngành " + majors[i] + "?").facts?.includes(
            "opposition",
          ),
        );
      } else if (group === "repeat") {
        const a = start(jobQ, true);
        say("Tôi thấy " + mood + ".");
        say("Có thể nói rõ hơn không?");
        const b = start(jobQ, true);
        check("openQuestion", b.previousQuestion === a.row.id);
        check(
          "newEnding",
          a.after.split("\n").at(-1) !== b.after.split("\n").at(-1),
        );
        say("Tôi muốn đổi việc.");
        start(studyQ);
      } else if (group === "multiple") {
        const a = start("Bạn " + name + " có thích tôi không?");
        say(old);
        const b = start("Bạn " + names[(i + 1) % 12] + " có thích tôi không?");
        say("Họ đã chủ động nhắn tin.");
        check("distinct", a.row.person !== b.row.person);
        const c = start("Người ấy còn quan tâm tôi không?");
        check(
          "multiple",
          c.row.pending?.length === 2 && c.after.includes("số 2"),
        );
        const d = say(i % 2 ? "số 1" : "số 2");
        check(
          "chosen",
          d.row.person === (i % 2 ? b : a).row.person &&
            d.facts?.includes(i % 2 ? "initiative" : "lowInitiative"),
        );
      } else {
        const first = start(
          group === "delete"
            ? who + " còn quan tâm tôi không?"
            : group === "correct"
              ? who + " có muốn tiếp tục mối quan hệ này không?"
              : q,
        );
        const marker = say(old);
        say("Tôi vẫn muốn chờ thêm.");
        if (group === "correct") {
          rows = correct(
            rows,
            marker.row.id,
            "Họ đã chủ động nhắn tin.",
            Date.UTC(2026, 8, 15),
          );
          operations.push("Sửa lượt 2 thành “Họ đã chủ động nhắn tin.”");
        }
        if (group === "delete") {
          rows = erase(rows, marker.row.id);
          operations.push("Xóa lượt 2");
        }
        const a = start(change);
        check(
          "pending",
          a.ask &&
            a.after.includes("người khác") &&
            !a.matches?.length &&
            !a.used.length,
        );
        const b = say(group === "deny" ? "Người khác" : "Đúng");
        if (group === "deny")
          check(
            "denied",
            b.row.person !== first.row.person &&
              !b.matches?.length &&
              ledger(rows).graph.length === 2,
          );
        else {
          check("identity", b.row.person === first.row.person);
          if (group === "delete" || group === "correct") {
            check(
              "forget",
              !b.facts?.includes("lowInitiative") &&
                !b.after.includes("ít chủ động") &&
                !b.used.length &&
                !JSON.stringify(rows).includes("lowInitiative"),
            );
            if (group === "correct")
              check("edited", b.facts?.includes("initiative"));
          } else {
            check(
              "event",
              b.facts?.includes("lowInitiative") &&
                b.after.includes("ít chủ động") &&
                b.after.includes("mở lời hẹn"),
            );
            check("corpus", b.used.includes("fixture-contact"));
          }
          const c = say("Tôi không muốn tiếp tục chờ nữa.");
          check(
            "decision",
            c.after.includes("không muốn chờ") &&
              !c.facts?.includes("waiting") &&
              !ledger(rows).semantic.some((f) => f.value === "waiting"),
          );
          if (group === "switch") {
            const d = say("Tôi đang hỏi về người khác.");
            check(
              "switch",
              d.row.person !== first.row.person && !d.matches?.length,
            );
          }
        }
        const unrelated = start(studyQ);
        check(
          "unrelated",
          !unrelated.matches?.length &&
            !unrelated.bridge &&
            !unrelated.ask &&
            !unrelated.used.length,
        );
      }
      check("size", turns.length >= 5 && turns.length <= 20 && seq >= 2);
      data.push({
        id,
        group,
        turns,
        operations,
        checks,
        history: rows,
        ledger: ledger(rows),
      });
    }
  const negatives = [
    "Nếu họ rủ tôi đi chơi thì sao?",
    "Có lẽ họ đã chủ động nhắn tin.",
    "Tarot nói tôi đã nghỉ việc.",
    "Họ muốn chờ tôi.",
    "Người ấy vừa nghỉ việc.",
    "Tôi nghĩ họ đã quay lại.",
    "Anh Minh vừa nghỉ việc.",
    "Nếu họ rủ tôi đi chơi, tôi sẽ cân nhắc.",
    "Tôi mong họ chủ động nhắn tin.",
    "Họ nói tôi buồn.",
    "Lá bài nói họ đã chia tay.",
    "Tôi chủ động nhắn tin.",
    "Họ đã quay lại chưa?",
    "Tôi sợ họ đã chia tay.",
    "Tôi không muốn đổi việc.",
    "Tôi chưa từng chủ động nhắn tin.",
    "Bố mẹ đã đóng học phí.",
    "Anh An đã chia tay.",
    "Không phải họ đã chủ động nhắn tin.",
    "Tôi lo họ đã chủ động nhắn tin.",
  ];
  const probes = negatives.map((text) => ({
    text,
    facts: extract(text).facts.filter(
      (f) => f.slot !== "emotion" || !text.startsWith("Tôi sợ"),
    ),
  }));
  for (const p of probes) if (p.facts.length) failures.push(p.text);
  const all = data.flatMap((d) => d.turns),
    summary = {
      distinctInputs: new Set(
        data.map((d) => JSON.stringify(d.turns.map((t: any) => t.input))),
      ).size,
      cases: data.length,
      sessions: data.reduce((n, d) => n + d.ledger.readings.length, 0),
      turns: all.length,
      changed: all.filter((t) => t.before !== t.after).length,
      counts,
      privateDbAccess: opens,
      probes,
      failures,
    };
  for (const [n, v] of Object.entries({ scenarios: data, summary }))
    writeFileSync(path + "evidence/" + n + ".json", JSON.stringify(v, null, 2));
  writeFileSync(
    path + "BEFORE_AFTER.md",
    "# So sánh nguyên văn khi tắt và bật bộ nhớ\n\nDữ liệu mô phỏng độc lập. ID lá từ 0 đến 77, ↓ ngược và ↑ xuôi. Cả hai nhánh dùng cùng gói kiểm thử cục bộ.\n\n" +
      data
        .map(
          (d) =>
            "## " +
            d.id +
            "\n\n" +
            d.operations.join(" ") +
            "\n\n" +
            d.turns
              .map(
                (t: any, i: number) =>
                  "### Phiên " +
                  t.session +
                  " · Lượt " +
                  (i + 1) +
                  " · " +
                  t.cards
                    .map((c: any) => c.id + (c.rev ? "↓" : "↑"))
                    .join(" ") +
                  "\n\n**" +
                  t.input +
                  "**\n\n**Tắt**\n\n" +
                  t.before +
                  "\n\n**Bật**\n\n" +
                  t.after,
              )
              .join("\n\n"),
        )
        .join("\n\n"),
  );
  console.log(summary.turns, failures.length, failures.slice(0, 14));
  if (failures.length) process.exitCode = 1;
}
run();
