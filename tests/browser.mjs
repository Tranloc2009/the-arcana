import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
fs.mkdirSync("../work", { recursive: true });
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
const root = "http://localhost:4173";
const c = await b.newContext({
    viewport: { width: 1360, height: 820 },
    recordVideo: { dir: "../work/video", size: { width: 1088, height: 656 } },
  }),
  p = await c.newPage();
let external = [],
  errors = [];
c.on("request", (r) => {
  if (!r.url().startsWith(root)) external.push(r.url());
});
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.message);
});
p.on("console", (e) => {
  if (e.type() === "error") console.log(JSON.stringify(e.text().slice(0, 450)));
});
p.setDefaultTimeout(12000);
const wait = (ms) => p.waitForTimeout(ms),
  click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click(),
  snap = async (n) => {
    await wait(1450);
    await p.screenshot({ path: "docs/" + n + ".jpg", quality: 87 });
  };
try {
  await p.goto(root);
  await p.getByLabel("Câu hỏi").fill("Nên bước tiếp thế nào?");
  await click("Bắt đầu trải bài");
  await click("Bản thân");
  await p.getByText("Xào tay", { exact: true }).waitFor();
  await click("THE ARCANA");
  await p.waitForLoadState("networkidle");
  console.log(b.version());
  await snap("home");
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("phone");
  await p.setViewportSize({ width: 1360, height: 820 });
  await click("Cài đặt");
  await p.getByText(/Sẵn sàng sử dụng offline/).waitFor();
  console.log(await p.getByText(/Sẵn sàng sử dụng offline/).textContent());
  await c.setOffline(true);
  await p.reload();
  await p.getByLabel("Câu hỏi").fill("Người ta có thích tui không?");
  await click("Âm thanh");
  await click("Bắt đầu trải bài");
  await wait(750);
  await click("Xào xen kẽ");
  await p.getByText("Cắt bài").waitFor();
  await snap("cut");
  await click("Cắt bài");
  await p.locator(".actions button").first().click();
  await snap("fan");
  await p.mouse.move(1100, 470);
  await p.mouse.down();
  await p.mouse.move(685, 220, { steps: 8 });
  await p.mouse.up();
  console.log("drag", await p.locator(".prompt").innerText());
  for (let i = 0; i < 3 && (await p.locator(".fan").count()); i++) {
    await p.mouse.click(1080, 460);
    await wait(400);
  }
  for (let i = 0; i < 3; i++) {
    await click("Lật lá tiếp theo");
    await wait(450);
  }
  await snap("flip");
  await click("Xem luận giải");
  await p.locator(".answer").waitFor();
  await snap("read");
  for (let [i, t] of [
    "Sao lúc thì thân thiết lúc thì lạnh nhạt vậy?",
    "Hai lá cuối mâu thuẫn không?",
    "Nói rõ hơn đi",
    "Tôi có nên chờ không?",
    "Tóm tắt giúp tôi",
  ].entries()) {
    await p.locator("form input").fill(t);
    await click("Gửi");
    await p
      .locator(".answer")
      .nth(i + 1)
      .waitFor();
  }
  console.log(await p.locator(".answer").allTextContents());
  await click("Lưu");
  await p.getByText("Đã lưu vào nhật ký").waitFor();
  await p.reload();
  await click("Nhật ký");
  await p.getByRole("button", { name: /Người ta/ }).click();
  assert.equal(await p.locator(".answer").count(), 6);
  await click("Thư viện");
  assert.equal(await p.locator(".grid button").count(), 78);
  await p.getByPlaceholder("Tìm kiếm…").fill("mat trang");
  await click("Mặt Trăng");
  await snap("inspect");
  console.log("external", external, "errors", errors);
  assert.equal(external.length + errors.length, 0);
} finally {
  console.log((await p.locator("body").innerText()).slice(0, 350));
  await p.screenshot({ path: "../work/end.jpg" });
  await c.close();
  await p.video().saveAs("docs/experience.webm");
  await b.close();
}
