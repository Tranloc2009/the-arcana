import { execFileSync } from "node:child_process";
for (let args of [
  ["node_modules/typescript/bin/tsc"],
  ["node_modules/vite/bin/vite.js", "build"],
  ["tests/browser.mjs"],
])
  execFileSync(process.execPath, args, { stdio: "inherit" });
