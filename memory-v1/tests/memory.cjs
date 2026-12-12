const assert = require("node:assert/strict");
require("./base.cjs")(
  "memory",
  async ({ p, c, click, root, btn, step, snap, ask, wait }) => {
    p.on("dialog", (d) => d.accept());
    await p.goto(root);
    const toggle = p.getByRole("switch", { name: "Bộ nhớ dài hạn" });
    async function panel() {
      await click("Cài đặt");
      await p.locator(".arc-memory summary").click();
      await toggle.waitFor();
    }
    async function read(q) {
      await p.getByPlaceholder("Viết điều bạn đang trăn trở…").fill(q);
      for (const k of ["Bắt đầu trải bài", "Xào tay", "Cắt bài", "Trải ra bàn"])
        await click(k);
      for (let i = 0; i < 3; i++)
        await p.locator(".fan .hit:enabled").last().press("Enter");
      for (let i = 0; i < 3; i++) await click("Lật lá tiếp theo");
      await click("Xem luận giải");
      await p.locator(".answer").first().waitFor();
      step("reply", q, await p.locator(".answer").first().innerText());
    }
    const rows = () =>
      p.evaluate(async () => {
        const d = await new Promise((r) => {
          const x = indexedDB.open("arcana-memory");
          x.onsuccess = () => r(x.result);
        });
        const data = await new Promise((r) => {
          const x = d.transaction("archive").objectStore("archive").get("rows");
          x.onsuccess = () => r(x.result || []);
        });
        d.close();
        return data;
      });
    await panel();
    await p.getByText(/Sẵn sàng sử dụng offline/).waitFor();
    await p.getByText("Chế độ nhẹ").click();
    assert.equal(await toggle.isChecked(), false);
    await snap("A1-default");
    await click("Đóng");
    await read("Tôi muốn nghỉ việc.");
    await click("THE ARCANA");
    assert.equal((await rows()).length, 0);
    step("default empty");
    await panel();
    await toggle.click();
    await p.getByText("Đã bật cho các lượt tiếp theo.").waitFor();
    await click("Đóng");
    await read("Người ấy có thích tôi không?");
    await ask("Họ ít khi chủ động nhắn tin.");
    await click("THE ARCANA");
    assert.equal((await rows()).length, 2);
    await c.setOffline(true);
    await p.reload();
    await read("Người ấy đã rủ tôi đi chơi.");
    await snap("A2-confirm");
    assert.match(await p.locator(".answer").first().innerText(), /người khác/);
    await ask("Đúng");
    assert.match(await p.locator(".answer").last().innerText(), /ít chủ động/);
    await snap("A3-recalled");
    await click("THE ARCANA");
    await panel();
    await click("Xem bộ nhớ");
    await snap("A4-list");
    const r = p.locator(".mem-record").filter({ hasText: "Họ ít khi" });
    await r.getByText("Chỉnh sửa").click();
    await p.getByLabel("Sửa thông tin").fill("Họ đã chủ động nhắn tin.");
    await click("Lưu thay đổi");
    await p.getByText("Đã cập nhật.").waitFor();
    const dl = p.waitForEvent("download");
    await click("Xuất bộ nhớ");
    await (await dl).saveAs("evidence/backup.json");
    const backup = JSON.parse(
      require("fs").readFileSync("evidence/backup.json"),
    );
    assert.equal(backup.episodes.length, 4);
    assert(backup.semantic.some((x) => x.value === "initiative"));
    assert(!JSON.stringify(backup).includes("lowInitiative"));
    await p
      .locator(".mem-record")
      .filter({ hasText: "Họ đã chủ động" })
      .getByText("Xóa mục")
      .click();
    await p.getByText("3 lượt · 2 phiên").waitFor();
    await snap("A5-erased");
    const saved = await rows();
    assert.equal(saved.length, 3);
    await p.locator("input[type=checkbox]").last().check();
    await p.getByText(/Tạm ngưng trong phiên/).waitFor();
    await click("Đóng");
    await click("Hôm nay");
    await read("Người ấy có thích tôi không?");
    assert.doesNotMatch(
      await p.locator(".answer").first().innerText(),
      /Lần trước bạn|đúng” hoặc/,
    );
    await ask("Tôi buồn. QA-PRIVATE-9");
    await click("THE ARCANA");
    assert.deepEqual(await rows(), saved);
    step("opted in private unchanged");
    await click("Cài đặt");
    await p.locator("input[type=checkbox]").last().uncheck();
    await click("Đóng");
    await panel();
    await toggle.click();
    await p.getByText(/Đã tắt. Dữ liệu/).waitFor();
    await click("Đóng");
    await p.reload();
    await read("Người ấy có thích tôi không?");
    await click("THE ARCANA");
    assert.deepEqual(await rows(), saved);
    await panel();
    assert.equal(await toggle.isChecked(), false);
    await click("Xóa toàn bộ bộ nhớ");
    await p.getByText("0 lượt · 0 phiên").waitFor();
    await snap("A6-clear");
    assert.deepEqual(await rows(), []);
    step("offline disabled and cleared");
  },
  { reducedMotion: "reduce" },
);
