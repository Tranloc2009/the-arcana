import { MemoryPanel } from "./memory/Panel";
import { manage } from "./memory/store";
import React, { useState as S, useEffect as E, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  MoonStar,
  Sun,
  BookOpen,
  Library,
  Volume2,
  VolumeX,
  Settings2,
  Feather,
  ChevronDown,
  ArrowRight,
  Headphones,
  LockKeyhole,
  X,
  Shuffle,
  RotateCcw,
  Send,
  Share2,
  Bookmark,
  ChevronRight,
  Layers,
  PanelRightClose,
  Search,
  Stars,
  Check,
  Trash2,
} from "lucide-react";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/vietnamese-500.css";
import "@fontsource/be-vietnam-pro/latin-400.css";
import "@fontsource/be-vietnam-pro/vietnamese-400.css";
import "./style.css";
import { Scene } from "./Scene";
import {
  schema,
  analyze,
  topicNames,
  norm,
  spreads,
  info,
  type Draw,
  type Session,
} from "./engine";
import { fragments } from "./knowledge";
import { cards, suits } from "./cards";
import { fresh, shuffle, cut } from "./deck";
import {
  audio,
  paper,
  save,
  db,
  clearAll,
  setPrivateSession,
  date,
  download,
  share,
} from "./services";
const styles = ["Dịu dàng", "Huyền bí", "Trực tiếp", "Lạc quan", "Phân tích"],
  depths = ["Ngắn gọn", "Tiêu chuẩn", "Chuyên sâu"];
const defaults = {
  style: 0,
  depth: 1,
  reverse: true,
  light: false,
  vol: [34, 12, 0, 48],
};
async function installContent() {
  const d = await db;
  for (const [i, suit] of suits.entries()) {
    const values = fragments.filter((f) => cards[f.cardIds[0]].s === i);
    const checksum = Array.from(
      new Uint8Array(
        await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(JSON.stringify(values)),
        ),
      ),
    )
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
    if ((await d.get("contentMetadata", suit))?.checksum !== checksum) {
      let t = d.transaction(["contentMetadata", "contentPacks"], "readwrite");
      await t.objectStore("contentPacks").put(values, suit);
      await t
        .objectStore("contentMetadata")
        .put({ version: 1, checksum }, suit);
      await t.done;
    }
  }
}
const storeError =
  "Không thể lưu trên thiết bị này. Hãy xuất bản sao nếu có thể.";
