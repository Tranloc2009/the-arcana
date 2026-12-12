export function fold(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
export function polarity(q: string, term: string) {
  const r = new RegExp(
    "\\b((?:khong|chua|chang|dung|het|thoi)(?: (?:he|muon|con|nen|dinh|phai|tiep tuc|can|bao gio|that su|duoc|lai)){0,4} )?(?:" +
      term +
      ")\\b",
    "g",
  );
  let result = 0;
  for (const match of q.matchAll(r)) result = match[1] ? -1 : 1;
  return result;
}
export function resolve(raw: string, q: string) {
  const original = raw.toLowerCase().normalize("NFC");
  const wait =
    /(^|[^\p{L}])chờ(?!\p{L})/u.test(original) ||
    (/\b(doi cho|cho doi|cho them|cho anh ay|cho co ay|cho nguoi ay|cho nyc|cho nguoi yeu cu|nen cho khong|nen cho$)\b/.test(
      q,
    ) &&
      !/[^\x00-\x7F]/.test(original));
  // Keep "cho" (give) distinct even in sentences that also contain "chờ".
  const disambiguated = fold(
    original.replace(/(^|[^\p{L}])chờ(?!\p{L})/gu, "$1choDoiThat"),
  ).replace(/\b(k|ko|khum)\b/g, "khong");
  const waiting = disambiguated.includes("chodoithat")
    ? polarity(disambiguated, "chodoithat")
    : wait
      ? polarity(q, "cho")
      : 0;
  const cold = polarity(q, "lanh nhat|lanh lung|tho o");
  const contact = polarity(q, "quan tam|chu dong|giu loi|tra loi tin nhan");
  const opposed = polarity(q, "ngan can|phan doi|cam can|khong ung ho");
  const negatedDraw = polarity(q, "rut them|boc them|them mot la") < 0;
  return { waiting, cold, contact, opposed, negatedDraw };
}
export type Memory = ReturnType<typeof remember>;
export function remember(lines: string[]) {
  const facts: string[] = [],
    feelings: string[] = [],
    people: string[] = [],
    goals: string[] = [],
    topics: string[] = [];
  let oppos = 0,
    cold = 0,
    contact = 0,
    waiting = 0;
  const add = (a: string[], v: string) => {
    if (a.at(-1) !== v) a.push(v);
  };
  for (const line of lines) {
    for (const part of line.split(
      /(?<=[?.!;,])\s*|\s+(?=nhưng |bây giờ |giờ thì )/iu,
    )) {
      const text = part.trim();
      if (!text) continue;
      const q = fold(text)
        .replace(/\b(ko|khum|k)\b/g, "khong")
        .replace(/\bnyc\b/g, "nguoi yeu cu")
        .replace(/\bqtam\b/g, "quan tam");
      const rel = resolve(text, q);
      if (/\b(nguoi khac|ban khac|nguoi moi)\b/.test(q)) {
        cold = contact = waiting = 0;
        add(people, "người khác");
      }
      const family =
        /\b(gia dinh|bo me|ba me|cha me|ba ma|me toi|bo toi|me em|bo em)\b/.test(
          q,
        );
      if (family) {
        add(people, "gia đình");
        add(topics, "Gia đình");
      }
      if (/\b(hoc|nganh|truong|on thi)\b/.test(q)) add(topics, "Học tập");
      if (/\b(cong viec|cong ty|di lam|nghi viec)\b/.test(q))
        add(topics, "Sự nghiệp");
      if (/\bnguoi yeu cu\b/.test(q)) add(people, "người yêu cũ");
      else if (/\b(nguoi ay|anh ay|co ay|nguoi ta|crush|ngta)\b/.test(q))
        add(people, "người được nhắc đến");
      const feeling = text.match(
        /(?:^|\s)(lo lắng|lo âu|buồn|bối rối|mệt mỏi|thất vọng|bất an|áp lực|sợ|tổn thương|cô đơn|nhẹ nhõm)(?=\s|[.,?!]|$)/iu,
      );
      if (
        feeling &&
        polarity(q, fold(feeling[1])) > 0 &&
        !/^(ho|anh ay|co ay) /.test(q)
      )
        add(feelings, feeling[1].toLowerCase());
      if (/\b(muon|mong|du dinh|can nhac|co nen)\b/.test(q)) add(goals, text);
      const hypothetical =
        /^(neu |gia su |lieu |tai sao |vi sao )/.test(q) ||
        /\b(co phai|hay khong)\b/.test(q) ||
        (text.endsWith("?") && !/^(tôi|mình|em|tui) (đã|đang) /iu.test(text));
      if (!hypothetical) {
        if (
          !feeling &&
          !/\b(co nen|lam gi|the nao|muon|mong|tom tat|giai thich|rut them|noi ro|thong diep)\b/.test(
            q,
          )
        )
          add(facts, text);
        oppos = rel.opposed || oppos;
        cold = rel.cold || cold;
        contact = rel.contact || contact;
        waiting = rel.waiting || waiting;
      }
    }
  }
  return {
    facts,
    feelings,
    people,
    goals,
    topics,
    oppos,
    cold,
    contact,
    waiting,
  };
}
export function groundedReply(
  memory: Memory,
  q: string,
  raw: string,
  prior: string[],
  key: string,
) {
  const rel = resolve(raw, q),
    family = memory.topics.includes("Gia đình"),
    study = memory.topics.includes("Học tập");
  const fresh = (options: string[]) =>
    options.find((t) => !prior.some((m) => m.includes(t)));
  if (
    family &&
    study &&
    /ngan can|phan doi|gia dinh|bo me|cha me|ba me|ba ma|thuyet phuc|khong ung ho|noi sao|noi gi|ho van/.test(
      q,
    )
  ) {
    if (rel.opposed < 0)
      return "Nếu việc phản đối đã lắng xuống, hãy hỏi gia đình xem phần nào của kế hoạch học tập còn cần làm rõ.";
    return fresh([
      "Nếu gia đình vẫn ngăn cản, hãy hỏi điều họ lo nhất là chi phí, cơ hội việc làm hay việc bạn phải xa nhà. Chọn đúng một nỗi lo để cùng kiểm tra, rồi hẹn ngày nói tiếp.",
      "Bạn có thể mở lời thế này. “Con muốn hiểu lý do ba mẹ còn ngại. Mình cùng xem học phí, thời gian và một phương án dự phòng trước khi quyết định được không?”",
      "Nếu hai bên đều khó nói, bạn có thể nhờ một thầy cô cùng trao đổi về ngành học. Hãy thống nhất trước rằng quyết định cuối vẫn cần tiếng nói của bạn.",
    ]);
  }
  if (rel.cold < 0)
    return "Bạn nói sự lạnh nhạt đã giảm. Điều gì thay đổi rõ nhất trong cách hai người trò chuyện, và thay đổi ấy đã kéo dài bao lâu?";
  if (rel.waiting < 0 || (memory.waiting < 0 && /lam gi|tiep theo/.test(q)))
    return "Bạn muốn ngừng chờ. Bạn có thể nói rõ giới hạn của mình một lần, rồi dành thời gian cho kế hoạch riêng mà bạn đã gác lại.";
  if (rel.contact < 0)
    return "Khi thiếu sự đáp lại, bạn có thể hỏi thẳng họ muốn giữ liên lạc theo cách nào. Sự im lặng tự nó chưa cho biết lý do.";
  if (memory.cold < 0 && /tin|nguoi ay|anh ay|co ay/.test(q))
    return "Từ lúc bạn thấy họ bớt lạnh nhạt, họ có giữ lời cả khi bận không? Bạn có thể để lòng tin tăng dần theo những lần họ làm điều đã hứa.";
  const emotion = memory.feelings.at(-1);
  if (
    emotion &&
    /cam thay|rat |van |em so|toi so|lam gi|lo lang|buon|bat an/.test(q)
  )
    return fresh([
      "Bạn nhắc đến cảm giác " +
        emotion +
        ". Khi nhìn vào “" +
        key +
        "”, điều gì khiến bạn thấy khó nhất ngay lúc này?",
      "Nếu cảm giác " +
        emotion +
        " vẫn còn, thử viết một việc đã xảy ra và một điều bạn sợ sẽ xảy ra. Bạn muốn làm rõ điều nào trước?",
    ]);
  if (
    memory.facts.length &&
    /vua ke|vua noi|chuyen do|dieu do|dua tren|su viec/.test(q)
  ) {
    const fact = memory.facts
      .at(-1)!
      .slice(0, 140)
      .replace(/[.,!?]+$/u, "");
    return (
      "Bạn vừa kể “" +
      fact +
      "”. Chi tiết ấy là điều bạn đã trải qua. Còn “" +
      key +
      "” là một cách nhìn từ lá bài. Bạn thấy cách nhìn này khớp ở đâu, và điểm nào cần bỏ qua?"
    );
  }
}
