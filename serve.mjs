import { createServer } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";
import { execFile } from "node:child_process";
const files = new Map(
  readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => {
      const path = join(f.parentPath, f.name);
      return [path.slice(4).replaceAll("\\", "/"), path];
    }),
);
files.set("/", files.get("/index.html"));
const types = {
  ".js": "text/javascript",
  ".html": "text/html; charset=UTF-8",
  ".css": "text/css",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".png": "image/png",
  ".webp": "image/webp",
};
const test = process.argv.includes("--test"),
  port = test ? 4199 : 4173,
  site = "http://localhost:" + port + "/";
async function show() {
  if (test) {
    try {
      for (const k of files.keys()) {
        const response = await fetch(site + k.slice(1));
        if (!response.ok) throw Error(k);
        await response.arrayBuffer();
      }
      console.log(files.size + " OK");
    } finally {
      app.close();
    }
    return;
  }
  console.log("THE ARCANA   " + site + "    Ctrl+C to stop");
  if (process.platform === "win32") execFile("explorer.exe", [site]);
}
const app = createServer((req, res) => {
  let file = files.get(req.url.split("?")[0]);
  if (
    !file ||
    !["GET", "HEAD"].includes(req.method) ||
    req.headers.host !== "localhost:" + port
  ) {
    res.writeHead(404);
    return res.end();
  }
  try {
    const bytes = readFileSync(file);
    res.writeHead(200, {
      "Content-Type": types[extname(file)],
      "Cache-Control": "no-cache",
    });
    res.end(bytes);
  } catch {
    res.writeHead(500);
    res.end();
  }
});
app.on("error", async (err) => {
  if (
    err.code === "EADDRINUSE" &&
    (await (await fetch(site)).text()).includes("The Arcana")
  )
    show();
  else throw err;
});
app.listen(port, "localhost", show);
