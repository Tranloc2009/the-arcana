import { chromium } from "playwright";
import assert from "node:assert/strict";
let browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
let c = await browser.newContext({
  isMobile: true,
  hasTouch: true,
  viewport: { width: 390, height: 844 },
});
let p = await c.newPage();
p.setDefaultTimeout(15000);
const tap = (name) =>
  p.getByRole("button", { name, exact: true }).first().tap();
p.on("pageerror", (e) => console.error(e.message));
p.on("console", (e) => {
  if (e.text().startsWith("policy")) console.log(e.text());
});
await p.addInitScript(() =>
  document.addEventListener("securitypolicyviolation", (e) =>
    console.log("policy", e.blockedURI, e.sourceFile, e.lineNumber),
  ),
);
try {
  await c.setOffline(true);
  try {
    await p.goto("http://localhost:4173");
    throw Error("unexpected online");
  } catch (e) {
    assert.match(e.message, /INTERNET_DISCONNECTED/);
    console.log("cold offline blocked");
  }
  await c.setOffline(false);
  await p.goto("http://localhost:4173");
  await tap("Hôm nay");
  await tap("Xào tay");
  await tap("Chia 2 chồng");
  await tap("Cắt bài");
  await tap("Trải ra bàn");
  await p.waitForTimeout(1250);
  await p.touchscreen.tap(302, 373);
  await tap("Lật lá tiếp theo");
  await tap("Xem luận giải");
  await p.locator(".answer").waitFor();
  let text = await p.locator(".answer").innerText();
  await p.waitForTimeout(1300);
  await p.screenshot({ path: "docs/daily.jpg" });
  await tap("Chia sẻ");
  for (let h of [1920, 1080, 1350]) {
    await p.locator("select").selectOption(String(h));
    await p.waitForFunction((h) => {
      let i = document.querySelector(".preview");
      return i.naturalHeight === h && i.naturalWidth === 1080;
    }, h);
  }
  console.log("png ok");
  await p.reload();
  await tap("Hôm nay");
  await p.locator(".answer").waitFor();
  assert.equal(await p.locator(".answer").innerText(), text);
  console.log("daily ok");
  await tap("THE ARCANA");
  await tap("Cài đặt");
  await p.getByText("Chế độ nhẹ").tap();
  await p.getByText(/Phiên riêng tư/).tap();
  await tap("Đóng");
  await tap("Ba lá");
  await tap("Một lá 1 lá");
  await tap("Bắt đầu trải bài");
  await tap("Xào tay");
  await tap("Cắt bài");
  await tap("Trải ra bàn");
  await p.touchscreen.tap(300, 365);
  await tap("Lật lá tiếp theo");
  await tap("Xem luận giải");
  await p.locator(".answer").waitFor();
  assert.equal(
    await p.getByRole("button", { name: "Lưu", exact: true }).count(),
    0,
  );
  await tap("+ Rút thêm");
  await p.touchscreen.tap(300, 365);
  await tap("Lật lá tiếp theo");
  await tap("Xem luận giải");
  await p.locator(".answer").nth(1).waitFor();
  console.log("private lightweight clarifier ok");
} finally {
  await p.screenshot({ path: "../work/mobile.jpg" });
  await browser.close();
}
