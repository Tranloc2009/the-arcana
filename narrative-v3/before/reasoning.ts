import { synthesis } from "./synthesis";
import { observation, perspective } from "./domains";
import { signalFor, namesIn } from "./events";
import { analyze, info, combine, topicNames, type Session } from "./engine";
import { remember, groundedReply, fold } from "./context";
import { detect, lenses, type Lens } from "./situations";
import { grounded, unsafe, type Corpus, type Query } from "./corpus";
import { topicGuides } from "./knowledge";
import { validateResponse } from "./quality";
type Reading = ReturnType<typeof info>;
export function sessionPlan(s: Session, follow = "", replay = true) {
  const lines = [
    s.question,
    ...(replay ? s.messages : []).filter(
      (t, i) => i % 2 === 1 && t !== "Lá bổ sung",
    ),
    ...(follow ? [follow] : []),
  ];
  let lastName = "";
  const turns = lines.map((raw, index) => {
    const a = analyze(raw, index ? s.topic : "");
    const correction =
      /\b(dinh chinh|noi nham|thuc ra|that ra|dung hon|y toi la|sua lai|y minh la)\b/.test(
        a.q,
      );
    const names = namesIn(raw),
      person = names.at(-1);
    const changedName = !!person && !!lastName && person !== lastName;
    if (person) lastName = person;
    const switchPerson =
      changedName ||
      /\b(nguoi khac|nguoi moi|ban khac|khong phai nguoi ay|doi tuong khac)\b/.test(
        a.q,
      );
    const time =
      raw.match(
        /hôm qua|hôm nay|ngày mai|tuần (?:trước|sau)|\d+ (?:ngày|tháng|tuần|năm)|tối qua|sáng nay/iu,
      )?.[0] || a.time;
    const signal = signalFor(raw);
    const events: string[] = [];
    const hypothetical =
      /^(neu |gia su|lieu |co phai )/.test(a.q) ||
      (raw.trim().endsWith("?") && !/^(toi|em|minh|tui) (da|dang) /.test(a.q));
    if (signal && !hypothetical) events.push(signal.id);
    if (
      !hypothetical &&
      /it khi.*(chu dong|nhan)|hiem khi|toan (toi|minh) nhan|it chu dong|chua bao gio chu dong/.test(
        a.q,
      )
    )
      events.push("lowInitiative");
    if (
      !hypothetical &&
      /\b(?:ru|moi) (?:(?:toi|minh|em|tui|ban|nhau|ca nhom) )?di (?:choi|an|ca phe|xem phim)\b|\bhen (toi|minh|em)\b/.test(
        a.q,
      ) &&
      !/(khong|chua|chang) (he |con )?(ru|hen|moi)/.test(a.q) &&
      !/\b(toi|minh|em|tui) (?:da |vua |lai )?(ru|moi|hen)\b/.test(a.q)
    )
      events.push("invited");
    if (
      !hypothetical &&
      /nguoi ru la (toi|minh|em)|(?:toi|minh|em) (?:moi la nguoi )?ru/.test(a.q)
    )
      events.push("selfInvited");
    if (a.waiting < 0) events.push("stopWaiting");
    if (a.waiting > 0) events.push("waiting");
    if (a.cold < 0) events.push("lessCold");
    if (a.mixed) events.push("mixedSignals");
    if (!hypothetical && a.opposed > 0) events.push("opposition");
    if (!hypothetical && /da chia tay|chia tay roi/.test(a.q))
      events.push("separated");
    return {
      index,
      raw,
      correction,
      switchPerson,
      time,
      events,
      intent: a.intent,
      person: person || a.person,
      names,
      signal: signal?.id,
      hypothetical,
      feelings: remember([raw]).feelings,
      goals: remember([raw]).goals,
      question: raw.includes("?"),
      topic: a.topic,
      superseded: false,
    };
  });
  let start = 0;
  for (const t of turns) {
    if (t.switchPerson) start = t.index;
    if (t.correction && t.index > start) {
      let j = t.index - 1;
      while (j > start && turns[j].question && !turns[j].events.length) j--;
      turns[j].superseded = true;
    }
  }
  const active = turns.slice(start).filter((t) => !t.superseded);
  const memory = remember(active.map((t) => t.raw));
  const current = active.at(-1)!;
  for (const t of active)
    for (const name of t.names)
      if (!memory.people.includes(name)) memory.people.push(name);
  const a = analyze(current.raw, start ? "" : s.topic);
  const events = new Set<string>();
  for (const t of active)
    for (const e of t.events) {
      if (e === "waiting") events.delete("stopWaiting");
      if (e === "stopWaiting") events.delete("waiting");
      if (e === "lessCold") events.delete("mixedSignals");
      if (e === "mixedSignals") events.delete("lessCold");
      events.add(e);
    }
  const first = analyze(active[0].raw, start ? "" : s.topic);
  const lens: Lens = events.has("stopWaiting")
    ? "stop"
    : events.has("lessCold")
      ? "changed"
      : detect(first.q, first.i, first);
  const topics = [
    ...new Set([
      ...memory.topics,
      ...active.map((t) => t.topic).filter(Boolean),
    ]),
  ];
  const related = topics.includes("Học tập") && topics.includes("Gia đình");
  const drawn = s.picked.map((d, i) => ({ ...info(d), role: s.roles[i] }));
  const priority = [
    "Hiện tại",
    "Trọng tâm",
    "Hôm nay",
    "Kết nối",
    "Trở ngại",
    "Dấu hiệu nên quan sát",
    "Điều cần xác minh",
    "Làm rõ",
  ];
  const edges = drawn.flatMap((x, i) =>
    drawn.slice(i + 1).map((y) => {
      const relation =
        x.group >= 0 && (x.group ^ 1) === y.group
          ? "contrast"
          : x.key === y.key || (x.group >= 0 && x.group === y.group)
            ? "reinforce"
            : x.s === y.s
              ? "sameSuit"
              : "complement";
      return { from: x.id, to: y.id, relation };
    }),
  );
  const central = drawn
    .map((x) => ({
      x,
      score:
        (priority.includes(x.role) ? 15 - priority.indexOf(x.role) : 0) +
        (x.s === 0 ? 1 : 0) +
        edges.filter(
          (e) =>
            (e.from === x.id || e.to === x.id) && e.relation !== "complement",
        ).length,
    }))
    .sort((x, y) => y.score - x.score)[0].x;
  const explained = s.messages.filter((_, i) => i % 2 === 0);
  const unanswered = explained
    .at(-1)
    ?.match(/[^.!?\n]+\?/g)
    ?.at(-1)
    ?.trim();
  const focus = related && lens !== "stop" ? "studyFamily" : lens;
  return {
    turns,
    active,
    memory,
    current,
    a,
    lens: focus as Lens,
    events: [...events],
    topics,
    central,
    drawn,
    edges,
    explained,
    unanswered,
    relationships: memory.people.map((person) => ({
      person,
      relation:
        person === "gia đình"
          ? "người thân"
          : person === "người yêu cũ"
            ? "đã từng yêu"
            : "chưa xác định",
    })),
    question: current.raw,
    need: lenses[focus][2],
    alternatives: lenses[focus][1],
    unknowns:
      first.i < 3
        ? ["suy nghĩ và ý định của người khác"]
        : ["kết quả tương lai"],
    assumptionsToAvoid: [
      "đồng nhất cảm xúc với dữ kiện",
      "biến biểu tượng thành dự báo",
    ],
  };
}
type Plan = ReturnType<typeof sessionPlan>;
// Columns correspond to Major, Cups, Pentacles, Swords and Wands.
const domains = [
  [
    "điều bạn cần ở một mối quan hệ",
    "mức độ hai bên đáp lại nhau",
    "thời gian thực sự dành cho nhau",
    "cách hiểu lời nói của người ấy",
    "ai là người chủ động tìm gặp",
  ],
  [
    "giá trị bạn muốn cùng chia sẻ",
    "cảm giác an toàn khi ở bên nhau",
    "sự phù hợp trong nhịp sống",
    "cách hai người giải quyết bất đồng",
    "cách cả hai tiến gần nhau",
  ],
  [
    "điều bạn coi là một cam kết",
    "sự gần gũi giữa hai người",
    "việc giữ lời qua từng cuộc hẹn",
    "khoảng cách giữa lời nói và cách bạn hiểu",
    "những lần đối phương tự bắt chuyện",
  ],
  [
    "lý do bạn muốn theo ngành này",
    "phần kiến thức khiến bạn hứng thú",
    "thời gian và chi phí học",
    "cách bạn đánh giá năng lực của mình",
    "một buổi học thử",
  ],
  [
    "điều bạn muốn xây dựng trong nghề",
    "cảm giác khi làm việc cùng đội hiện tại",
    "điều kiện làm việc và thu nhập",
    "cách bạn tiếp nhận phản hồi",
    "cơ hội thử một nhiệm vụ khác",
  ],
  [
    "điều bạn muốn bảo vệ về lâu dài",
    "cảm xúc khi ra quyết định chi tiêu",
    "dòng tiền thực tế",
    "những giả định trong kế hoạch",
    "thời điểm cam kết một khoản chi",
  ],
  [
    "kỳ vọng của gia đình",
    "cảm giác được lắng nghe trong nhà",
    "trách nhiệm mỗi người đang gánh",
    "điều gia đình chưa nói rõ",
    "người có thể mở đầu cuộc trao đổi",
  ],
  [
    "điều bạn trân trọng ở tình bạn",
    "mức độ thân thiết bạn mong muốn",
    "thời gian hai bạn có thể dành cho nhau",
    "những lời dễ bị hiểu nhầm",
    "cách hai bạn rủ nhau gặp mặt",
  ],
  [
    "điều có ý nghĩa riêng với bạn",
    "cảm giác khi nghĩ tới hướng đi mới",
    "nguồn lực bạn đang có",
    "cách bạn tự đánh giá mình",
    "bước đầu tiên bạn có thể thử",
  ],
  [
    "ưu tiên của hôm nay",
    "cảm xúc dễ bị bỏ qua trong ngày",
    "quỹ thời gian còn lại",
    "điều bạn đang bận tâm",
    "việc nên bắt tay làm trước",
  ],
];
function aspect(c: Reading, topic: number) {
  return (domains[topic] || domains[8])[c.s];
}
function implication(c: Reading, topic: number) {
  const a = aspect(c, topic);
  const lines = [
    "Bạn có thể thử thay đổi nhỏ ở " + a + ".",
    "Có lẽ nên dành thêm thời gian để xem lại " + a + ".",
    "Hãy tìm một dấu hiệu hai phía cùng góp sức khi xét " + a + ".",
    "Bạn muốn giữ ranh giới nào khi cân nhắc " + a + "?",
    "Điều đáng kiểm tra trước tiên là " + a + ".",
    "Còn thiếu dữ kiện để đánh giá " + a + ".",
    "Điều gì đã thay đổi trong " + a + "?",
    "Cách làm cũ có còn phù hợp với " + a + " không?",
  ];
  return (
    lines[c.group] ||
    "Bạn nhận ra dấu hiệu nào của “" + c.key + "” khi nhìn lại " + a + "?"
  );
}
function position(role: string, aspect: string) {
  if (/Quá khứ|Gốc rễ|Nền tảng/.test(role))
    return "Nhìn lại " + aspect + ", điều gì từ trước vẫn ảnh hưởng đến bạn?";
  if (/Trở ngại|cản trở|Rủi ro/.test(role))
    return "Điểm dễ vướng nằm ở " + aspect + ".";
  if (/Khả năng|tiềm năng/.test(role))
    return "Nếu nhịp hiện tại tiếp diễn, hãy để ý " + aspect + ".";
  if (/Cách|Bước|khuyên|xác minh/.test(role))
    return "Thử bắt đầu từ " + aspect + ".";
  if (/ủng hộ|Nguồn lực/.test(role))
    return "Điểm tựa có thể nằm ở " + aspect + ".";
  return "Ở đây, mình chú ý đến " + aspect + ".";
}
function cardParagraph(
  c: Plan["central"],
  p: Plan,
  topic: number,
  depth: number,
) {
  const a =
      perspective(topic, c.s, p.lens === "studyFamily") || aspect(c, topic),
    central = c.id === p.central.id;
  const heading = c.role + " · " + c.label + "\n";
  const image = c.symbol[0].toUpperCase() + c.symbol.slice(1);
  const role = position(c.role, a);
  const context = observation(topic, c.s, p.lens === "studyFamily");
  const symbol = image + " gợi “" + c.key + "”. ";
  const duplicated = p.drawn
    .slice(
      0,
      p.drawn.findIndex((x) => x.id === c.id),
    )
    .some((v) => v.s === c.s);
  const evidence = depth === 2 || central ? symbol : "";
  const temporal = /Quá khứ|Gốc rễ/.test(c.role)
    ? "Nhìn lại chuyện đã qua, "
    : /Khả năng|tiềm năng/.test(c.role)
      ? "Nếu hoàn cảnh này tiếp diễn, "
      : /Trở ngại|Rủi ro/.test(c.role)
        ? "Để tìm điểm vướng, "
        : "";
  const local =
    duplicated || (!central && depth === 1)
      ? role
      : temporal
        ? temporal + context[0].toLowerCase() + context.slice(1)
        : context;
  if (depth === 0) return heading + c.symbol + " · " + c.key + " — " + a + ".";
  return heading + evidence + c.meaning + " " + local;
}
function bridge(p: Plan, topic: number) {
  const { central: c, drawn } = p;
  const others = drawn.filter((x) => x.id !== c.id);
  const edges = p.edges.filter((e) => e.from === c.id || e.to === c.id);
  if (!others.length)
    return (
      c.name +
      " đặt trọng tâm vào " +
      aspect(c, topic) +
      ". " +
      implication(c, topic)
    );
  const group = (r: string) =>
    others.filter((x) =>
      edges.some((e) => e.relation === r && (e.from === x.id || e.to === x.id)),
    );
  const names = (arr: Reading[]) =>
    arr.map((x) => x.name + " (“" + x.key + "”)").join(", ");
  const against = group("contrast"),
    support = group("reinforce"),
    same = group("sameSuit"),
    other = group("complement");
  const target =
    perspective(topic, c.s, p.lens === "studyFamily") || aspect(c, topic);
  if (
    drawn.length === 3 &&
    drawn.every((x) => [18, 51, 6].includes(x.id) && !x.rev)
  )
    return (
      "Mặt Trăng để ngỏ điều chưa biết. Hai Kiếm ở giữa sự giằng co ấy cho thấy vì sao chọn ngay có thể khó. Đôi Tình Nhân gợi một tiêu chí khác để quyết định, đó là điều bạn thật sự coi trọng khi xem xét " +
      aspect(c, topic) +
      "."
    );
  const connection = other.length
    ? names(other) +
      " gợi thêm " +
      [
        ...new Set(
          other.map(
            (x) =>
              perspective(topic, x.s, p.lens === "studyFamily") ||
              aspect(x, topic),
          ),
        ),
      ].join(" và ") +
      "."
    : "";
  return [
    c.name +
      " là điểm tựa ở vị trí " +
      c.role.toLowerCase() +
      ". Mình đọc “" +
      c.key +
      "” trong bối cảnh " +
      target +
      ".",
    against.length
      ? "Có một sức kéo ngược chiều từ " +
        names(against) +
        ". " +
        combine([c, against[0]], [c.role, against[0].role]).split(". ").at(-1)
      : "",
    support.length
      ? names(support) +
        " cùng hướng với lá này, nên đáng tìm xem “" +
        c.key +
        "” xuất hiện ở hơn một tình huống hay không."
      : "",
    same.length
      ? names(same) + " đặt lại chuyện " + target + " ở góc nhìn khác."
      : "",
    connection,
  ]
    .filter(Boolean)
    .join(" ");
}
function resolveFocus(p: Plan) {
  const { q, ref } = p.a;
  if (ref) return p.drawn.find((c) => c.id === ref.id);
  const ord = q.match(
    /la (?:thu )?(dau|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi|\d+)/,
  )?.[1];
  if (ord)
    return p.drawn[
      ord === "dau"
        ? 0
        : (+ord ||
            "x mot hai ba bon nam sau bay tam chin muoi"
              .split(" ")
              .indexOf(ord)) - 1
    ];
  if (/la cuoi/.test(q)) return p.drawn.at(-1);
  if (/la do|la vua|la nay/.test(q)) {
    const previous = p.active
      .slice(0, -1)
      .reverse()
      .map((t) => analyze(t.raw).ref)
      .find(Boolean);
    if (previous) return p.drawn.find((c) => c.id === previous.id);
  }
  return p.central;
}
function continuation(
  p: Plan,
  s: Session,
  focus: Plan["central"],
  topic: number,
) {
  const { a, memory, current, events, explained } = p,
    { intent, q } = a;
  const lens = lenses[p.lens],
    seen = (t: string) => explained.some((e) => e.includes(t));
  if (current.switchPerson)
    return "Mình sẽ tách người mới khỏi câu chuyện trước. Giữa bạn và người này vừa có chuyện gì khiến bạn muốn hỏi?";
  const signal = signalFor(current.raw);
  if (
    current.correction &&
    /nguoi ru la (toi|minh|em)|(?:toi|minh|em) moi la nguoi ru/.test(q)
  )
    return "Bạn là người đưa ra lời mời. Vậy mình sẽ bỏ nhận định rằng họ chủ động ở lần này. Họ phản hồi ra sao, có cùng bạn sắp xếp thời gian gặp không?";
  if (current.correction && !current.events.includes("stopWaiting"))
    return (
      "Mình sẽ dùng chi tiết bạn vừa sửa. " +
      (events.includes("stopWaiting")
        ? lenses.stop[3]
        : signal
          ? signal.observation + " " + signal.question
          : "Khi xét lại " +
            aspect(focus, topic) +
            ", hình ảnh " +
            focus.symbol +
            " trên " +
            focus.name +
            " gợi một câu hỏi. " +
            lens[2])
    );
  if (a.negatedDraw)
    return "Mình giữ nguyên các lá đã chọn. " + implication(focus, topic);
  if (intent === "AddClarifierCard")
    return s.daily
      ? "Mỗi ngày chỉ có một lá. Bạn vẫn có thể ghi lại cảm nhận hôm nay."
      : "Bạn có thể chọn “Rút thêm” để tự lấy một lá từ phần bài còn lại.";
  if (intent === "SummarizeReading") {
    const concise =
      p.central.name + " là điểm chính. " + implication(p.central, topic);
    return !seen(concise)
      ? concise + " " + lens[3]
      : p.drawn.map((c) => c.name + " — " + c.key).join(" • ") + ". " + lens[2];
  }
  if (intent === "ExplainConnection") {
    if (s.picked.length === 1)
      return (
        "Hiện có một lá. Bạn muốn xem hai cách hiểu của hình ảnh " +
        focus.symbol +
        " không?"
      );
    const subset = /hai la cuoi/.test(q)
      ? p.drawn.slice(-2)
      : /hai la dau/.test(q)
        ? p.drawn.slice(0, 2)
        : p.drawn.filter(
            (c) => q.includes(fold(c.en)) || q.includes(fold(c.name)),
          );
    return subset.length === 2
      ? combine(
          subset,
          subset.map((c) => c.role),
        )
      : bridge(p, topic);
  }
  if (intent === "ExplainCard" || a.ref || /la do|la nay|la vua/.test(q))
    return (
      focus.label +
      " ở vị trí " +
      focus.role.toLowerCase() +
      ". Hình ảnh " +
      focus.symbol +
      " gợi “" +
      focus.key +
      "”. " +
      focus.meaning +
      " " +
      implication(focus, topic)
    );
  if (current.events.includes("stopWaiting"))
    return (
      lenses.stop[0] +
      " " +
      (events.includes("invited")
        ? "Một lời rủ đi chơi không buộc bạn phải để ngỏ kế hoạch riêng. "
        : "") +
      lenses.stop[3]
    );
  if (current.events.includes("waiting"))
    return lenses.wait[1] + " " + lenses.wait[3] + " " + lenses.wait[2];
  if (current.signal === "group" && signal && !seen(signal.observation))
    return signal.observation + " " + signal.question;
  if (current.hypothetical && /ru .*di (choi|an|ca phe)/.test(q))
    return "Nếu có lời mời, hãy xem họ muốn gặp riêng hay rủ cả nhóm. Bạn có thể nhận lời vì muốn gặp họ mà chưa cần coi đó là một buổi hẹn hò.";
  if (current.events.includes("invited") && events.includes("coordination"))
    return "Lần này họ mở lời trước. Bạn có thể để họ tự chọn thời gian và thu xếp buổi đi chơi, rồi xem gánh nặng chuẩn bị có thật sự được chia bớt không.";
  if (current.events.includes("invited"))
    return (
      (events.includes("lowInitiative")
        ? "Lời rủ đi chơi lần này là một ngoại lệ đáng chú ý so với chuyện họ ít khi chủ động nhắn. "
        : "Lời rủ đi chơi cho thấy họ chủ động ở lần này. ") +
      "Một lời mời vẫn chưa nói rõ họ muốn hẹn hò hay gặp như bạn bè. Họ đã cùng bạn chốt ngày giờ chưa?"
    );
  if (current.events.includes("lowInitiative"))
    return "Bạn vừa bổ sung rằng họ ít chủ động nhắn. Có một khác biệt giữa nhiệt tình trả lời và tự tìm đến bạn. Ngoài tin nhắn, họ có tự rủ bạn gặp mặt không?";
  if (intent === "RequestAlternativeInterpretation")
    return (
      lens[1] +
      " Nếu đọc " +
      focus.name +
      " qua hình ảnh " +
      focus.symbol +
      ", thử xem lại " +
      aspect(focus, topic) +
      ". " +
      lens[2]
    );
  if (p.lens === "stop" && /lam gi|tiep|cho |doi |hanh dong/.test(q))
    return "Mình giữ quyết định dừng chờ mà bạn đã nói. " + lenses.stop[2];
  if (p.lens === "mixed" && a.mixed)
    return "Chưa thể biết lý do họ thay đổi nhịp liên lạc. Thử phân biệt lúc họ trả lời nhiệt tình với lúc họ tự tìm đến bạn. Bạn thấy sự lạnh nhạt xuất hiện sau sự kiện nào hay vào những ngày họ bận?";
  if (a.cold < 0) return lenses.changed[0] + " " + lenses.changed[2];
  if (
    events.includes("lowInitiative") &&
    events.includes("invited") &&
    /chu dong|tinh cam|thich|tin hieu|co y|vay|nghia/.test(q)
  )
    return "Ít nhắn trước và chủ động rủ đi chơi có thể cùng đúng. Để phân biệt cách họ dùng tin nhắn với mức độ quan tâm, mình sẽ nhìn vào việc họ có thu xếp và giữ cuộc hẹn ấy không.";
  if (
    !(events.includes("familyCareer") && current.signal === "listening") &&
    signal &&
    !current.hypothetical &&
    !seen(signal.observation) &&
    !a.ref &&
    signal.id !== "care"
  )
    return signal.observation + " " + signal.question;
  const details = p.active.slice(0, -1).flatMap((t) => t.events);
  if (details.includes("selfInvited") && /thay doi|dieu do|nghia la/.test(q))
    return "Nếu lời mời xuất phát từ bạn, điều đáng nhìn là phần họ góp vào sau đó. Đồng ý khi được rủ khác với tự đề nghị một ngày khác khi bận. Họ đã làm gì để cuộc gặp có thể diễn ra?";
  if (details.includes("lead") && current.signal === "lead")
    return "Khi đào tạo người mới, bạn có thể quan sát việc nào họ tự làm được sau khi bạn hướng dẫn. Đó cũng là ví dụ cụ thể để trao đổi với sếp về mức độ sẵn sàng nhận thêm trách nhiệm.";
  if (details.includes("testScore") && current.signal === "testScore")
    return "Nếu hai lần thi tương đương, điều đáng xem là phần nào đã tăng điểm và cách ôn nào đi cùng thay đổi ấy. Phần đó có lặp lại được ở một đề khác không?";
  if (details.includes("familyCareer") && current.signal === "listening")
    return "Mẹ đã đồng ý nghe bạn trình bày. Vì điều nhà mình lo là đầu ra, bạn có thể bắt đầu bằng một công việc cụ thể sau khi tốt nghiệp rồi mới nói đến lý do chọn ngành.";

  if (
    details.includes("familyCareer") &&
    /thuyet phuc|noi gi|ngan can|phan doi/.test(q)
  )
    return "Điều gia đình băn khoăn là triển vọng việc làm. Thay vì chỉ nói mình thích ngành đó, bạn có thể đem vài tin tuyển dụng thật đến cuộc trao đổi. Cùng xem yêu cầu đầu vào, việc phải làm và lối đi thứ hai nếu chưa tìm được việc.";
  if (details.includes("definedFriend") && /hoi|moi quan he|noi sao/.test(q))
    return "Bạn có thể hỏi ngay từ cách họ giới thiệu bạn. “Hôm ấy nghe bạn gọi mình là bạn bè, mình muốn hiểu cho đúng. Bạn muốn giữ tình bạn này hay muốn thử hẹn hò?”";
  if (details.includes("coordination") && /chia|dong gop|chu dong/.test(q))
    return "Thử để người ấy chọn hoạt động và chốt thời gian cho lần tới. Cách họ nhận và làm phần việc ấy sẽ nói rõ hơn việc họ vui vẻ tham gia một buổi bạn đã lo hết.";
  if (details.includes("lead") && /phan hoi|hoi sep|danh gia/.test(q))
    return "Bạn có thể hỏi người quản lý hai điều. Lúc nào bạn đã giúp đồng đội tự xử lý được việc, và khi nào bạn vẫn ôm việc thay họ? Đó là hai dấu hiệu cụ thể về cách bạn dẫn dắt.";
  if (details.includes("oldMessages") && /nho|cam giac cu/.test(q))
    return "Thử hình dung người ấy quay lại với đúng cách hai người từng đối xử với nhau, kể cả những lúc khó khăn. Bạn còn muốn ở bên họ hay chỉ muốn có lại những khoảnh khắc được quan tâm?";
  if (events.includes("waiting") && /thoi han|bao lau/.test(q))
    return "Có thể đặt một mốc cho chính mình. Hãy chọn thời điểm bạn cần quyết việc riêng và xác định điều gì cần rõ trước ngày ấy. Nếu vẫn chưa có lời hẹn, bạn sẽ sắp xếp kế hoạch của mình thế nào?";
  const direct = groundedReply(memory, q, a.raw, explained, focus.key);
  if (direct && !seen(direct)) return direct;
  if (signal && !current.hypothetical && !seen(signal.observation) && !a.ref)
    return signal.observation + " " + signal.question;
  if (p.active[0].switchPerson && !a.topic)
    return "Với người bạn vừa nhắc, mình chưa biết hai người đang ở giai đoạn nào. Điều gì đã xảy ra giữa hai người?";
  if (current.time && !current.hypothetical && memory.facts.length)
    return (
      "Chi tiết " +
      current.time.toLowerCase() +
      " bổ sung một góc khác về " +
      aspect(focus, topic) +
      ". " +
      lens[2]
    );
  if (
    intent === "ClarifyReading" ||
    /ro hon|cu the|giai thich|nghia la/.test(q)
  ) {
    const byStyle = [
      lens[1] + " " + lens[2],
      "Hãy nhìn lại " +
        focus.symbol +
        " trên " +
        focus.name +
        ". " +
        focus.meaning +
        " " +
        lens[2],
      lens[3],
      "Phần bạn có thể tác động là " + aspect(focus, topic) + ". " + lens[3],
      synthesis(p.central, p.drawn, topic, p.lens === "studyFamily") +
        " " +
        lens[2],
    ][s.style];
    const options = [
      byStyle,
      lens[1] + " " + implication(focus, topic),
      lens[3],
      lens[2],
      ...topicGuides[topic],
      ...p.drawn.map(
        (x) =>
          x.name + " gợi một điểm cụ thể về " + aspect(x, topic) + ". " + x.tip,
      ),
    ];
    return (
      options.find((v) => !seen(v)) ||
      "Mình đã giải thích hết những gì có thể đọc từ các lá này. Phần nào vẫn chưa khớp với điều bạn trải qua?"
    );
  }
  if (intent === "RequestPracticalAdvice")
    return (
      [lens[3], ...topicGuides[topic], implication(focus, topic)].find(
        (t) => !seen(t),
      ) || lens[2]
    );
  if (
    p.current.topic &&
    p.current.topic !== s.topic &&
    p.lens !== "studyFamily" &&
    !(topic < 3 && topicNames.indexOf(s.topic) < 3)
  )
    return (
      "Bạn đang muốn xét riêng chuyện " +
      p.current.topic.toLowerCase() +
      " hay xem nó ảnh hưởng thế nào đến điều mình vừa bàn?"
    );
  if (
    (!a.ranks[0].score ||
      (a.i === 9 && !!p.current.time && !/thong diep/.test(a.q))) &&
    !/vay|sao|nao|nghi|nen|lam gi|hom qua|minh|toi|em |ho |anh ay|co ay/.test(q)
  )
    return (
      "Mình chưa hiểu chi tiết này liên quan thế nào đến trải bài. " + lens[2]
    );
  return (
    [lens[2], lens[1], ...topicGuides[topic], implication(focus, topic)].find(
      (t) => !seen(t),
    ) ||
    "Mình chưa có thêm dữ kiện để đi xa hơn. Điều gì đã đổi từ lần gần nhất bạn nhắc đến chuyện ấy?"
  );
}
export function compose(s: Session, follow = "", corpus?: Corpus) {
  const p = sessionPlan(s, follow, !!follow || s.roles.at(-1) === "Làm rõ"),
    { a, drawn, central: c } = p;
  const result = (text: string, used: string[] = []) => ({ text, used });
  if (a.boundary) return result(a.boundary);
  const f = resolveFocus(p);
  if (!f || a.refs.some((r) => !drawn.some((d) => d.id === r.id)))
    return result(
      a.ref
        ? "Lá bạn nhắc tới chưa xuất hiện trong phiên này."
        : "Vị trí đó chưa có trong trải bài.",
    );
  if (!follow && a.intent === "OutOfScope" && !s.topic)
    return result(
      "Mình chưa rõ điều bạn muốn xem. Bạn đang cân nhắc giữa những lựa chọn nào?",
    );
  const originalTopic = topicNames.indexOf(s.topic);
  const topic =
    p.lens === "studyFamily"
      ? 3
      : follow &&
          originalTopic >= 0 &&
          !p.current.switchPerson &&
          !a.ranks[0].score
        ? originalTopic
        : a.i >= 0
          ? a.i
          : 8;
  const lens = lenses[p.lens],
    link = bridge(p, topic);
  let body: string;
  if (follow) body = continuation(p, s, f, topic);
  else if (s.messages.length && drawn.at(-1)?.role === "Làm rõ") {
    const extra = drawn.at(-1)!;
    body =
      "Lá bổ sung " +
      extra.label +
      " đưa thêm hình ảnh " +
      extra.symbol +
      ". " +
      extra.meaning +
      " " +
      combine(
        [c.id === extra.id ? drawn[0] : c, extra],
        [c.id === extra.id ? drawn[0].role : c.role, extra.role],
      ) +
      " " +
      implication(extra, topic);
  } else {
    const detail = drawn
      .map((x) => cardParagraph(x, p, topic, s.depth))
      .join("\n\n");
    const end = implication(c, topic);

    const limit =
      topic < 3
        ? "Mình không thể biết chắc tình cảm của họ từ những lá này."
        : topic === 5
          ? "Cần kiểm tra bằng số liệu thực trước khi quyết định."
          : topic === 3
            ? "Điểm số hay kết quả tuyển sinh cần được kiểm tra bằng thông tin thực tế."
            : "";
    const concise = c.name + " đặt trọng tâm vào " + aspect(c, topic) + ".";
    const style = [
      [lens[0], detail, link, lens[1], end, lens[2]],
      [
        "Hãy nhìn vào " + c.symbol + " trên " + c.name + ". " + lens[0],
        link,
        detail,
        lens[1],
        end,
        "Hình ảnh ấy khiến bạn nghĩ đến điều gì khi xét " +
          aspect(c, topic) +
          "?",
      ],
      [lens[0], lens[3], link, detail, end],
      [
        lens[0],
        detail,
        "Điểm còn có thể thay đổi nằm ở " + aspect(c, topic) + ". " + lens[3],
        link,
        lens[2],
      ],
      [
        lens[0],
        lens[1],
        link,
        detail,
        "Để phân biệt hai khả năng, hãy kiểm tra " +
          aspect(c, topic) +
          ". " +
          lens[3],
        lens[2],
      ],
    ][s.style];
    const compact = [
      [lens[0], detail, concise, lens[2]],
      [
        c.symbol + " trên " + c.name + " gợi “" + c.key + "”.",
        detail,
        lens[1],
        lens[2],
      ],
      [lens[3], detail, concise],
      [lens[0], detail, lens[3]],
      [lens[1], detail, link],
    ];
    const parts = s.depth === 0 ? compact[s.style] : style;
    if (s.depth === 2 && s.style === 1) parts.splice(-1, 0, lens[3]);
    if (limit) parts.splice(1, 0, limit);
    const felt = p.memory.feelings.at(-1);
    if (felt && s.style === 0 && !lens[0].toLowerCase().includes(felt))
      parts[0] = "Bạn nhắc đến cảm giác " + felt + ". " + parts[0];
    if (p.events.includes("lowInitiative"))
      parts[0] =
        "Bạn kể rằng họ ít nhắn trước. Điều này dễ khiến bạn phải tự đoán xem nếu mình dừng nhắn thì câu chuyện còn tiếp tục không. " +
        lens[1];
    if (p.events.includes("invited"))
      parts[0] =
        "Lời mời cho biết họ muốn gặp bạn ở lần này. Chỉ riêng nó chưa phân biệt được một cuộc hẹn hò với một buổi gặp bạn bè.";
    if (a.contact < 0 && topic < 3 && !a.waiting && a.cold >= 0)
      parts[0] =
        "Bạn nhắc đến việc thiếu sự đáp lại. Mình sẽ xem điều gì cần được chứng thực bằng hành động trước khi kết luận về tình cảm của họ.";
    if (s.depth > 0) {
      const wrap = synthesis(c, drawn, topic, p.lens === "studyFamily");
      const j = parts.indexOf(end);
      if (j >= 0) parts.splice(j, 1);
      parts.splice(
        parts.at(-1)?.endsWith("?") ? parts.length - 1 : parts.length,
        0,
        wrap,
      );
      if (drawn.length === 3 && s.depth === 2) {
        for (const optional of [lens[2], lens[1], lens[3]]) {
          if (parts.join(" ").split(/\s+/).length <= 350) break;
          const i = parts.indexOf(optional);
          if (i > 0) parts.splice(i, 1);
        }
      }
    }
    body = [...new Set(parts.filter(Boolean))].join("\n\n");
  }
  const query: Query = {
    cards: drawn.map((x) => ({
      id: x.id,
      rev: x.rev,
      role: x.role,
      theme: x.key,
    })),
    topic: topicNames[topic],
    intent: a.intent,
    themes: [p.lens, ...p.memory.feelings],
    facts: [...p.events, ...p.memory.facts],
    used: s.used,
    q: a.q,
    focus: a.ref?.id,
    functions: follow
      ? ["FollowUp", "Clarification"]
      : [
          "ContextualMeaning",
          "Connection",
          "Contrast",
          "PositionInterpretation",
          "EmotionalReflection",
          "PracticalGuidance",
          "CardMeaning",
          "Summary",
        ],
  };
  const hit = corpus?.rank(query);
  const check = (v: string) =>
    validateResponse(v, s, follow || s.question, p.lens === "stop", !!follow);
  const issues = check(body);
  if (issues.length) {
    const replacement = [
      lens[2],
      lens[3],
      lens[1],
      implication(f, topic),
      ...topicGuides[topic],
    ].find((x) => !p.explained.some((m) => m.includes(x)) && !check(x).length);
    body =
      replacement ||
      "Mình không có thêm căn cứ để diễn giải theo hướng đó. Chi tiết nào cần được xem lại?";
  }
  if (
    hit &&
    !check(body + "\n\n" + hit.text).length &&
    !p.explained.some((t) => t.includes(hit.text)) &&
    !body.includes(hit.text) &&
    !p.current.switchPerson &&
    p.lens !== "stop" &&
    grounded(hit.text, drawn)
  )
    return result(body + "\n\n" + hit.text, [hit.id]);
  return result(body);
}
