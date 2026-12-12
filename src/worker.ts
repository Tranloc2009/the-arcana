import { schema, answer, analyze } from "./engine";
import { z } from "zod";
const input = z.discriminatedUnion("type", [
  z.object({ type: z.literal("INITIALIZE") }),
  z.object({ type: z.literal("CANCEL") }),
  z.object({ type: z.literal("ANALYZE_QUESTION"), text: z.string() }),
  z.object({
    type: z.enum(["INTERPRET_SPREAD", "PROCESS_FOLLOW_UP"]),
    session: schema,
    text: z.string(),
  }),
]);
onmessage = (e) => {
  try {
    let m = input.parse(e.data);
    if (m.type === "CANCEL") return close();
    if (m.type === "INITIALIZE") return postMessage({ type: "READY" });
    const value =
      m.type === "ANALYZE_QUESTION"
        ? analyze(m.text)
        : answer(m.session, m.text);
    if (typeof value === "string" && /\d+%|chắc chắn sẽ/i.test(value))
      throw Error();
    postMessage({ type: "RESULT", value });
  } catch {
    postMessage({ type: "ERROR" });
  }
};