function App() {
  const [packName, setPackName] = S(""),
    [importing, setImporting] = S(false);
  const packLoader = useRef<Worker | null>(null);
  E(() => {
    db.then((d) => d.get("contentMetadata", "external"))
      .then((m) => {
        if (m) setPackName(m.version + " · " + m.count + " đoạn");
      })
      .catch(() => {});
    return () => packLoader.current?.terminate();
  }, []);
  function importPack(file: File) {
    if (importing) return;
    const job = new Worker(new URL("./pack.worker.ts", import.meta.url), {
      type: "module",
    });
    packLoader.current = job;
    setImporting(true);
    function done() {
      job.terminate();
      setImporting(false);
      packLoader.current = null;
    }
    job.onmessage = (e) => {
      done();
      if (!e.data.ok) return tell(e.data.message);
      const m = e.data.meta;
      setPackName(m.version + " · " + m.count + " đoạn");
      tell("Đã kiểm tra và nhập " + m.count + " đoạn");
    };
    job.onerror = () => {
      done();
      tell("Không thể nhập gói. Gói đang dùng vẫn được giữ nguyên.");
    };
    job.postMessage(file);
  }
  const [chosen, setChosen] = S("");
  const [phase, P] = S("home"),
    [panel, B] = S(""),
    [q, Q] = S(""),
    [spread, A] = S("Ba lá"),
    [deck, D] = S(() => fresh()),
    [picked, K] = S<Draw[]>([]),
    [shown, H] = S(0),
    [revealed, Reveal] = S<number[]>([]),
    [piles, L] = S(3),
    [roles, R] = S<string[]>([]),
    [session, T] = S<Session>(),
    [follow, F] = S(""),
    [busy, Y] = S(false),
    [history, J] = S<Session[]>([]),
    [search, U] = S(""),
    [filter, G] = S(""),
    [inspect, I] = S<Draw>(),
    [settings, V] = S(defaults),
    [privateMode, M] = S(() => {
      try {
        const value = sessionStorage.getItem("arcana-private") === "1";
        setPrivateSession(value);
        return value;
      } catch {
        return false;
      }
    }),
    [sound, Z] = S(false),
    [daily, Day] = S(false),
    [asmr, Relax] = S(false),
    [hide, Hide] = S(false),
    [fold, Fold] = S(false),
    [notice, N] = S(""),
    [offline, O] = S("Đang kiểm tra…"),
    [preview, Preview] = S(""),
    [free, Free] = S(4),
    [height, Height] = S(1920);
  const worker = useRef<Worker | null>(null),
    timer = useRef(0),
    toast = useRef(0),
    chat = useRef<HTMLDivElement>(null);
  const home = phase === "home",
    read = phase === "read",
    fan = phase === "fan",
    flip = phase === "flip",
    mix = ["over", "riffle"].includes(phase);
  function tell(t: string) {
    N(t);
    clearTimeout(toast.current);
    toast.current = window.setTimeout(() => N(""), 4200);
  }
  function cancel() {
    worker.current?.terminate();
    worker.current = null;
    Y(false);
    clearTimeout(timer.current);
  }
  // A draft never crosses a privacy boundary and is never serialized.
  function snapshot() {
    return {
      phase: mix ? "cut" : phase,
      deck,
      picked,
      shown,
      revealed,
      piles,
      roles,
      session,
      follow,
      daily,
      spread,
      chosen,
      q,
      free,
      privateMode,
    };
  }
  const [drafts, setDrafts] = S<ReturnType<typeof snapshot>[]>([]);
  const previousDraft = drafts
    .map((d) => d.privateMode)
    .lastIndexOf(privateMode);
  const privacy = useRef(privateMode),
    pending = useRef(0),
    latestNote = useRef("");
  latestNote.current = session?.note ?? "";
  function protect(v: boolean) {
    pending.current++;
    privacy.current = v;
    setPrivateSession(v);
    try {
      if (v) sessionStorage.setItem("arcana-private", "1");
      else sessionStorage.removeItem("arcana-private");
    } catch {
      tell("Trình duyệt không giữ được lựa chọn riêng tư khi tải lại.");
    }
    M(v);
    if (!v) {
      Q("");
      setDrafts((a) => a.filter((d) => !d.privateMode));
    }
  }
  function park() {
    if (asmr || (!q && !picked.length && !session)) return;
    const d = snapshot();
    if (busy && !d.session?.messages.length) d.phase = "flip";
    setDrafts((a) => [
      ...a.filter((x) => !d.session || x.session?.id !== d.session.id),
      d,
    ]);
  }
  function restore() {
    const d = drafts[previousDraft];
    if (!d || d.privateMode !== privateMode) return;
    if (q) park();
    setDrafts((a) => a.filter((x) => x !== d));
    cancel();
    pending.current++;
    P(d.phase);
    D(d.deck);
    K(d.picked);
    H(d.shown);
    Reveal(d.revealed);
    L(d.piles);
    R(d.roles);
    T(d.session);
    F(d.follow);
    Day(d.daily);
    A(d.spread);
    setChosen(d.chosen);
    Q(d.q);
    Free(d.free);
    Fold(false);
  }
  E(() => {
    if (!q && !drafts.length && !session) return;
    function prevent(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [q, drafts, session]);
  E(() => {
    if (!panel && !inspect) return;
    const dialog =
      document.querySelector<HTMLElement>(".veil:last-of-type section") ??
      Array.from(document.querySelectorAll<HTMLElement>(".veil section")).at(
        -1,
      );
    if (!dialog) return;
    const old = document.activeElement as HTMLElement | null;
    const targets = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          "button:not(:disabled),select,input:not([hidden]):not(:disabled),textarea",
        ),
      );
    targets()[0]?.focus({ preventScroll: true });
    function trap(e: KeyboardEvent) {
      if (e.key !== "Tab") return;
      let a = targets(),
        i = a.indexOf(document.activeElement as HTMLElement);
      if (i < 0 || (e.shiftKey ? i === 0 : i === a.length - 1)) {
        e.preventDefault();
        a[e.shiftKey ? a.length - 1 : 0]?.focus();
      }
    }
    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      old?.focus({ preventScroll: true });
    };
  }, [panel, inspect]);
  function reset(preserve = true) {
    if (preserve) park();
    pending.current++;
    cancel();
    A("Ba lá");
    P("home");
    D(fresh(settings.reverse));
    K([]);
    H(0);
    Reveal([]);
    T(undefined);
    R([]);
    Day(false);
    Relax(false);
    Hide(false);
    Fold(false);
    B("");
    F("");
    Q("");
    I(undefined);
  }
  function open(s: string) {
    if (s === "Nhật ký" && privacy.current)
      return tell(
        "Phiên riêng tư đang bật. Hãy tắt trong Cài đặt trước khi mở nhật ký.",
      );
    if (s === "Cài đặt") status();
    B(s);
    U("");
    G("");
    if (s === "Nhật ký")
      db.then((d) => d.getAll("sessions"))
        .then((a) => J(a.map((x) => schema.parse(x)).reverse()))
        .catch(() => tell(storeError));
  }
  function update(v: Partial<typeof defaults>) {
    let next = { ...settings, ...v };
    V(next);
    db.then((d) => d.put("preferences", next, "options")).catch(() =>
      tell(storeError),
    );
    if (sound) audio(next.vol);
  }
  function toggle() {
    audio(sound ? [0, 0, 0] : settings.vol);
    Z(!sound);
  }
  function play(n = 1) {
    if (sound) paper(settings.vol[3], n);
  }
  async function status() {
    try {
      let names = await caches.keys(),
        name = names.find((k) => k.includes("precache"));
      if (!name) return O("Chưa tải gói ngoại tuyến");
      let c = await caches.open(name),
        paths = new Set((await c.keys()).map((r) => new URL(r.url).pathname)),
        list: string[] = await (await fetch("/required.json")).json();
      let n = list.filter((k) => paths.has(k)).length;
      O(
        (n === list.length && navigator.serviceWorker.controller
          ? "Sẵn sàng sử dụng offline"
          : "Đang chuẩn bị") +
          " · " +
          n +
          "/" +
          list.length +
          " tệp",
      );
    } catch {
      O("Chưa xác minh được gói ngoại tuyến");
    }
  }
  E(() => {
    installContent().catch(() => tell(storeError));
    db.then((d) => d.get("preferences", "options"))
      .then((v) => {
        if (v) V(v);
      })
      .catch(() => tell(storeError));
    status();
    let t = setInterval(status, 2000);
    const stop = setTimeout(() => clearInterval(t), 30000);
    navigator.serviceWorker?.ready.then(status);
    return () => {
      clearTimeout(stop);
      clearInterval(t);
    };
  }, []);
  E(() => {
    if (chat.current)
      chat.current.scrollTop =
        (session?.messages.length || 0) <= 1 ? 0 : chat.current.scrollHeight;
  }, [session?.messages.length, fold, busy]);
  E(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (inspect) I(undefined);
        else if (panel) B("");
        else if (hide) Hide(false);
        else if (read) Fold(!fold);
        else if (!home)
          tell("Đã giữ nguyên phiên. Dùng nút về đầu để tạm dừng.");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  function start(mode = "", topic = "") {
    pending.current++;
    if (mode) park();
    let daily = mode === "daily",
      relax = mode === "asmr",
      question = daily
        ? "Thông điệp hôm nay"
        : q.trim() ||
          (topicNames.includes(spread)
            ? spread
            : "Thông điệp dành cho tôi hôm nay");
    if (!relax && !daily && q.trim()) {
      const a = analyze(question);
      if (a.boundary) return tell(a.boundary);
      if (!topic && !a.topic && !topicNames.includes(spread))
        return open("Chọn chủ đề");
    }
    cancel();
    B("");
    Day(daily);
    setChosen(topic);
    Relax(relax);
    T(undefined);
    Fold(false);
    H(0);
    Reveal([]);
    K([]);
    D(fresh(settings.reverse));
    Q(question);
    R(
      daily
        ? ["Hôm nay"]
        : spread === "Tự do"
          ? Array.from({ length: free }, (_, i) => "Vị trí " + (i + 1))
          : spreads[spread],
    );
    P("shuffle");
    if (relax && !sound) toggle();
  }
  function resume(s: Session) {
    if (privacy.current) return;
    if (s.id === session?.id) {
      B("");
      Fold(false);
      return;
    }
    reset();
    if (!s.messages.length) {
      P("flip");
      D(s.deck);
      K(s.picked);
      R(s.roles);
      A(s.spread);
      Q(s.question);
      Day(s.daily);
      T(s);

      return;
    }
    T(s);
    D(s.deck);
    K(s.picked);
    H(s.picked.length);
    Reveal(s.picked.map((d) => d.id));
    R(s.roles);
    A(s.spread);
    Q(s.question);
    P("read");
    Day(s.daily);
  }
  async function today() {
    if (privacy.current)
      return tell("Hãy tắt phiên riêng tư để giữ lá bài theo ngày.");
    if (daily) return Fold(false);
    const ticket = ++pending.current;
    try {
      let s = await (await db).get("sessions", "day-" + date());
      if (ticket !== pending.current || privacy.current) return;
      if (s) return resume(schema.parse(s));
      if (privateMode)
        return tell("Hãy tắt phiên riêng tư để giữ lá bài theo ngày.");
      start("daily");
    } catch {
      tell(storeError);
    }
  }
  function shuffleNow(method: string) {
    D(shuffle(deck));
    play(18);
    P(method);
    timer.current = window.setTimeout(() => P("cut"), 1200);
  }
  function choosePile(i: number) {
    D(cut(deck, piles, i));
    P("gather");
    play(3);
  }
  async function keep(s = session) {
    if (!s || privateMode) return;
    try {
      await save(s);
      tell("Đã lưu vào nhật ký");
    } catch {
      tell(storeError);
    }
  }
  function interpret(text = "") {
    if (busy) return;
    const data: Session = {
      id: daily ? "day-" + date() : crypto.randomUUID(),
      date: date(),
      question: q,
      spread: daily ? "Một lá" : spread,
      topic:
        chosen ||
        analyze(q).topic ||
        (topicNames.includes(spread) ? spread : ""),
      style: settings.style,
      depth: settings.depth,
      note: "",
      messages: [],
      used: [],
      daily,
      ...session,
      deck,
      picked,
      roles,
    };
    P("read");
    Fold(false);
    Y(true);
    F("");
    T(data);
    const w =
      worker.current ??
      new Worker(new URL("./worker.ts", import.meta.url), {
        type: "module",
      });
    if (!worker.current) w.postMessage({ type: "INITIALIZE" });
    worker.current = w;
    function error() {
      tell("Không thể diễn giải. Hãy thử lại.");
      cancel();
      if (!text) P("flip");
    }
    w.onerror = error;
    w.onmessage = (e) => {
      if (worker.current !== w) return;
      if (e.data.type === "READY") return;
      if (e.data.type !== "RESULT" || typeof e.data.value !== "string")
        return error();
      if (e.data.memoryError)
        tell("Bộ nhớ không khả dụng. Lượt này chỉ dùng thông tin trong phiên.");
      let next = {
        ...data,
        note: latestNote.current,
        messages: [
          ...data.messages,
          ...(text ? [text] : data.messages.length ? ["Lá bổ sung"] : []),
          e.data.value,
        ],
        used: [
          ...new Set([
            ...data.used,
            ...(e.data.used || []),
            ...picked.map((d) => "rws-" + d.id + "-" + Number(d.rev)),
          ]),
        ],
      };
      T(next);
      Y(false);
      if (daily && !privacy.current) save(next).catch(() => tell(storeError));
    };

    w.postMessage({
      type: text ? "PROCESS_FOLLOW_UP" : "INTERPRET_SPREAD",
      session: data,
      allowMemory: !privacy.current && !privateMode && !daily,
      text,
    });
  }
  function act(id: number) {
    if (home) return start();
    if (phase === "shuffle") return shuffleNow("over");
    if (phase === "cut")
      return choosePile(
        Math.floor((deck.findIndex((d) => d.id === id) * piles) / deck.length),
      );
    if (phase === "gather") return P("fan");
    if (asmr && fan) {
      P("shuffle");
      play(7);
      return;
    }
    if (fan) {
      let d = deck.find((d) => d.id === id);
      if (!d) return;
      D(deck.filter((x) => x !== d));
      K([...picked, d]);
      play();
      if (picked.length + 1 === roles.length) {
        P("flip");
        if (daily && !privacy.current) {
          let data: Session = {
            date: date(),
            id: "day-" + date(),
            deck: deck.filter((x) => x !== d),
            picked: [d],
            roles,
            question: q,
            spread: "Một lá",
            daily: true,
            topic: "Hằng ngày",
            style: settings.style,
            depth: settings.depth,
            note: "",
            messages: [],
            used: [],
          };
          save(data).catch(() => tell(storeError));
        }
      }
      return;
    }
    let i = picked.findIndex((x) => x.id === id);
    if (i < 0) return;
    if (revealed.includes(id)) return I(picked[i]);
    if (flip) {
      Reveal([...revealed, id]);
      H(shown + 1);
      play();
    }
  }
  function extra() {
    if (picked.length >= 12)
      return tell("Phiên này đã có đủ 12 lá. Hãy dành thời gian suy ngẫm.");
    if (!deck.length || busy) return;
    R([...roles, "Làm rõ"]);
    P("fan");
  }
  function ask(text: string) {
    if (!text.trim() || busy || !session) return;
    if (
      analyze(text).intent === "AddClarifierCard" &&
      !analyze(text).boundary &&
      !daily
    )
      return extra();
    interpret(text.trim());
  }
  function popup(title: string, content: React.ReactNode) {
    return (
      <div className="veil" onClick={() => B("")}>
        <section
          role="dialog"
          aria-label={title}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="row">
            <h2>{title}</h2>
            <button aria-label="Đóng" onClick={() => B("")}>
              <X />
            </button>
          </div>
          {content}
        </section>
      </div>
    );
  }
  const step =
    phase === "shuffle"
      ? "Xào bộ bài"
      : mix
        ? "Đang xào bài…"
        : phase === "cut"
          ? "Chọn chồng bài đặt lên trên"
          : phase === "gather"
            ? "Bộ bài đã sẵn sàng"
            : fan
              ? asmr
                ? "Trải bài tự do"
                : "Chọn lá cho “" + roles[picked.length] + "”"
              : shown < picked.length
                ? "Chạm vào từng lá để lật"
                : "Những lá bài của bạn";
  return (
    <main className={phase + (hide ? " hidden" : "")}>
      <div className="room" />
      <div className="shade" />
      <div className="dust">
        {Array.from({ length: 45 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + "%",
              top: ((i * 53) % 96) + "%",
              animationDelay: -i * 0.7 + "s",
            }}
          />
        ))}
      </div>
      <Scene
        {...{
          phase,
          deck,
          picked,
          shown,
          revealed,
          piles,
          act,
          spread,
          light: settings.light,
        }}
      />
      {!hide && (
        <>
          <header>
            <button className="brand" onClick={() => reset()}>
              <MoonStar />
              THE ARCANA
            </button>
            <nav>
              {[
                ["Trải bài", Layers],
                ["Hôm nay", Sun],
                ["Nhật ký", BookOpen],
                ["Thư viện", Library],
              ].map(([label, Icon], i) => (
                <button
                  key={i}
                  className={
                    (i === 0 && !daily) || (i === 1 && daily) ? "active" : ""
                  }
                  onClick={() =>
                    i === 0 ? reset() : i === 1 ? today() : open(String(label))
                  }
                >
                  <Icon />
                  {String(label)}
                </button>
              ))}
            </nav>
            <div className="tools">
              <button aria-label="Âm thanh" onClick={toggle}>
                {sound ? <Volume2 /> : <VolumeX />}
              </button>
              <button aria-label="Cài đặt" onClick={() => open("Cài đặt")}>
                <Settings2 />
              </button>
            </div>
          </header>
          {home ? (
            <article>
              <div className="orn">
                <span />✦<span />
              </div>
              <h1>Bạn muốn hỏi điều gì?</h1>
              <div className="field">
                <Feather />
                <textarea
                  rows={2}
                  aria-label="Câu hỏi"
                  maxLength={400}
                  value={q}
                  onChange={(e) => Q(e.target.value)}
                  placeholder="Viết điều bạn đang trăn trở…"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      start();
                    }
                  }}
                />
                <small>{q.length}/400</small>
              </div>
              <div className="controls">
                <button
                  className="select"
                  onClick={() => open("Kiểu trải bài")}
                >
                  <Layers />
                  {spread}
                  <ChevronDown />
                </button>
                <button className="gold" onClick={() => start()}>
                  <Stars />
                  Bắt đầu trải bài
                  <ArrowRight />
                </button>
              </div>
            </article>
          ) : (
            !read && (
              <>
                <div className="prompt">
                  <small>
                    {asmr ? "ASMR" : daily ? "HÔM NAY" : spread.toUpperCase()}
                    　✦　
                    {fan && !asmr
                      ? picked.length + " / " + roles.length
                      : deck.length + " LÁ"}
                  </small>
                  <h2>{step}</h2>
                </div>
                <div className="actions">
                  {phase === "shuffle" ? (
                    <>
                      <button
                        className="gold"
                        onClick={() => shuffleNow("over")}
                      >
                        <Shuffle />
                        Xào tay
                      </button>
                      <button onClick={() => shuffleNow("riffle")}>
                        Xào xen kẽ
                      </button>
                    </>
                  ) : phase === "cut" ? (
                    <>
                      <button onClick={() => L(5 - piles)}>
                        Chia {5 - piles} chồng
                      </button>
                      <button onClick={() => choosePile(1)}>Cắt bài</button>
                    </>
                  ) : phase === "gather" ? (
                    <button className="gold" onClick={() => P("fan")}>
                      Trải ra bàn <ArrowRight />
                    </button>
                  ) : fan ? (
                    asmr ? (
                      <button onClick={() => P("shuffle")}>Gom bài</button>
                    ) : (
                      <p>Chạm hoặc kéo lá vào ô vàng</p>
                    )
                  ) : flip ? (
                    <button
                      className="gold"
                      onClick={() =>
                        shown === picked.length
                          ? interpret()
                          : act(
                              picked.find((d) => !revealed.includes(d.id))!.id,
                            )
                      }
                    >
                      {shown === picked.length
                        ? "Xem luận giải"
                        : "Lật lá tiếp theo"}
                      <ArrowRight />
                    </button>
                  ) : null}
                </div>
              </>
            )
          )}
          {read &&
            session &&
            (fold ? (
              <button className="unfold gold" onClick={() => Fold(false)}>
                Luận giải
              </button>
            ) : (
              <aside>
                <div className="row">
                  <h2>{daily ? "Lá bài hôm nay" : "Luận giải"}</h2>
                  <button aria-label="Thu gọn" onClick={() => Fold(true)}>
                    <PanelRightClose />
                  </button>
                </div>
                <div className="chat" ref={chat}>
                  <p className="question">{session.question}</p>
                  {session.messages.map((m, i) => (
                    <p key={i} className={i % 2 ? "question" : "answer"}>
                      {m}
                    </p>
                  ))}
                  {busy && (
                    <button
                      onClick={() => {
                        cancel();
                        if (!session.messages.length) P("flip");
                      }}
                    >
                      Đang đọc bài · Hủy
                    </button>
                  )}
                  <textarea
                    placeholder="Ghi chú riêng…"
                    value={session.note}
                    onChange={(e) => {
                      const next = { ...session, note: e.target.value };
                      latestNote.current = next.note;
                      T(next);
                      if (daily && !privacy.current)
                        save(next).catch(() => tell(storeError));
                    }}
                  />
                </div>
                <div className="mini">
                  {!daily && deck.length > 0 && (
                    <button onClick={extra}>+ Rút thêm</button>
                  )}
                  {!privateMode && (
                    <button disabled={busy} onClick={() => keep()}>
                      <Bookmark />
                      Lưu
                    </button>
                  )}
                  <button
                    onClick={() => {
                      open("Chia sẻ");
                      share(session, height).then(Preview);
                    }}
                  >
                    <Share2 />
                    Chia sẻ
                  </button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    ask(follow);
                  }}
                >
                  <input
                    placeholder="Hỏi thêm về trải bài…"
                    value={follow}
                    onChange={(e) => F(e.target.value)}
                  />
                  <button disabled={busy} aria-label="Gửi">
                    <Send />
                  </button>
                </form>
              </aside>
            ))}
          {home && previousDraft >= 0 && (
            <button className="resume" onClick={restore}>
              <RotateCcw />
              Tiếp tục phiên
            </button>
          )}
          <footer>
            {home ? (
              <button onClick={() => start("asmr")}>
                <Headphones />
                Không gian ASMR
              </button>
            ) : (
              <button aria-label="Gom bài và về đầu" onClick={() => reset()}>
                <RotateCcw />
                <span>Gom bài & về đầu</span>
              </button>
            )}
            {asmr ? (
              <button onClick={() => Hide(true)}>Ẩn giao diện</button>
            ) : (
              home && (
                <button onClick={() => open("Cài đặt")}>
                  <LockKeyhole />
                  {privateMode ? "Phiên riêng tư" : "Dữ liệu lưu trên thiết bị"}
                </button>
              )
            )}
          </footer>
        </>
      )}
      {hide && (
        <button className="show" onClick={() => Hide(false)}>
          ✧ Hiện giao diện
        </button>
      )}
      {panel === "Chọn chủ đề" &&
        popup(
          panel,
          <>
            <p>
              Mình chưa rõ bạn muốn suy ngẫm về khía cạnh nào. Chọn một chủ đề
              để giữ nguyên câu hỏi và tiếp tục.
            </p>
            {topicNames.map((t) => (
              <button className="line" key={t} onClick={() => start("", t)}>
                {t}
                <ChevronRight />
              </button>
            ))}
          </>,
        )}
      {panel === "Kiểu trải bài" &&
        popup(
          panel,
          <>
            {Object.keys(spreads).map((k) => (
              <button
                className="line"
                key={k}
                onClick={() => {
                  A(k);
                  if (k !== "Tự do") B("");
                }}
              >
                {k}
                <small>
                  {k === "Tự do" ? free : spreads[k].length} lá{" "}
                  {k === spread ? "✓" : ""}
                </small>
              </button>
            ))}
            {spread === "Tự do" && (
              <label>
                Số lá
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={free}
                  onChange={(e) => Free(+e.target.value)}
                />
                <button onClick={() => B("")}>Chọn</button>
              </label>
            )}
          </>,
        )}
      {panel === "Cài đặt" &&
        popup(
          panel,
          <>
            <p>
              THE ARCANA diễn giải Tarot bằng quy tắc trên thiết bị để bạn suy
              ngẫm. Bài không thể tiên tri hay đọc suy nghĩ.
            </p>
            {["Phong cách", "Độ dài"].map((n, i) => (
              <label key={n}>
                {n}
                <select
                  value={i ? settings.depth : settings.style}
                  onChange={(e) =>
                    update({ [i ? "depth" : "style"]: +e.target.value })
                  }
                >
                  {(i ? depths : styles).map((k, j) => (
                    <option key={j} value={j}>
                      {k}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <label>
              Cho phép bài ngược từ phiên sau
              <input
                type="checkbox"
                checked={settings.reverse}
                onChange={() => update({ reverse: !settings.reverse })}
              />
            </label>
            <label>
              Chế độ nhẹ
              <input
                type="checkbox"
                checked={settings.light}
                onChange={() => update({ light: !settings.light })}
              />
            </label>
            <label>
              Phiên riêng tư (chọn ở màn hình đầu)
              <input
                type="checkbox"
                disabled={!home}
                checked={privateMode}
                onChange={() => protect(!privateMode)}
              />
            </label>
            <button className="line" onClick={toggle}>
              Âm thanh {sound ? "đang bật" : "đang tắt"}
              <Headphones />
            </button>
            {["Gió đêm", "Nến", "Mưa", "Giấy"].map((k, i) => (
              <label key={k}>
                {k}
                <input
                  type="range"
                  value={settings.vol[i]}
                  onChange={(e) => {
                    let vol = settings.vol.slice();
                    vol[i] = +e.target.value;
                    update({ vol });
                  }}
                />
              </label>
            ))}
            <MemoryPanel
              key={String(privateMode)}
              privateMode={privateMode}
              busy={busy}
            />
            <details className="packs">
              <summary>Kho tri thức · {packName || "Tích hợp sẵn"}</summary>
              <p>
                Chỉ nhập tệp JSON đã được kiểm duyệt. Gói hợp lệ sẽ thay thế gói
                bổ sung trước đó trên thiết bị này.
              </p>
              <label>
                {importing ? "Đang kiểm tra…" : "Nhập corpus JSON"}
                <input
                  type="file"
                  accept=".json"
                  disabled={importing}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) importPack(file);
                    e.target.value = "";
                  }}
                />
              </label>
              {packName && (
                <button
                  disabled={importing}
                  onClick={async () => {
                    try {
                      const t = (await db).transaction(
                        ["contentMetadata", "contentPacks"],
                        "readwrite",
                      );
                      await Promise.all([
                        t.objectStore("contentMetadata").delete("external"),
                        t.objectStore("contentPacks").delete("external"),
                        t.done,
                      ]);
                      setPackName("");
                    } catch {
                      tell(storeError);
                    }
                  }}
                >
                  Gỡ gói bổ sung
                </button>
              )}
            </details>
            <p>{offline} · khoảng 11 MB</p>
            <button
              className="line"
              onClick={async () => {
                await status();
                let a = await navigator.storage.estimate();
                let b = await navigator.storage.persist();
                tell(
                  "Đã dùng " +
                    Math.round((a.usage || 0) / 1e6) +
                    " MB · " +
                    (b ? "Đã cấp" : "Chưa cấp") +
                    " quyền lưu bền vững",
                );
              }}
            >
              Kiểm tra và xin lưu bền vững
              <ChevronRight />
            </button>
            <p>
              Dữ liệu trình duyệt có thể bị xóa và không được ứng dụng mã hóa.
              Hãy sao lưu nhật ký.
            </p>
            <button
              onClick={async () => {
                if (privacy.current)
                  return tell(
                    "Tắt phiên riêng tư trước khi xóa toàn bộ dữ liệu.",
                  );
                if (
                  confirm(
                    "Xóa toàn bộ nhật ký, bộ nhớ dài hạn, gói bổ sung và tùy chọn?",
                  )
                ) {
                  if (importing) return tell("Hãy đợi nhập gói xong.");
                  cancel();
                  pending.current++;
                  try {
                    await manage("purge");
                    await clearAll();
                  } catch {
                    return tell(storeError);
                  }
                  setPackName("");
                  setDrafts([]);
                  reset(false);
                  J([]);
                  V(defaults);
                }
              }}
            >
              Xóa dữ liệu cá nhân
            </button>
          </>,
        )}
      {["Thư viện", "Nhật ký"].includes(panel) &&
        popup(
          panel,
          <>
            <div className="row">
              <Search />
              <input
                value={search}
                onChange={(e) => U(e.target.value)}
                placeholder="Tìm kiếm…"
              />
              <select value={filter} onChange={(e) => G(e.target.value)}>
                <option value="">Tất cả</option>
                {(panel === "Thư viện" ? suits : topicNames).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </div>
            {panel === "Thư viện" ? (
              <div className="grid">
                {cards
                  .filter(
                    (c) =>
                      (!filter || filter === suits[c.s]) &&
                      norm(
                        c.name + " " + c.en + " " + c.light + " " + c.shade,
                      ).includes(norm(search)),
                  )
                  .map((c) => (
                    <button
                      key={c.id}
                      onClick={() => I({ id: c.id, rev: false })}
                    >
                      <img loading="lazy" src={c.image} />
                      {c.name}
                    </button>
                  ))}
              </div>
            ) : (
              <>
                <div className="mini">
                  <button
                    onClick={() =>
                      download(
                        URL.createObjectURL(
                          new Blob([JSON.stringify(history)], {
                            type: "application/json",
                          }),
                        ),
                        "arcana.json",
                      )
                    }
                  >
                    Xuất JSON
                  </button>
                  <label>
                    Nhập JSON
                    <input
                      type="file"
                      accept=".json"
                      hidden
                      onChange={async (e) => {
                        try {
                          let list = schema
                            .array()
                            .parse(JSON.parse(await e.target.files![0].text()));
                          for (let s of list)
                            if (!(await (await db).get("sessions", s.id)))
                              await save(s);
                          open("Nhật ký");
                        } catch {
                          tell("Không thể nhập bản sao này.");
                        }
                      }}
                    />
                  </label>
                </div>
                {!history.length && <p>Chưa có phiên nào được lưu.</p>}
                {history
                  .filter(
                    (s) =>
                      (!filter || s.topic === filter) &&
                      norm(
                        s.question + " " + s.note + " " + s.messages.join(" "),
                      ).includes(norm(search)),
                  )
                  .map((s) => (
                    <div className="line" key={s.id}>
                      <button onClick={() => resume(s)}>
                        {s.date} · {s.question}
                      </button>
                      <button
                        aria-label="Xóa"
                        onClick={async () => {
                          if (confirm("Xóa phiên này?")) {
                            await save(s, true);
                            open("Nhật ký");
                          }
                        }}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  ))}
              </>
            )}
          </>,
        )}
      {panel === "Chia sẻ" &&
        session &&
        popup(
          panel,
          <>
            <select
              value={height}
              onChange={(e) => {
                Height(+e.target.value);
                share(session, +e.target.value).then(Preview);
              }}
            >
              {[1920, 1080, 1350].map((h) => (
                <option key={h} value={h}>
                  1080 × {h}
                </option>
              ))}
            </select>
            <img className="preview" src={preview} />
            <button
              className="gold"
              onClick={() => download(preview, "Arcana.png")}
            >
              Lưu ảnh PNG
            </button>
          </>,
        )}
      {inspect && (
        <div className="veil" onClick={() => I(undefined)}>
          <section className="inspect" onClick={(e) => e.stopPropagation()}>
            <div className="row">
              <h2>{cards[inspect.id].name}</h2>
              <button aria-label="Đóng lá" onClick={() => I(undefined)}>
                <X />
              </button>
            </div>
            <div className="viewer">
              <Scene
                phase="inspect"
                deck={[]}
                picked={[inspect]}
                shown={1}
                piles={1}
                inspect
                light={settings.light}
                act={() => {}}
              />
            </div>
            {[cards[inspect.id]].map((c) => (
              <div key={c.id}>
                <small>
                  {c.en} · {c.symbol} · {suits[c.s]} {c.element}
                </small>
                <p>Xuôi · {c.up}</p>
                <p>Ngược · {c.down}</p>
                <p>{c.tip}</p>
                <small>
                  Chủ đề · {c.light} / {c.shade}
                </small>
              </div>
            ))}
          </section>
        </div>
      )}
      {notice && <div role="status">{notice}</div>}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
